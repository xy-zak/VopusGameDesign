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
def fails(log):
    try: build.build_graph(build.parse_steps("## Steps\n" + log))
    except SystemExit: return True
    return False
assert fails(step(0, "main", "major", "—", "kept") + step(1, "a", "major", "AR-00", "open") + "### Merge · a\n> date: x\n")  # still open
assert fails(step(0, "main", "major", "—", "kept") + "### Merge · main\n> date: x\n")  # the trunk
assert fails(step(0, "main", "major", "—", "kept") + step(1, "a", "major", "AR-00", "kept") + "### Merge · a\n> date: x\n" + step(2, "a", "minor", "AR-01", "open"))  # no steps after a merge
print("ok")

# frontmatter: lists written either way (Obsidian's Properties panel writes the indented form), quotes taken off
fm = build.frontmatter('---\ntitle: "A: b"\nsteps:\n  - AR-01\n  - "AR-03"\npillars: [chaos, teamwork]\nempty: []\nsource: "[[X]] #1"\n---\nbody\n')
assert fm == {"title": "A: b", "steps": ["AR-01", "AR-03"], "pillars": ["chaos", "teamwork"], "empty": [], "source": "[[X]] #1"}, fm
assert build.listed(fm["steps"]) == ["AR-01", "AR-03"] and build.listed("[AR-01, AR-03]") == ["AR-01", "AR-03"] and build.listed(None) == []

# notes: only the page's folders are read; each folder sets the type; steps and pillars must exist; problems are listed
import tempfile
from pathlib import Path
def notes_in(files, steps=("AR-01", "AR-03"), keys=("chaos", "teamwork")):
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        for path, text in {"Changelog/Log.md": "", **files}.items():
            (root / path).parent.mkdir(parents=True, exist_ok=True); (root / path).write_text(text)
        inv = {"read": [], "skipped": [], "warnings": []}
        try:
            notes = build.collect_notes(root, root / "Changelog", set(steps), list(keys), inv)
        except SystemExit as e:
            return str(e)
        build.inventory_skipped(root, inv, {"Changelog/Log.md"})
        return notes, inv
notes, inv = notes_in({
    "Ideas/a.md": "---\ntitle: A\nsteps: [AR-01, AR-03]\npillars: [chaos, teamwork]\n---\n![x](assets/x.png) [w](https://e.org) [[B note]] [[Nowhere]]\n",
    "Ideas/assets/x.png": "",
    "Ideas/c.md": "---\ntitle: C\nsteps: []\n---\nan idea not linked yet: still shown\n",
    "Ideas/_template.md": "---\nsteps: []\n---\ntemplate\n",
    "Notes/B note.md": "---\ntype: research\nsteps:\n  - AR-03\n---\n![gone](assets/gone.png)\n",
    "Notes/loose.md": "---\ntitle: Loose\n---\nno steps\n",
    "Game Design Pillars/Arch.md": "---\nsteps: [AR-01]\n---\nfoundation\n",
    "Sketches/old.md": "---\nsteps: [AR-01]\n---\nnot a page folder\n"})
assert list(notes) == ["Game Design Pillars/Arch.md", "Ideas/a.md", "Ideas/c.md", "Notes/B note.md"], list(notes)
assert [notes[k]["type"] for k in notes] == ["foundation", "idea", "idea", "research"]
a = notes["Ideas/a.md"]
assert (a["steps"], a["pillars"]) == (["AR-01", "AR-03"], ["chaos", "teamwork"]), a
assert a["body"].startswith("![x](../Ideas/assets/x.png) [w](https://e.org)"), a["body"]
assert inv["warnings"] == ["Ideas/a.md: links to [[Nowhere]], which is no note", "Notes/B note.md: links to assets/gone.png, which isn't there",
                           "Notes/loose.md: no steps: line, so the page shows it nowhere"], inv["warnings"]
skipped = {r["path"]: r["why"] for r in inv["skipped"]}
assert set(skipped) == {"Ideas/_template.md", "Notes/loose.md", "Sketches/old.md"} and "not in" in skipped["Sketches/old.md"], skipped
assert "is type idea, not 'note'" in notes_in({"Ideas/x.md": "---\ntype: note\n---\n"})
assert "is type note or research or sketch" in notes_in({"Notes/x.md": "---\ntype: idea\nsteps: [AR-01]\n---\n"})
assert "unknown step AR-09" in notes_in({"Notes/x.md": "---\nsteps: [AR-09]\n---\n"})
assert "unknown pillar 1" in notes_in({"Ideas/x.md": "---\npillars: [1]\n---\n"})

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
