import world from "../../data/world.json";
import { grid } from "./land.ts";
import initialise, { Bridge } from "./made/bridge.js";
import type { Change } from "./made/types/Change.ts";
import type { Speed } from "./made/types/Speed.ts";
import type { FromWorker, Recording, ToWorker } from "./messages.ts";
import { Pace } from "./pace.ts";

const TICK_MS = 25;
const send = (message: FromWorker, handOver: Transferable[] = []) => postMessage(message, { transfer: handOver });

const across = world.map.areaMetres * world.map.areasAcross;

function sendLand(bridge: Bridge) {
	const measure = (values: Int16Array, metres: number) => grid(values, metres / (Math.sqrt(values.length) - 1));
	const land = {
		near: measure(bridge.heights(), across),
		far: measure(bridge.farHeights(), bridge.farAcross()),
		highway: bridge.highway(),
		trees: bridge.trees(),
	};
	send({ type: "land", land }, [land.near.values.buffer, land.far.values.buffer, land.highway.buffer, land.trees.buffer]);
}

function sendVehicles(bridge: Bridge) {
	const poses = bridge.vehicles();
	send({ type: "vehicles", poses }, [poses.buffer]);
}

/** Starts time and gives back what handles each message. */
function start(bridge: Bridge) {
	const pace = new Pace(world.time.stepsPerSecond);
	const commands: Recording["commands"] = [];
	let speed: Speed = "paused";
	let last = performance.now();

	const sendChanges = () => {
		const json = bridge.takeChanges();
		if (!json) return;
		const changes: Change[] = JSON.parse(json);
		for (const change of changes) if (change.type === "time") speed = change.speed;
		send({ type: "changes", changes });
	};

	const receive = (message: ToWorker) => {
		if (message.type === "record") {
			send({ type: "recording", recording: { steps: bridge.stepsDone(), commands, mark: bridge.mark() } });
			return;
		}
		commands.push([bridge.stepsDone(), message.command]);
		bridge.command(JSON.stringify(message.command));
		sendChanges();
	};

	const tick = () => {
		const now = performance.now();
		const steps = pace.due(now - last, speed);
		last = now;
		for (let i = 0; i < steps; i++) bridge.step();
		if (steps > 0) sendVehicles(bridge);
		sendChanges();
	};

	let failed = false;
	const guarded =
		<T>(work: (value: T) => void) =>
		(value: T) => {
			if (failed) return;
			try {
				work(value);
			} catch (error) {
				clearInterval(timer);
				failed = true;
				fail(error);
			}
		};
	const timer = setInterval(guarded(tick), TICK_MS);
	sendLand(bridge);
	sendVehicles(bridge);
	sendChanges();
	return guarded(receive);
}

function fail(error: unknown) {
	send({ type: "failed", reason: error instanceof Error ? error.message : String(error) });
}

// Messages can arrive before the city is ready, so they wait for it.
const ready = initialise().then(() => start(new Bridge()));
ready.catch(fail);
addEventListener("message", ({ data }: MessageEvent<ToWorker>) => {
	ready.then((receive) => receive(data)).catch(() => {}); // Already reported above.
});
