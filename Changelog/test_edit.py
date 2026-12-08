"""Check build.py's note edits (what serve.py does for the page's editor) on test_fixture.md, then parse the result back.
Run: python3 test_edit.py"""
from pathlib import Path
import build

note = Path(__file__).with_name("test_fixture.md").read_text(encoding="utf-8")


def fails(fn, *args, match=""):
    try:
        fn(*args)
    except ValueError as e:
        return match in str(e)
    return False


# edit: only the named fields change, and the copy-me template (an AR-01 inside a comment) is left alone
md = build.edit_step(note, "AR-01", {"observe": "Seen\nin review.", "status": "kept", "evidence": "feedback"})
assert "- **Observe:** Seen in review." in md
assert "> branch: main · scale: minor · parents: AR-00 · date: 2026-11-29 · evidence: desk analysis · status: open" in md, "template untouched"
assert len(md.split("\n")) == len(note.split("\n"))
assert fails(build.edit_step, note, "AR-99", {"plan": "x"}, match="not in the note")
assert fails(build.edit_step, note, "AR-01", {"variable": "A · B"}, match="can't contain")
assert fails(build.edit_step, note, "AR-01", {"branch": "x"}, match="editable fields")

# add: a minor step takes its parent's branch, a major step needs a new, well-formed branch name
base = dict(variable="Pit tempo", change="The piece speeds up", evidence="prototype", status="open", plan="p", act="a",
            observe="Not tested yet.", reflect="Pending.", date="2026-12-01")
md, sid, branch = build.add_step(md, {**base, "parent": "AR-03", "scale": "minor"})
assert (sid, branch) == ("AR-04", "side")
md = build.edit_step(md, "AR-03", {"status": "superseded by AR-04"})
md, sid, _ = build.add_step(md, {**base, "variable": "Throw feel", "parent": "AR-01", "scale": "major", "branch": "verb-feel"})
assert sid == "AR-05"
assert fails(build.add_step, md, {**base, "parent": "AR-05", "scale": "major", "branch": "verb-feel"}, match="already exists")
assert fails(build.add_step, md, {**base, "parent": "AR-05", "scale": "major", "branch": "Verb Feel"}, match="lowercase")
assert fails(build.add_step, md, {**base, "parent": "AR-77", "scale": "minor"}, match="not in the note")
assert fails(build.add_step, md, {**base, "variable": "", "parent": "AR-05", "scale": "minor"}, match="Name the variable")

# merge: once per branch (side is settled once AR-04 is kept)
md = build.add_merge(build.edit_step(md, "AR-04", {"status": "kept"}), "side", "The pit joins main", "2026-12-02")
assert fails(build.add_merge, md, "side", match="already merged")

# delete: not while another step builds on it or names it as its replacement
assert fails(build.delete_step, md, "AR-03", match="AR-04 builds on AR-03")
assert fails(build.delete_step, md, "AR-04", match="AR-03 says it was superseded by AR-04")
assert fails(build.delete_step, md, "AR-42", match="not in the note")
gone = build.delete_step(md, "AR-05")
assert "### AR-05" not in gone and "\n\n\n" not in gone and gone.count("### AR-04 · ") == 1
assert [s["id"] for s in build.only_steps(build.parse_steps(gone))] == ["AR-00", "AR-01", "AR-02", "AR-03", "AR-04"]
last = build.delete_step(note, "AR-03")  # the last block in the note
assert last.endswith("- **Reflect:** r2\n") and "AR-03" not in last.split("-->")[-1], last[-80:]

# build.py reads it all back
entries = build.parse_steps(md)
nodes, _ = build.build_graph(entries)
assert [n["id"] for n in nodes[-3:]] == ["AR-04", "AR-05", "merge-side"], [n["id"] for n in nodes]
assert next(e for e in entries if e.get("id") == "AR-03")["by"] == "AR-04"

# owners: a step's owner goes at the end of its meta line, and comes off it when emptied
md = build.edit_step(md, "AR-02", {"owner": "Zak"})
assert "evidence: desk analysis · status: kept · owner: Zak" in md and next(s for s in build.parse_steps(md) if s.get("id") == "AR-02")["owners"] == ["Zak"]
# one owner per step: never two (a name said twice is still one)
assert fails(build.edit_step, md, "AR-02", {"owner": "Zak, Thibaud"}, match="one owner")
assert "status: kept · owner: Zak\n" in build.edit_step(md, "AR-02", {"owner": " Zak ,Zak"})
assert fails(build.edit_step, md, "AR-02", {"owner": "Zak, A · B"}, match="can't contain")
assert "owner:" not in build.edit_step(md, "AR-02", {"owner": ""}).split("### AR-02")[1].split("###")[0]
assert fails(build.edit_step, md, "AR-02", {"owner": "A · B"}, match="can't contain")
# a minor step can name its own owner too (without one, it takes its major step's)
assert "owner: Thibaud" in build.edit_step(md, "AR-03", {"owner": "Thibaud"}).split("### AR-03")[1].split("###")[0]
assert build.edit_step(md, "AR-03", {"owner": ""}) == md  # clearing one is always allowed
md2, sid, _ = build.add_step(md, {**base, "parent": "AR-02", "scale": "minor", "owner": "Thibaud"})
assert "status: open · owner: Thibaud" in md2.split(f"### {sid}")[1]
md2, sid, _ = build.add_step(md, {**base, "parent": "AR-02", "scale": "minor", "owner": ""})
assert "owner:" not in md2.split(f"### {sid}")[1]
assert fails(build.add_step, md, {**base, "parent": "AR-02", "scale": "minor", "owner": "Zak, Thibaud"}, match="one owner")
md2, sid, _ = build.add_step(md, {**base, "parent": "AR-02", "scale": "major", "branch": "rope", "owner": "Thibaud"})
assert "status: open · owner: Thibaud" in md2

