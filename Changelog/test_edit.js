/* Check the page editor's markdown edits on the real note, then let build.py parse the result. Run: node test_edit.js */
const assert = require("assert"), fs = require("fs"), { execFileSync } = require("child_process");
const MD = require("./assets/changelog-md.js");
const note = fs.readFileSync(__dirname + "/Game Design Changelog.md", "utf8");

// edit: only the named fields change, and the copy-me template (an AR-01 inside a comment) is left alone
let md = MD.editStep(note, "AR-01", { observe: "Seen\nin review.", status: "kept", evidence: "feedback" });
assert(md.includes("- **Observe:** Seen in review."));
assert(md.includes("> branch: main · scale: minor · parents: AR-00 · date: 2026-11-29 · evidence: desk analysis · status: open"), "template untouched");
assert.strictEqual(md.split("\n").length, note.split("\n").length);
assert.throws(() => MD.editStep(note, "AR-99", { plan: "x" }), /not in the note/);
assert.throws(() => MD.editStep(note, "AR-01", { variable: "A · B" }), /can't contain/);

// add: a minor step takes its parent's branch, a major step needs a new, well-formed branch name
const base = { variable: "Pit cues", change: "Earlier cue", evidence: "prototype", status: "open", plan: "p", act: "a", observe: "Not tested yet.", reflect: "Pending.", date: "2026-12-01" };
let r = MD.addStep(md, { ...base, parent: "AR-21", scale: "minor" });
assert.strictEqual(r.id, "AR-22"); assert.strictEqual(r.branch, "pit-orchestra");
md = MD.editStep(r.md, "AR-21", { status: "superseded by AR-22" });
r = MD.addStep(md, { ...base, variable: "Pit tempo", parent: "AR-22", scale: "major", branch: "pit-tempo", plan: "Pillar 1 (order the chaos): p" });
assert.strictEqual(r.id, "AR-23");
assert.throws(() => MD.addStep(r.md, { ...base, parent: "AR-23", scale: "major", branch: "pit-tempo" }), /already exists/);
assert.throws(() => MD.addStep(r.md, { ...base, parent: "AR-23", scale: "major", branch: "Pit Tempo" }), /lowercase/);
assert.throws(() => MD.addStep(r.md, { ...base, parent: "AR-77", scale: "minor" }), /not in the note/);

// merge: once per branch
md = MD.addMerge(MD.editStep(r.md, "AR-16", { status: "kept" }), "noise-cover", "Quiet window joins the night", "2026-12-02");
assert.throws(() => MD.addMerge(md, "noise-cover", ""), /already merged/);

// build.py reads it all back (noise-cover's only step AR-14 must be settled for its merge)
md = MD.editStep(md, "AR-14", { status: "kept" });
const out = execFileSync("python3", ["-c", `
import sys, build
entries = build.parse_steps(sys.stdin.read())
nodes, branches = build.build_graph(entries)
print(" ".join(n["id"] for n in nodes[-4:]))
print(next(e for e in entries if e.get("id") == "AR-21")["by"])
`], { cwd: __dirname, input: md }).toString().trim().split("\n");
assert.deepStrictEqual(out, ["AR-21 AR-22 AR-23 merge-noise-cover", "AR-22"], out);
console.log("edit ok");
