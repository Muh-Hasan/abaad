import { signal } from "@preact/signals";
import { render } from "preact";
import { type Picture, startPicture } from "./picture/picture.ts";
import { Clock } from "./ui/clock.tsx";
import { City } from "./worker/city.ts";
import type { Change } from "./worker/made/types/Change.ts";

declare global {
	/** For the browser test and the speed test. */
	var abaad: { record: City["record"]; picture?: Picture };
}

const time = signal<Change | null>(null);
const failure = signal<string | null>(null);

const canvas = document.querySelector<HTMLCanvasElement>("#picture");
const ui = document.querySelector("#ui");
if (!canvas || !ui) throw new Error("index.html is missing the picture or the ui");

let picture: Picture | undefined;
const city = new City({
	land(land) {
		try {
			picture = startPicture(canvas, land);
			globalThis.abaad.picture = picture;
		} catch (error) {
			console.error(error);
			failure.value = "this browser could not start 3D drawing. Turn on hardware acceleration in its settings";
		}
	},
	vehicles: (poses) => picture?.move(poses),
	change(change) {
		if (change.type === "time") time.value = change;
	},
	failure(reason) {
		failure.value = reason;
	},
});
globalThis.abaad = { record: () => city.record() };

render(<Clock time={time} failure={failure} setSpeed={(speed) => city.send({ type: "setSpeed", speed })} />, ui);
