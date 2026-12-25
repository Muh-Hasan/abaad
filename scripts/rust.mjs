// Runs Rust: through WSL on Windows, directly on Linux. Nothing else needs to know the difference.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Build files stay inside WSL, because the Windows drive is slow from there.
const SETUP = "export PATH=$HOME/.cargo/bin:$PATH CARGO_TARGET_DIR=$HOME/.cache/abaad-target CARGO_TERM_COLOR=never";
const TYPES = "TS_RS_EXPORT_DIR=$PWD/app/worker/made/types";

/** Runs a program and gives back what it printed. Fails with its whole output. */
export function run(program, args, input) {
	return new Promise((done, fail) => {
		const child = spawn(program, args, { cwd: root, stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
		let out = "";
		let all = "";
		child.stdout.on("data", (text) => {
			out += text;
			all += text;
		});
		child.stderr.on("data", (text) => {
			all += text;
		});
		child.stdin.on("error", () => {}); // It may finish without reading its input.
		child.stdin.end(input ?? "");
		child.on("error", (error) => fail(new Error(`${program} did not start: ${error.message}`)));
		child.on("close", (code) => (code === 0 ? done(out) : fail(new Error(all.trim() || `${program} stopped with code ${code}`))));
	});
}

/** Runs one line of bash with Rust ready. Do not use double quotes in it: they do not survive the trip into WSL. */
export function rust(line, input) {
	const shell = ["bash", "-c", `${SETUP}; ${line}`];
	return process.platform === "win32" ? run("wsl.exe", ["-e", ...shell], input) : run(shell[0], shell.slice(1), input);
}

/** Makes the WebAssembly and its TypeScript wrapper. */
export const buildCity = () =>
	rust(
		"cargo build -q --release --locked -p bridge --target wasm32-unknown-unknown && " +
			"wasm-bindgen --target web --out-dir app/worker/made $CARGO_TARGET_DIR/wasm32-unknown-unknown/release/bridge.wasm",
	);

/** Runs the city's tests. This also writes the TypeScript types. */
export const testCity = () => rust(`${TYPES} cargo test -q --locked --workspace`);

export const makeTypes = () => rust(`${TYPES} cargo test -q --locked -p city export_bindings`);

/** Installs the wasm-bindgen tool that matches the library, unless it is there. */
async function setup() {
	const version = readFileSync(join(root, "Cargo.lock"), "utf8").match(/name = "wasm-bindgen"\r?\nversion = "([^"]+)"/)?.[1];
	if (!version) throw new Error("Cargo.lock does not name a wasm-bindgen version");
	await rust(
		`wasm-bindgen --version 2>/dev/null | grep -qxF 'wasm-bindgen ${version}' || cargo install -q --locked --force wasm-bindgen-cli --version ${version}`,
	);
	console.log(`wasm-bindgen ${version} is ready`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const line = process.argv.slice(2).join(" ");
	try {
		if (line === "setup") await setup();
		else console.log(await rust(line));
	} catch (error) {
		console.error(error.message);
		process.exit(1);
	}
}
