import type { Land } from "./land.ts";
import type { Change } from "./made/types/Change.ts";
import type { Command } from "./made/types/Command.ts";
import type { FromWorker, Recording, ToWorker } from "./messages.ts";

/** The only way the picture and the controls reach the city. */
export class City {
	readonly #worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
	readonly #waiting: ((recording: Recording) => void)[] = [];

	constructor(on: { land(land: Land): void; vehicles(poses: Float32Array): void; change(change: Change): void; failure(reason: string): void }) {
		this.#worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
			if (data.type === "vehicles") on.vehicles(data.poses);
			else if (data.type === "changes") data.changes.forEach(on.change);
			else if (data.type === "land") on.land(data.land);
			else if (data.type === "recording") this.#waiting.shift()?.(data.recording);
			else on.failure(data.reason);
		};
		this.#worker.onerror = (event) => on.failure(event.message || "its file did not load");
	}

	send(command: Command) {
		this.#post({ type: "command", command });
	}

	record(): Promise<Recording> {
		return new Promise((done) => {
			this.#waiting.push(done);
			this.#post({ type: "record" });
		});
	}

	#post(message: ToWorker) {
		this.#worker.postMessage(message);
	}
}
