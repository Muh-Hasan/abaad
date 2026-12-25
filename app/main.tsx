import { signal } from "@preact/signals";
import { render } from "preact";
import { startPicture } from "./picture/picture.ts";
import { Clock } from "./ui/clock.tsx";
import { City } from "./worker/city.ts";
import type { Change } from "./worker/made/types/Change.ts";

declare global {
	/** Lets the browser test ask for a recording. */
	var abaad: { record: City["record"] };
}

const time = signal<Change | null>(null);
const failure = signal<string | null>(null);

const city = new City(
	(change) => {
		if (change.type === "time") time.value = change;
	},
	(reason) => {
		failure.value = reason;
	},
);
globalThis.abaad = { record: () => city.record() };

const canvas = document.querySelector<HTMLCanvasElement>("#picture");
const ui = document.querySelector("#ui");
if (!canvas || !ui) throw new Error("index.html is missing the picture or the ui");

render(<Clock time={time} failure={failure} setSpeed={(speed) => city.send({ type: "setSpeed", speed })} />, ui);
try {
	startPicture(canvas);
} catch {
	failure.value = "this browser could not start 3D drawing. Turn on hardware acceleration in its settings";
}
