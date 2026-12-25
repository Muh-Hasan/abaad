import { expect, test } from "bun:test";
import { Pace } from "./pace.ts";

function stepsIn(seconds: number, frameMs: number, speed: "paused" | "normal" | "fastest") {
	const pace = new Pace(10);
	let steps = 0;
	for (let at = 0; at < seconds * 1000; at += frameMs) steps += pace.due(frameMs, speed);
	return steps;
}

test("speed changes how many steps run, not the gap between calls", () => {
	expect(stepsIn(8, 125, "normal")).toBe(80);
	expect(stepsIn(8, 31.25, "normal")).toBe(80);
	expect(stepsIn(8, 31.25, "fastest")).toBe(320);
	expect(stepsIn(8, 31.25, "paused")).toBe(0);
});

test("a long freeze slows time instead of causing a rush of steps", () => {
	expect(new Pace(10).due(60_000, "fastest")).toBe(10);
});