# the settings' owners table: written, read back, edited; a rename follows onto the steps, a delete waits until no step names them
st = build.set_owners("", [])
assert st.startswith("---\ntitle: Settings") and build.parse_owners(st) == []
st, md, label = build.edit_owners(st, md, {"op": "owner-add", "name": "Zak", "role": "Game design"})
st, md, _ = build.edit_owners(st, md, {"op": "owner-add", "name": " Thibaud ", "role": ""})
assert build.parse_owners(st) == [{"name": "Zak", "role": "Game design", "colour": "cyan"}, {"name": "Thibaud", "role": "", "colour": "pink"}] and label == "add owner Zak"
# colours: each owner gets the first one free, can be given another, and only from the palette; once all are taken, the least used
st2, _, label = build.edit_owners(st, md, {"op": "owner-edit", "name": "Zak", "colour": "Rust"})
assert label == "owner Zak colour" and "| Zak | Game design | rust |" in st2
assert fails(build.edit_owners, st, md, {"op": "owner-edit", "name": "Zak", "colour": "teal"}, match="isn't one of the owners' colours")
assert fails(build.edit_owners, st, md, {"op": "owner-add", "name": "Ana", "colour": "purple"}, match="isn't one of the owners' colours")
st2, _, _ = build.edit_owners(st2, md, {"op": "owner-add", "name": "Ana"})
assert build.parse_owners(st2)[2]["colour"] == "cyan", "a colour freed by another is handed out first"
many = [{"name": f"O{i}", "role": "", "colour": c} for i, c in enumerate(build.COLOURS)]
assert build.free_colour(many) == "cyan" and build.free_colour(many + [{"colour": "cyan"}]) == "pink"
# a table from before colours: read with none, and given them on the next edit
old = "## Owners\n\n| Name | Role |\n| --- | --- |\n| A | x |\n| B | y |\n"
assert build.parse_owners(old) == [{"name": "A", "role": "x", "colour": ""}, {"name": "B", "role": "y", "colour": ""}]
assert [o["colour"] for o in build.with_colours(build.parse_owners(old))] == ["cyan", "pink"]
assert "| B | z | pink |" in build.edit_owners(old, md, {"op": "owner-edit", "name": "B", "role": "z"})[0]
assert fails(build.edit_owners, st, md, {"op": "owner-add", "name": "zak"}, match="already an owner")
assert fails(build.edit_owners, st, md, {"op": "owner-add", "name": "A | B"}, match="can't contain")
assert fails(build.edit_owners, st, md, {"op": "owner-add", "name": "A, B"}, match="can't contain")
assert fails(build.edit_owners, st, md, {"op": "owner-delete", "name": "Zak"}, match="Zak owns AR-02")
st, md, label = build.edit_owners(st, md, {"op": "owner-edit", "name": "Zak", "to": "Zak S", "role": "Lead"})
assert label == "rename owner Zak to Zak S" and "owner: Zak S" in md and "owner: Zak\n" not in md
assert build.parse_owners(st)[0] == {"name": "Zak S", "role": "Lead", "colour": "cyan"}
assert fails(build.edit_owners, st, md, {"op": "owner-edit", "name": "Thibaud", "to": "zak s"}, match="already an owner")
# a minor step's own owner: a rename follows onto it, and it can't be removed while the step names them
md = build.edit_step(md, "AR-03", {"owner": "Thibaud"})
assert fails(build.edit_owners, st, md, {"op": "owner-delete", "name": "Thibaud"}, match="Thibaud owns AR-03")
st, md, _ = build.edit_owners(st, md, {"op": "owner-edit", "name": "Thibaud", "to": "Thib"})
assert "owner: Thib\n" in md.split("### AR-03")[1]
st, md, _ = build.edit_owners(st, md, {"op": "owner-edit", "name": "Thib", "to": "Thibaud"})
md = build.edit_step(md, "AR-03", {"owner": ""})
st, md, _ = build.edit_owners(st, md, {"op": "owner-delete", "name": "Thibaud"})
assert [o["name"] for o in build.parse_owners(st)] == ["Zak S"]
# the table is found under its heading, whatever comes after it
st = "# S\n\n## Owners\n\ntext\n\n| Name | Role |\n| --- | --- |\n| A | x |\n\n## Other\n\nkept\n"
assert build.parse_owners(st) == [{"name": "A", "role": "x", "colour": ""}]
assert build.set_owners(st, [{"name": "B", "role": "", "colour": "olive"}]) == st.replace("| Name | Role |\n| --- | --- |\n| A | x |", "| Name | Role | Colour |\n| --- | --- | --- |\n| B |  | olive |")
print("edit ok")
