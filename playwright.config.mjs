import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "app",
	testMatch: "**/*.play.mjs",
	reporter: "line",
	timeout: 60_000,
	use: { baseURL: "http://127.0.0.1:5331" },
	webServer: { command: "node node_modules/vite/bin/vite.js preview", url: "http://127.0.0.1:5331", reuseExistingServer: false },
});
