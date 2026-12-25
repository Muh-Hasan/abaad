import { join } from "node:path";
import { defineConfig } from "vite";
import { buildCity, makeTypes } from "./scripts/rust.mjs";

/** Builds the city before the page, and again whenever Rust or a data file changes. */
function city() {
	let dev = false;
	return {
		name: "city",
		configResolved(config) {
			dev = config.command === "serve";
		},
		async buildStart() {
			await (dev ? Promise.all([buildCity(), makeTypes()]) : buildCity());
		},
		configureServer(server) {
			const folders = ["city", "bridge", "data"].map((name) => join(server.config.root, name));
			server.watcher.add(folders);
			let building = false;
			let again = false;
			const rebuild = async () => {
				if (building) {
					again = true;
					return;
				}
				building = true;
				try {
					do {
						again = false;
						await Promise.all([buildCity(), makeTypes()]);
					} while (again);
					server.ws.send({ type: "full-reload" });
				} catch (error) {
					server.config.logger.error(error.message);
					server.ws.send({ type: "error", err: { message: error.message, stack: "" } });
				} finally {
					building = false;
					// A save made during a failed build still has to be built.
					if (again) rebuild();
				}
			};
			server.watcher.on("all", (_event, file) => {
				if (/\.(rs|json)$/.test(file) && folders.some((folder) => join(file).startsWith(folder))) rebuild();
			});
		},
	};
}

const address = { host: "127.0.0.1", port: 5330, strictPort: true };

export default defineConfig({
	plugins: [city()],
	// The old prototypes and sketches sit in this folder too, but are not part of the game.
	server: { ...address, watch: { ignored: ["**/abaad-source/**", "**/city-builder-handoff/**", "**/experiments/**"] } },
	optimizeDeps: { entries: ["index.html"] },
	preview: { ...address, port: 5331 },
	// Three.js alone is over the usual warning size, and the game is not a web page that must load in a blink.
	build: { chunkSizeWarningLimit: 1500 },
	worker: { format: "es" },
});
