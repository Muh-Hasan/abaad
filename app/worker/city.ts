import type { Change } from "./made/types/Change.ts";
import type { Command } from "./made/types/Command.ts";
import type { FromWorker, Recording, ToWorker } from "./messages.ts";

/** The only way the picture and the controls reach the city. */
export class City {
	readonly #worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
	readonly #waiting: ((recording: Recording) => void)[] = [];

	constructor(onChange: (change: Change) => void, onFailure: (reason: string) => void) {
		this.#worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
			if (data.type === "changes") data.changes.forEach(onChange);
			else if (data.type === "recording") this.#waiting.shift()?.(data.recording);
			else onFailure(data.reason);
		};
		this.#worker.onerror = (event) => onFailure(event.message || "its file did not load");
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
