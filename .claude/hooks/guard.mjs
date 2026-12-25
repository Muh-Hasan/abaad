// Stops an agent from doing what only the owner does: committing to main, merging, tagging,
// releasing, force-pushing or changing repository settings.
// It catches mistakes. It is not a security wall: a script that runs git itself gets past it.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const OWNER = "Only the owner does this (plans/workflow.md). Stop and ask them to do it.";

/** Text passed to a command is not a command, so heredocs and PowerShell here-strings go first. */
function withoutTextBlocks(command) {
	return command
		.replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, "TEXT")
		.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\s|\)|$)/g, "$3\n");
}

/** Splits a command line into simple commands, each a list of words. */
export function parse(command) {
	const commands = [];
	let words = [];
	let word = null;
	let quote = null;
	const endWord = () => {
		if (word !== null) words.push(word);
		word = null;
	};
	const endCommand = () => {
		endWord();
		if (words.length) commands.push(words);
		words = [];
	};
	const text = withoutTextBlocks(command).replace(/[\\`]\r?\n/g, " ");
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (quote) {
			if (char === quote) quote = null;
			else word += char;
		} else if (char === "\\" && /[\s"'\\;&|()]/.test(text[i + 1] ?? "")) word = (word ?? "") + text[++i];
		else if (char === '"' || char === "'") {
			quote = char;
			word ??= "";
		} else if (char === "#" && word === null) {
			while (i + 1 < text.length && text[i + 1] !== "\n") i++;
		} else if (char === ">" || char === "<") {
			// A redirection such as 2>&1 or > file is not an argument.
			if (/^\d+$/.test(word ?? "")) word = null;
			endWord();
			i += /^[<>&]*[ \t]*[^\s;&|()]*/.exec(text.slice(i))[0].length - 1;
		} else if (/[;&|(){}\n]/.test(char)) endCommand();
		else if (/\s/.test(char)) endWord();
		else word = (word ?? "") + char;
	}
	endCommand();
	return commands;
}

/** Words that can stand in front of the real command. */
const PREFIX = /^(if|then|elif|else|do|while|until|!|command|exec|env|time|nohup|sudo|\w+=.*)$/;

const toPath = (folder, path) => resolve(folder, path.replace(/^\/([a-z])\//i, "$1:/"));

const isMain = (ref) => /^\+?(.*:)?(refs\/heads\/)?main$/.test(ref);

function checkPush(args, branch) {
	if (args.some((a) => /^--(force|mirror|prune)/.test(a) || /^-[a-z]*f/.test(a) || a.startsWith("+"))) return "Force-pushing is not allowed.";
	if (args.some((a) => a === "--tags" || a === "--follow-tags" || a === "tag" || a.includes("refs/tags/"))) return "Pushing tags is not allowed.";
	const refs = args.filter((a) => !a.startsWith("-")).slice(1);
	if (args.includes("--all") || refs.some(isMain)) return "Pushing to main is not allowed.";
	if (branch === "main" && (refs.length === 0 || refs.includes("HEAD") || refs.includes("@"))) return "Pushing to main is not allowed.";
	return null;
}

function checkGh(all) {
	const args = all.filter((a, i) => !/^(-R|--repo)(=|$)/.test(a) && !/^(-R|--repo)$/.test(all[i - 1] ?? ""));
	const [group, action] = args;
	if (group === "pr" && action === "merge") return "Merging is not allowed.";
	if (group === "release" && !["list", "view", "download"].includes(action)) return "Changing releases is not allowed.";
	if (group === "repo" && ["edit", "delete", "archive", "rename"].includes(action)) return "Changing the repository is not allowed.";
	if (group === "api") {
		const changes = args.some((a) => /^(-X|--method=?)?(PUT|POST|PATCH|DELETE)$/i.test(a) || /^(-f|-F|--field|--raw-field|--input)/.test(a));
		const ownerOnly = /\/merges?$|\/git\/(refs|tags)|\/releases|\/protection|\/rulesets|^\/?repos\/[^/]+\/[^/]+$/;
		if (changes && args.some((a) => ownerOnly.test(a))) return "Changing this through the GitHub API is not allowed.";
	}
	return null;
}

/**
 * Returns why the command is refused, or null. `branchAt(folder)` gives the branch checked out there,
 * or "" when it cannot tell. `isBranch(name, folder)` tells a branch from a file.
 */
export function check(command, cwd, branchAt, isBranch) {
	let folder = cwd;
	let switched = null;
	for (const words of parse(command)) {
		while (words.length && PREFIX.test(words[0])) words.shift();
		const name = words[0]?.replace(/^.*[\\/]/, "").replace(/\.exe$/i, "");
		const args = words.slice(1);
		if (/^(cd|Set-Location)$/i.test(name ?? "") && args.length) {
			folder = toPath(folder, args.at(-1));
			switched = null;
		}
		if (name === "gh") {
			const reason = checkGh(args);
			if (reason) return `${reason} ${OWNER}`;
			if (args[0] === "pr" && /Generated with \[Claude Code\]/i.test(command)) {
				return 'Leave the "Generated with Claude Code" line out of pull requests. The owner does not want it.';
			}
		}
		if (name !== "git") continue;

		let at = folder;
		while (args[0]?.startsWith("-")) {
			const option = args.shift();
			if (option === "-C") at = toPath(folder, args.shift() ?? ".");
			else if (option === "-c") args.shift();
		}
		const action = args.shift();
		// When a folder cannot be read, assume the one the session is in.
		const branch = () => switched ?? (branchAt(at) || branchAt(cwd));
		let reason = null;
		if (action === "switch" || action === "checkout") {
			const target = args.filter((a) => !a.startsWith("-"))[0];
			const creates = args.some((a) => /^-[bBcC]$|^--(force-)?create$/.test(a));
			if (target && !args.includes("--") && (creates || action === "switch" || isBranch(target, at))) switched = target;
		} else if (action === "push") reason = checkPush(args, branch());
		else if (action === "tag") {
			const reads = args.length === 0 || args.some((a) => /^(-l|--list|-n\d*|--contains|--points-at|--merged|--sort.*)$/.test(a));
			if (!reads) reason = "Tagging is not allowed.";
		} else if (action === "pull" && branch() === "main" && !args.includes("--ff-only")) {
			reason = "Do not merge into main. Use git pull --ff-only.";
		} else if (["commit", "merge", "cherry-pick", "revert", "am"].includes(action) && !args.includes("--ff-only") && branch() === "main") {
			reason = `Do not ${action} on main. Start a branch first: git switch -c type/topic.`;
		}
		if (reason) return reason.startsWith("Do not") ? reason : `${reason} ${OWNER}`;
	}
	return null;
}

function branchAt(folder) {
	try {
		return execFileSync("git", ["branch", "--show-current"], { cwd: folder, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
	} catch {
		return "";
	}
}

function isBranch(name, folder) {
	try {
		execFileSync("git", ["show-ref", "--verify", "--quiet", `refs/heads/${name}`], { cwd: folder, stdio: "ignore" });
		return true;
	} catch {
		return false;
	}
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
	const input = JSON.parse(readFileSync(0, "utf8"));
	const reason = check(input.tool_input?.command ?? "", input.cwd ?? process.cwd(), branchAt, isBranch);
	if (reason) {
		console.error(reason);
		process.exit(2);
	}
}
