"""Check the branch/merge rules on a tiny log. Run: python3 test_build.py"""
import build

def step(i, branch, scale, parent, state):
    return f"### AR-0{i} · V{i} · c{i}\n> branch: {branch} · scale: {scale} · parents: {parent} · date: 2026-01-0{i+1} · evidence: feedback · status: {state}\n\n- **Plan:** p\n"

log = "## Steps\n" + "".join([
    step(0, "main", "major", "—", "kept"),
    step(1, "a", "major", "AR-00", "kept"),       # opens branch a off the trunk
    step(2, "b", "major", "AR-01", "discarded"),  # a is settled -> a merges into main first
    step(3, "c", "major", "AR-01", "open"),       # a already merged -> c builds on that merge
    step(4, "d", "major", "AR-03", "open"),       # c still open -> d nests inside c
])
nodes, branches = build.build_graph(build.parse_steps(log))
ids = [n["id"] for n in nodes]
assert ids == ["AR-00", "AR-01", "merge-a", "AR-02", "AR-03", "AR-04"], ids
fork = {b["name"]: (b["fork"], b["base"], b["state"]) for b in branches}
assert fork == {"main": (None, None, "trunk"), "a": ("AR-00", "main", "merged"), "b": ("merge-a", "main", "abandoned"),
                "c": ("merge-a", "main", "open"), "d": ("AR-03", "c", "open")}, fork
assert "| V2 | *(dropped)* | — | — |" in build.current_table(build.parse_steps(log), "Log")

# an explicit merge: a settled branch rejoins the branch it forked from, and the next step builds on the merge
merged = "## Steps\n" + "".join([step(0, "main", "major", "—", "kept"), step(1, "a", "major", "AR-00", "kept"),
                                  step(2, "a", "minor", "AR-01", "kept")]) + "### Merge · a · A joins main\n> date: 2026-01-05\n\n" + step(3, "b", "major", "AR-02", "open")
nodes, branches = build.build_graph(build.parse_steps(merged))
assert [n["id"] for n in nodes] == ["AR-00", "AR-01", "AR-02", "merge-a", "AR-03"], [n["id"] for n in nodes]
m = nodes[3]
assert (m["from"], m["into"], m["trigger"], m["change"], m["date"]) == ("a", "main", None, "A joins main", "2026-01-05"), m
assert {b["name"]: (b["fork"], b["state"]) for b in branches}["b"] == ("merge-a", "open")
# a merge into another branch: two branches join, and the one it goes into carries on from the merge
two = "## Steps\n" + "".join([step(0, "main", "major", "—", "kept"), step(1, "a", "major", "AR-00", "superseded by AR-04"),
                               step(2, "b", "major", "AR-00", "open"), step(3, "b", "minor", "AR-02", "open")]) \
      + "### Merge · a · A joins b\n> date: 2026-01-05 · into: b\n\n" + step(4, "b", "minor", "AR-03", "open")
nodes, branches = build.build_graph(build.parse_steps(two))
assert [n["id"] for n in nodes] == ["AR-00", "AR-01", "AR-02", "AR-03", "merge-a", "AR-04"], [n["id"] for n in nodes]
m = nodes[4]
assert (m["branch"], m["from"], m["into"], m["gparents"]) == ("b", "a", "b", ["AR-03", "AR-01"]), m
assert {b["name"]: b["state"] for b in branches} == {"main": "trunk", "a": "merged", "b": "open"}
assert "merge a" in build.mermaid(nodes, branches)
def fails(log):
    try: build.build_graph(build.parse_steps("## Steps\n" + log))
    except SystemExit: return True
    return False
assert fails(step(0, "main", "major", "—", "kept") + step(1, "a", "major", "AR-00", "open") + "### Merge · a\n> date: x\n")  # still open
assert fails(step(0, "main", "major", "—", "kept") + "### Merge · main\n> date: x\n")  # the trunk
assert fails(step(0, "main", "major", "—", "kept") + step(1, "a", "major", "AR-00", "kept") + "### Merge · a\n> date: x · into: nowhere\n")  # no such branch
assert fails(step(0, "main", "major", "—", "kept") + step(1, "a", "major", "AR-00", "kept") + "### Merge · a\n> date: x · into: a\n")  # itself
assert fails(step(0, "main", "major", "—", "kept") + step(1, "a", "major", "AR-00", "kept") + "### Merge · a\n> date: x\n" + step(2, "a", "minor", "AR-01", "open"))  # no steps after a merge
print("ok")

# frontmatter: lists written either way (Obsidian's Properties panel writes the indented form), quotes taken off
fm = build.frontmatter('---\ntitle: "A: b"\nsteps:\n  - AR-01\n  - "AR-03"\npillars: [chaos, teamwork]\nempty: []\nsource: "[[X]] #1"\n---\nbody\n')
assert fm == {"title": "A: b", "steps": ["AR-01", "AR-03"], "pillars": ["chaos", "teamwork"], "empty": [], "source": "[[X]] #1"}, fm
assert build.listed(fm["steps"]) == ["AR-01", "AR-03"] and build.listed("[AR-01, AR-03]") == ["AR-01", "AR-03"] and build.listed(None) == []

# notes: only the page's folders are read; the folder sets the type, the file name the title; steps must exist; problems are listed
import tempfile
from pathlib import Path
def notes_in(files, steps=("AR-01", "AR-03")):
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        for path, text in {"Changelog/Log.md": "", **files}.items():
            (root / path).parent.mkdir(parents=True, exist_ok=True); (root / path).write_text(text)
        warnings, used = [], set()
        try:
            notes = build.collect_notes(root, root / "Changelog", set(steps), warnings, used)
        except SystemExit as e:
            return str(e)
        return notes, warnings, sorted(p.relative_to(root.resolve()).as_posix() for p in used)
