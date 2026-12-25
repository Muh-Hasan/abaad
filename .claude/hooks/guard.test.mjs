import assert from "node:assert/strict";
import { test } from "node:test";
import { check } from "./guard.mjs";

// The stub knows one folder, /work. Anywhere else it cannot tell the branch.
const on = (branch) => (command) =>
	check(
		command,
		"/work",
		(folder) => (/work$/.test(folder) ? branch : ""),
		(name) => !name.includes("."),
	);

const refusedAnywhere = [
	"git push --force",
	"git push origin feat/tanks --force",
	"git push -f origin feat/tanks",
	"git push -uf origin feat/tanks",
	"git push --force-with-lease",
	"git push origin +feat/tanks",
	"git push origin main",
	"git push origin HEAD:main",
	"git push origin :main",
	"git push origin --delete main",
	"git push origin feat/tanks:refs/heads/main",
	"git push --tags",
	"git tag v0.1.0",
	"git tag -a v0.1.0 -m 'first'",
	"git -C ../other push --force",
	"npm test && git push --force",
	"cd sim; git push -f",
	"git push origin tag v1",
	"# don't stop\ngit push --force",
	"if true; then git push --force; fi",
	"command git push --force",
	"git push --force 2>&1 | tail -1",
	"gh pr merge 1 --squash",
	"gh -R a/b pr merge 1",
	"gh pr -R a/b merge 1",
	"gh --repo=a/b release create v1",
	"GH_TOKEN=x gh pr merge 1",
	"gh release create v0.1.0",
	"gh repo edit --visibility private",
	"gh api -X PUT repos/a/b/pulls/1/merge",
	"gh api --method PATCH repos/a/b -f has_wiki=false",
	"gh pr create --title x --body '🤖 Generated with [Claude Code](https://claude.com/claude-code)'",
	"gh pr create --body \"$(cat <<'EOF'\nGenerated with [Claude Code]\nEOF\n)\"",
];

const allowedOnBranch = [
	"git push",
	"git push -u origin feat/tanks",
	"git push origin HEAD",
	"git push origin fix/main-pump",
	"git commit -m 'docs: explain why git push --force is refused'",
	"git commit -m \"$(cat <<'EOF'\ndocs: rules\n\ngit push --force\ngh pr merge 1\nEOF\n)\"",
	"git commit -m @'\ndocs: rules\ngit tag v1\n'@",
	"git merge origin/main",
	"git tag",
	"git tag 2>&1",
	"git push -u origin feat/tanks 2>&1 | tail -3",
	"git commit -m x > out.txt",
	"git tag --list 'v*'",
	"gh pr view 1",
	"gh pr create --title 'feat: tanks' --body-file body.md",
	"gh api repos/a/b/pulls/1",
	"gh release list",
	"gh pr create --title x --body 'Leaves out the Generated with Claude Code line'",
	"echo git push --force",
	"git log --format=%H main",
];

for (const command of refusedAnywhere) test(`refuses: ${command.split("\n")[0]}`, () => assert.ok(on("feat/tanks")(command)));
for (const command of allowedOnBranch) test(`allows: ${command.split("\n")[0]}`, () => assert.equal(on("feat/tanks")(command), null));

test("main takes no commits, merges or pushes", () => {
	for (const command of [
		"git commit -m x",
		"git merge feat/tanks",
		"git push",
		"git push origin HEAD",
		"git push origin @",
		"git push 2>&1",
		"git pull origin feat/x",
	])
		assert.ok(on("main")(command), command);
});

test("main can be brought up to date", () => {
	for (const command of ["git pull --ff-only", "git merge --ff-only origin/main", "git status"]) assert.equal(on("main")(command), null, command);
});

test("follows a branch switch inside one command", () => {
	assert.equal(on("main")("git switch -c feat/tanks && git commit -m x && git push -u origin feat/tanks"), null);
	assert.ok(on("feat/tanks")("git switch main && git commit -m x"));
});

test("still knows it is on main when the folder is hard to read", () => {
	for (const command of ["cd /d/My\\ Games/abaad && git commit -m x", 'cd "$PWD" && git commit -m x', "cd .. 2>/dev/null; git commit -m x"])
		assert.ok(on("main")(command), command);
});

test("restoring a file is not a branch switch", () => {
	assert.ok(on("main")("git checkout README.md && git commit -m x"));
	assert.equal(on("main")("git checkout -b feat/tanks && git commit -m x"), null);
});
