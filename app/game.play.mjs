import { expect, test } from "@playwright/test";
import { rust } from "../scripts/rust.mjs";

// The test browser has no graphics chip, so give it a small picture to draw.
test.use({ viewport: { width: 480, height: 270 } });

test("a few days play without errors, and match the same days outside the browser", async ({ page }, info) => {
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => message.type() === "error" && errors.push(message.text()));

	await page.goto("/");
	await page.waitForFunction(() => globalThis.abaad?.picture);
	await page.evaluate(() => globalThis.abaad.picture.setQuality("low"));
	const date = page.locator(".clock output");
	await expect(date).toHaveText(/^Day \d+, month 1, year 1$/, { timeout: 30_000 });
	// A new game opens on a busy highway, not on an empty map.
	await expect.poll(() => page.evaluate(() => globalThis.abaad.picture?.vehicles() ?? 0)).toBeGreaterThan(100);
	await page.screenshot({ path: info.outputPath("opening.png") });
	// Drawing without a graphics chip leaves no time for clicks, so it rests while the days pass.
	await page.evaluate(() => globalThis.abaad.picture.rest(true));
	await page.getByRole("button", { name: "Four times as fast" }).click();
	await expect(date).toHaveText(/^Day ([4-9]|\d\d), month 1, year 1$/, { timeout: 30_000 });
	await page.getByRole("button", { name: "Pause" }).click();
	await expect(page.getByRole("button", { name: "Pause" })).toHaveAttribute("aria-pressed", "true");

	const { mark, ...played } = await page.evaluate(() => globalThis.abaad.record());
	expect(played.steps).toBeGreaterThanOrEqual(360);
	const outside = await rust("cargo run -q --locked -p city --example replay", JSON.stringify(played));
	expect(outside.trim()).toBe(mark);

	await page.evaluate(() => {
		globalThis.abaad.picture.rest(false);
		return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
	});
	expect(errors).toEqual([]);
});