notes, warnings, used = notes_in({
    "Notes/a.md": "---\nsteps: [AR-01, AR-03]\n---\n![x](assets/x.png) [w](https://e.org) [[B note]] [[Nowhere]]\n",
    "Notes/assets/x.png": "",
    "Notes/c.md": "---\nsteps: []\n---\nnot assigned yet: still shown, in the Notes tab\n",
    "Notes/_template.md": "---\nsteps: []\n---\ntemplate\n",
    "Notes/B note.md": "---\ntype: research\nsteps:\n  - AR-03\n---\n![gone](assets/gone.png)\n",
    "Notes/loose.md": "no frontmatter at all\n",
    "Foundational/Arch.md": "---\nsteps: [AR-01]\n---\nfoundation\n",
    "Foundational/Lost.md": "---\nsteps: []\n---\nno steps: shown all the same\n",
    "Changelog/note-editor/node_modules/pkg/README.md": "not a note",
    "Ideas/old.md": "---\nsteps: [AR-01]\n---\nnot a page folder\n"})
assert list(notes) == ["Foundational/Arch.md", "Foundational/Lost.md", "Notes/B note.md", "Notes/a.md", "Notes/c.md", "Notes/loose.md"], list(notes)
assert [(notes[k]["title"], notes[k]["type"]) for k in notes][1:3] == [("Lost", "foundation"), ("B note", "note")]
a = notes["Notes/a.md"]
assert a["steps"] == ["AR-01", "AR-03"] and a["body"].startswith("![x](../Notes/assets/x.png) [w](https://e.org)"), a
assert notes["Notes/loose.md"]["body"] == "no frontmatter at all\n"
assert warnings == ["Notes/B note.md: links to assets/gone.png, which isn't there", "Notes/a.md: links to [[Nowhere]], which is no note"], warnings
assert used == ["Notes/assets/gone.png", "Notes/assets/x.png"], used
assert "unknown step AR-09" in notes_in({"Notes/x.md": "---\nsteps: [AR-09]\n---\n"})
# a note's pillars and status follow from its text and its steps
PL = [{"key": "chaos", "num": 1}, {"key": "embodied", "num": 2}, {"key": "teamwork", "num": 4}]
assert build.pillars_named("Pillar 1 (order the chaos) and Pillar 4; **P2:** x; P10, AP1, Pillar 3", PL) == ["chaos", "embodied", "teamwork"]
assert build.pillars_named("nothing", PL) == []
st = lambda *s: build.note_status([{"state": x} for x in s])
assert (st("open", "kept"), st("open"), st("discarded", "superseded"), st()) == ("in use", "under test", "dropped", "idea")

# assigning a note to a step (the page's editor): its steps: line is rewritten in step order, whichever form it had
t = "---\ntitle: A\nsteps:\n  - AR-03\n  - AR-01\nstatus: x\n---\nbody\n"
t = build.assign_note(t, "AR-02", True)
assert t == "---\ntitle: A\nsteps: [AR-01, AR-02, AR-03]\nstatus: x\n---\nbody\n", t
assert build.assign_note(t, "AR-03", False) == "---\ntitle: A\nsteps: [AR-01, AR-02]\nstatus: x\n---\nbody\n"
assert build.assign_note("---\ntitle: B\n---\nb", "AR-01", True) == "---\ntitle: B\nsteps: [AR-01]\n---\nb"
# the note editor's frontmatter: lines set in place (either list form), empty ones emptied, new ones added, others kept
t = "---\ntitle: A\nsteps:\n  - AR-01\nauthor: Z\nstatus: x\n---\nold\n"
assert build.split_note(t) == ({"title": "A", "steps": ["AR-01"], "author": "Z", "status": "x"}, "old\n")
assert build.set_meta(t, {"title": "[[B]] #2", "steps": ["AR-01", " AR-02"], "status": "", "pillars": [], "source": "it's \"here\""}, "new\r\n") == \
    "---\ntitle: \"[[B]] #2\"\nsteps: [AR-01, AR-02]\nauthor: Z\nstatus:\nsource: it's \"here\"\n---\nnew\n"
assert build.split_note(build.set_meta("plain", {"title": "T: x"}, "plain"))[0] == {"title": "T: x"}
assert build.assign_note("no frontmatter", "AR-01", True) == "---\nsteps: [AR-01]\n---\n\nno frontmatter"
for on in (True, False):
    try: build.assign_note(t if on else "---\nsteps: []\n---\n", "AR-01" if on else "AR-04", on); raise AssertionError("no change must be refused")
    except ValueError: pass

# pillars: numbered headings, each with a Key: line; the key line isn't part of the text shown
with tempfile.TemporaryDirectory() as d:
    P = Path(d) / "P.md"
    P.write_text("# Pillars\n\n## 1. Order the chaos\n\nKey: `chaos`\n\ntext\n\nmore\n\n## 2. Teamwork is key\n\nKey: teamwork\n\n# Notes\nnot a pillar\n")
    assert build.parse_pillars(P) == [{"key": "chaos", "num": 1, "name": "Order the chaos", "body": "text\n\nmore"},
                                      {"key": "teamwork", "num": 2, "name": "Teamwork is key", "body": ""}], build.parse_pillars(P)
    assert build.parse_pillars(Path(d) / "missing.md") == []
    P.write_text("## 1. No key\n\ntext\n")
    try: build.parse_pillars(P); raise AssertionError("a pillar without a key must stop the build")
    except SystemExit as e: assert "needs a `Key: short-name` line" in str(e)
print("notes ok")
