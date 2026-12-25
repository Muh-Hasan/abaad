// Formats a file straight after an agent edits it, so formatting never costs a turn.
// Quiet when the formatter is not installed. Lint problems are left for the check command.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";

const root = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
const file = resolve(JSON.parse(readFileSync(0, "utf8")).tool_input?.file_path ?? "");
const inside = relative(root, file);
const skip = inside.startsWith("..") || resolve(inside) === inside || /^(abaad-source|city-builder-handoff)[\\/]/.test(inside);

if (!skip && existsSync(file)) {
	const type = extname(file);
	let run = null;
	if (type === ".rs") run = spawnSync("rustfmt", ["--edition", "2024", file], { encoding: "utf8" });
	else if ([".ts", ".tsx", ".js", ".mjs", ".json", ".css"].includes(type)) {
		for (let folder = dirname(file); !relative(root, folder).startsWith(".."); folder = dirname(folder)) {
			const biome = join(folder, "node_modules/@biomejs/biome/bin/biome");
			if (existsSync(biome)) {
				run = spawnSync(process.execPath, [biome, "format", "--write", file], { cwd: folder, encoding: "utf8" });
				break;
			}
			if (folder === root) break;
		}
	}
	if (run && !run.error && run.status !== 0) {
		console.error(`Could not format ${inside}:\n${(run.stderr || run.stdout).slice(0, 1500)}`);
		process.exit(2);
	}
}
