import type { Speed } from "./made/types/Speed.ts";

const TIMES: Record<Speed, number> = { paused: 0, normal: 1, fast: 2, fastest: 4 };

/** A slow computer lets time run slower after this long, and never skips a step. */
const MOST_BEHIND_MS = 250;

/** Works out how many steps are due, whatever the gap between calls. */
export class Pace {
	#owed = 0;

	constructor(readonly stepsPerSecond: number) {}

	due(passedMs: number, speed: Speed): number {
		if (speed === "paused") {
			this.#owed = 0;
			return 0;
		}
		this.#owed += (Math.min(passedMs, MOST_BEHIND_MS) * this.stepsPerSecond * TIMES[speed]) / 1000;
		const steps = Math.floor(this.#owed);
		this.#owed -= steps;
		return steps;
	}
}
