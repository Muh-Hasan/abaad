import { expect, test } from "@playwright/test";
import { rust } from "../scripts/rust.mjs";

test("a few days play without errors, and match the same days outside the browser", async ({ page }, info) => {
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => message.type() === "error" && errors.push(message.text()));

	await page.goto("/");
	const date = page.locator(".clock output");
	await expect(date).toHaveText("Day 1, month 1, year 1");
	await page.getByRole("button", { name: "Four times as fast" }).click();
	await expect(date).toHaveText("Day 4, month 1, year 1", { timeout: 30_000 });
	await page.getByRole("button", { name: "Pause" }).click();
	await expect(page.getByRole("button", { name: "Pause" })).toHaveAttribute("aria-pressed", "true");

	const { mark, ...played } = await page.evaluate(() => globalThis.abaad.record());
	expect(played.steps).toBeGreaterThanOrEqual(360);
	const outside = await rust("cargo run -q --locked -p city --example replay", JSON.stringify(played));
	expect(outside.trim()).toBe(mark);

	await page.screenshot({ path: info.outputPath("map.png") });
	expect(errors).toEqual([]);
});
