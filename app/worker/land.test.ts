import { expect, test } from "bun:test";
import { grid, heightAt } from "./land.ts";

test("heights are read between and beyond the readings", () => {
	const heights = grid(Int16Array.from([0, 100, 200, 0, 100, 200, 0, 100, 200]), 10);
	expect(heightAt(heights, 0, 0)).toBeCloseTo(1);
	expect(heightAt(heights, 5, 3)).toBeCloseTo(1.5);
	expect(heightAt(heights, 500, 0)).toBeCloseTo(2, 2);
	expect(heightAt(heights, -500, 0)).toBeCloseTo(0);
});
