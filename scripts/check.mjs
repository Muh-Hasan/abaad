// The one check command: plans, harness, city, page and a short game in a browser.
// Prints only what failed. Run: node scripts/check.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCity, run, rust, testCity } from "./rust.mjs";

process.chdir(join(dirname(fileURLToPath(import.meta.url)), ".."));
const problems = [];
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8" })
	.split("\n")
	.filter((file) => file && existsSync(file));
const lines = (text) => text.trimEnd().split("\n").length;
// A skill that came from someone else keeps its licence beside it.
const outside = (file) => {
	const folder = file.match(/^\.claude\/skills\/[^/]+/)?.[0];
	return Boolean(folder) && (existsSync(`${folder}/LICENSE`) || existsSync(`${folder}/LICENSE.txt`));
};

for (const file of files) {
	if (/\.(png|jpg|glb|ktx2|wasm|woff2|ogg)$/.test(file)) continue;
	const text = readFileSync(file, "utf8");

	// The repository is public.
	const emails = [...text.matchAll(/[\w.+-]+@[\w-]+\.(com|pk|net|org|io)\b/g)].map(([found]) => found);
	if (emails.some((found) => !/noreply|example\./.test(found))) problems.push(`${file}: contains an email address`);
	if (/[\\/]Users[\\/]+[^\\/\n]+[\\/]|\/home\/(?!runner)[^/\n]+\//.test(text)) problems.push(`${file}: contains a path from someone's computer`);
	if (/-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_\w{30}|\bgithub_pat_\w{30}|\bsk-[\w-]{30}|\bAKIA[A-Z0-9]{16}\b/.test(text))
		problems.push(`${file}: looks like it contains a key`);

	if (!file.endsWith(".md") || outside(file)) continue;
	for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
		if (/^(https?:|#|mailto:)/.test(target)) continue;
		if (!existsSync(join(dirname(file), target.split("#")[0]))) problems.push(`${file}: link to missing file ${target}`);
	}
	const limit =
		file === "CLAUDE.md" ? 80 : /^plans\//.test(file) ? 120 : /^\.claude\/rules\//.test(file) ? 40 : /^\.claude\/(agents|skills)\//.test(file) ? 60 : Infinity;
	if (lines(text) > limit) problems.push(`${file}: ${lines(text)} lines, the limit is ${limit}`);
}

for (const name of readdirSync(".claude/skills")) {
	const file = `.claude/skills/${name}/SKILL.md`;
	if (!existsSync(file)) problems.push(`${file}: missing`);
	else if (!new RegExp(`^---\\r?\\n[\\s\\S]*?^name: ${name}\\r?$[\\s\\S]*?^description: \\S`, "m").test(readFileSync(file, "utf8")))
		problems.push(`${file}: needs a name that matches its folder, and a description`);
}
for (const file of readdirSync(".claude/agents")) {
	if (!readFileSync(`.claude/agents/${file}`, "utf8").includes(`\nname: ${basename(file, ".md")}\n`))
		problems.push(`.claude/agents/${file}: name must match the file`);
}
try {
	JSON.parse(readFileSync(".claude/settings.json", "utf8"));
} catch (error) {
	problems.push(`.claude/settings.json: ${error.message}`);
}

/** Runs jobs side by side and notes each one that fails. */
async function together(jobs) {
	await Promise.all(Object.entries(jobs).map(([name, job]) => job().catch((error) => problems.push(`${name} failed:\n${error.message}`))));
}
const node = (...args) => run(process.execPath, args);

if (!existsSync("node_modules")) problems.push("the libraries are missing: run bun install, then bun run setup");
else {
	await together({
		"hook tests": () => node("--test", "--test-reporter=dot", ".claude/hooks/guard.test.mjs"),
		"format and common mistakes": () => node("node_modules/@biomejs/biome/bin/biome", "ci", "--colors=off"),
		"Rust format": () => rust("cargo fmt --all --check"),
		"city tests and common mistakes": async () => {
			await testCity();
			await rust("cargo clippy -q --locked --workspace --all-targets -- -D warnings");
		},
		"city build": buildCity,
		"other tests": () => run("bun", ["test", "app"]),
	});
	// These need the files the city build and tests write.
	if (!problems.length)
		await together({ types: () => node("node_modules/typescript/bin/tsc"), "page build": () => node("node_modules/vite/bin/vite.js", "build") });
	if (!problems.length) await together({ "browser test": () => node("node_modules/@playwright/test/cli.js", "test") });
}

if (problems.length) {
	console.error(problems.join("\n"));
	process.exit(1);
}
console.log(`ok: ${files.length} files, plans, harness, city, page, browser test`);
