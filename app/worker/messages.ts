import type { Land } from "./land.ts";
import type { Change } from "./made/types/Change.ts";
import type { Command } from "./made/types/Command.ts";

/** A game that can be played again outside the browser, and the mark of the city it gave. */
export type Recording = { steps: number; commands: [number, Command][]; mark: string };

export type ToWorker = { type: "command"; command: Command } | { type: "record" };

export type FromWorker =
	| { type: "land"; land: Land }
	| { type: "vehicles"; poses: Float32Array }
	| { type: "changes"; changes: Change[] }
	| { type: "recording"; recording: Recording }
	| { type: "failed"; reason: string };
