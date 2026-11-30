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
assert "| V2 | *(dropped)* | — | — |" in build.current_table(build.parse_steps(log))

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

# notes: a `steps:` line links a note to tree points, and relative images are re-pointed at the page's folder
import tempfile
from pathlib import Path
with tempfile.TemporaryDirectory() as d:
    root = Path(d); (root / "Ideas").mkdir(); (root / "Changelog").mkdir()
    (root / "Ideas" / "a.md").write_text("---\ntitle: A\ntype: idea\nsteps: [AR-01, AR-03]\npillars: [1, 4]\n---\n![x](assets/x.png) [w](https://e.org)\n")
    (root / "Ideas" / "b.md").write_text("---\ntitle: B\n---\nno steps, skipped\n")
    (root / "Ideas" / "c.md").write_text("---\ntitle: C\ntype: idea\nsteps: []\n---\nan idea not linked yet, kept\n")
    (root / "Ideas" / "_template.md").write_text("---\ntype: idea\nsteps: []\n---\ntemplate, skipped\n")
    notes = build.collect_notes(root, root / "Changelog", {"AR-01", "AR-03"})
    assert list(notes) == ["Ideas/a.md", "Ideas/c.md"], notes
    assert notes["Ideas/c.md"]["steps"] == [], notes
    a = notes["Ideas/a.md"]
    assert (a["steps"], a["pillars"], a["type"]) == (["AR-01", "AR-03"], ["1", "4"], "idea"), a
    assert a["body"] == "![x](../Ideas/assets/x.png) [w](https://e.org)\n", a["body"]
print("notes ok")
