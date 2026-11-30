#!/usr/bin/env python3
"""Rebuild the changelog from its steps.

Reads the steps in "Game Design Changelog.md", then
  - rewrites the generated Tree and Current design blocks in that note, and
  - rewrites the data block inside the HTML page named by `html:` in its frontmatter,
    including every .md note in the repo whose frontmatter has a `steps:` line.

Usage:  python3 build.py ["Game Design Changelog.md"]
"""
import json, os, re, sys
from pathlib import Path

STATES = {"kept", "open", "superseded", "discarded"}
NOTE_TYPES = {"idea", "note", "sketch", "research"}
LINK_RE = re.compile(r"(\]\()(?!https?:|mailto:|#|/)([^)\s]+)")  # relative markdown link/image targets
DATA_RE = re.compile(r'(<script type="application/json" id="data">)(.*?)(</script>)', re.S)


def frontmatter(text):
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    if not m:
        return {}
    out = {}
    for line in m.group(1).splitlines():
        k, sep, v = line.partition(":")
        if sep:
            out[k.strip()] = v.strip().strip('"')
    return out


def listed(value):
    return [x.strip() for x in value.strip("[]").split(",") if x.strip()]


def collect_notes(root, page_dir, step_ids):
    """Every .md under root with a `steps:` line, plus every `type: idea` (linked or not), keyed by its path from root.
    Hidden folders and files starting with _ (templates) are skipped."""
    notes = {}
    for p in sorted(root.rglob("*.md")):
        rel = p.relative_to(root)
        if any(part.startswith(".") for part in rel.parts) or p.name.startswith("_"):
            continue
        text = p.read_text(encoding="utf-8")
        fm = frontmatter(text)
        steps = listed(fm.get("steps", ""))
        if not steps and fm.get("type") != "idea":
            continue
        bad = [s for s in steps if s not in step_ids]
        if bad:
            sys.exit(f"{rel}: unknown step {', '.join(bad)} in steps:")
        kind = fm.get("type", "note")
        if kind not in NOTE_TYPES:
            sys.exit(f"{rel}: type must be one of {sorted(NOTE_TYPES)}")
        up = Path(os.path.relpath(p.parent, page_dir)).as_posix()
        body = re.sub(r"\A---\n.*?\n---\n", "", text, count=1, flags=re.S)
        body = LINK_RE.sub(lambda m: f"{m.group(1)}{up}/{m.group(2)}", body)  # the page opens images from its own folder
        notes[rel.as_posix()] = {"title": fm.get("title") or p.stem, "type": kind, "steps": steps,
                                 "pillars": listed(fm.get("pillars", "")), "status": fm.get("status", ""), "body": body}
    return notes


def parse_steps(text):
    body = text.split("\n## Steps", 1)[-1]
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)  # the copy-me template lives in a comment
    steps = []
    for chunk in re.split(r"\n(?=### )", body)[1:]:
        head, *rest = chunk.strip().splitlines()
        parts = [p.strip() for p in head[4:].split(" · ", 2)]
        if parts[0].lower() == "merge":  # ### Merge · <branch> · <what it brings>, then > date: …
            meta_line = next((l for l in rest if l.startswith(">")), "")
            meta = {k.strip(): v.strip() for k, v in (p.split(":", 1) for p in meta_line[1:].split(" · ") if ":" in p)}
            if len(parts) < 2 or not parts[1]:
                sys.exit(f"Merge heading needs 'Merge · branch · what it brings': {head!r}")
            steps.append({"kind": "merge", "from": parts[1], "change": parts[2] if len(parts) > 2 else "", "date": meta.get("date", "")})
            continue
        if len(parts) != 3:
            sys.exit(f"Step heading needs 'ID · Variable · Change': {head!r}")
        meta_line = next((l for l in rest if l.startswith(">")), None)
        if meta_line is None:
            sys.exit(f"{parts[0]}: missing the '> branch: … · status: …' line")
        meta = dict(p.split(":", 1) for p in meta_line[1:].split(" · ") if ":" in p)
        meta = {k.strip(): v.strip() for k, v in meta.items()}
        status = meta.get("status", "").split()
        field = lambda name: next((l.split(":**", 1)[1].strip() for l in rest
                                   if l.startswith(f"- **{name}:**")), "")
        step = {
            "kind": "step", "id": parts[0], "variable": parts[1], "change": parts[2],
            "branch": meta.get("branch", ""), "scale": meta.get("scale", ""),
            "parents": [p.strip() for p in meta.get("parents", "—").split(",") if p.strip() not in ("", "—", "-")],
            "date": meta.get("date", ""), "evidence": meta.get("evidence", ""),
            "state": status[0] if status else "",
            "by": status[2] if len(status) == 3 and status[1] == "by" else None,
            "plan": field("Plan"), "act": field("Act"), "observe": field("Observe"), "reflect": field("Reflect"),
            "images": [{"caption": c, "src": s} for c, s in re.findall(r"^!\[(.*?)\]\((.*?)\)\s*$", chunk, re.M)],
        }
        if step["state"] not in STATES:
            sys.exit(f"{step['id']}: status must be one of {sorted(STATES)}")
        if step["scale"] not in ("major", "minor"):
            sys.exit(f"{step['id']}: scale must be major or minor")
        if not step["branch"]:
            sys.exit(f"{step['id']}: missing branch")
        steps.append(step)
    if not steps:
        sys.exit("No steps found under '## Steps'.")
    return steps


def merge_node(b, tip, date, trigger=None, change=""):
    """Merge branch b back into the branch it forked from."""
    m = {"kind": "merge", "id": f"merge-{b['name']}", "branch": b["base"], "gparents": [tip[b["base"]], b["last"]],
         "from": b["name"], "into": b["base"], "first": b["first"], "last": b["last"], "trigger": trigger,
         "change": change, "date": date}
    tip[b["base"]] = b["merge"] = m["id"]
    return m


def build_graph(entries):
    """Lay the steps out as branches and merges, following the rules in the note."""
    steps = [e for e in entries if e["kind"] == "step"]
    by_id, nodes, branches, tip = {}, [], {}, {}  # tip: last node (step or merge) on each branch
    for s in entries:
        if s["kind"] == "merge":  # an explicit merge: the branch's design is confirmed and joins its base
            b = branches.get(s["from"]) or sys.exit(f"Merge · {s['from']}: no such branch above it")
            if b["base"] is None:
                sys.exit(f"Merge · {s['from']}: the trunk has nothing to merge into")
            if b.get("merge"):
                sys.exit(f"Merge · {s['from']}: already merged")
            if not settled(b, steps):
                sys.exit(f"Merge · {s['from']}: settle it first (no open steps, and its major step not discarded)")
            nodes.append(merge_node(b, tip, s["date"], change=s["change"]))
            continue
        if s["id"] in by_id:
            sys.exit(f"{s['id']}: duplicate step id")
        if not s["parents"]:
            fork, base = None, None
        else:
            p = by_id.get(s["parents"][0]) or sys.exit(f"{s['id']}: unknown parent {s['parents'][0]}")
            pb = branches[p["branch"]]
            if s["scale"] == "minor":
                if pb.get("merge"):
                    sys.exit(f"{s['id']}: branch {p['branch']} is merged; build on it with a major step")
                if s["branch"] != p["branch"]:
                    sys.exit(f"{s['id']}: a minor step stays on its parent's branch ({p['branch']})")
                fork = None
            elif pb.get("merge") and pb["last"] == p["id"]:  # already merged: build on the merge
                fork, base = pb["merge"], pb["base"]
            elif pb["base"] is not None and pb["last"] == p["id"] and settled(pb, steps):  # settled, not merged yet: merge it now
                m = merge_node(pb, tip, s["date"], trigger=s["id"])
                nodes.append(m)
                fork, base = m["id"], pb["base"]
            else:  # parent's branch is the trunk, abandoned or still open: nest inside it
                fork, base = p["id"], p["branch"]
        if s["scale"] == "major" or not s["parents"]:
            if s["branch"] in branches:
                sys.exit(f"{s['id']}: branch {s['branch']!r} already exists; a major step opens a new one")
            branches[s["branch"]] = {"name": s["branch"], "base": base, "major": s["id"],
                                     "first": s["id"], "last": s["id"], "fork": fork}
        branches[s["branch"]]["last"] = s["id"]
        node = {**s, "kind": "step", "gparents": [fork] if fork else list(s["parents"][:1])}
        nodes.append(node)
        by_id[s["id"]] = node
        tip[s["branch"]] = s["id"]
    for b in branches.values():
        b["state"] = ("trunk" if b["base"] is None else "merged" if b.get("merge")
                      else "abandoned" if by_id[b["major"]]["state"] == "discarded" else "open")
    out = [{k: b[k] for k in ("name", "base", "major", "state", "first", "last", "fork")} for b in branches.values()]
    return nodes, out


def settled(b, steps):
    mine = [s for s in steps if s["branch"] == b["name"]]
    return all(s["state"] != "open" for s in mine) and next(s for s in mine if s["id"] == b["major"])["state"] != "discarded"


def mermaid(nodes, branches):
    lines = ["```mermaid", "%%{init: {'gitGraph': {'mainBranchName': 'main', 'showCommitLabel': true}} }%%", "gitGraph TB:"]
    cur = "main"
    for n in nodes:
        if n["branch"] != cur:
            lines.append(f"  checkout {n['branch']}")
            cur = n["branch"]
        if n["kind"] == "merge":
            lines.append(f'  merge {n["from"]} id: "{n["id"]}"')
        else:
            kind = {"kept": "HIGHLIGHT", "discarded": "REVERSE"}.get(n["state"], "NORMAL")
            tag = " · ".join(t for t, on in (("MAJOR", n["scale"] == "major"), ("open", n["state"] == "open")) if on)
            label = f'{n["id"]} {n["variable"]}'.replace('"', "'")
            lines.append(f'  commit id: "{label}" type: {kind}' + (f' tag: "{tag}"' if tag else ""))
        for i, b in enumerate(b for b in branches if b["fork"] == n["id"]):
            if i:
                lines.append(f"  checkout {n['branch']}")
            lines.append(f"  branch {b['name']}")
            cur = b["name"]
    return "\n".join(lines + ["```"])


def current_table(steps):
    link = lambda s: f"[[#{s['id']} · {s['variable']} · {s['change']}\\|{s['id']}]]"
    rows = ["| Variable | Current design | Step | Under test |", "| --- | --- | --- | --- |"]
    steps = [s for s in steps if s["kind"] == "step"]
    for v in dict.fromkeys(s["variable"] for s in steps):
        mine = [s for s in steps if s["variable"] == v]
        kept = [s for s in mine if s["state"] == "kept"]
        kept = kept[-1] if kept else None
        opn = [s for s in mine if s["state"] == "open"]
        cur = kept["change"] if kept else "*(new, under test)*" if opn else "*(dropped)*"
        test = "; ".join(f"{link(o)} {o['change']}" for o in opn) or "—"
        rows.append(f"| {v} | {cur} | {link(kept) if kept else '—'} | {test} |")
    return "\n".join(rows)


def replace_block(text, name, content):
    pat = re.compile(rf"(<!-- BEGIN {name} \(generated\) -->\n)(?:.*?\n)?(<!-- END {name} -->)", re.S)
    if not pat.search(text):
        sys.exit(f"Missing the <!-- BEGIN {name} (generated) --> / <!-- END {name} --> markers in the note.")
    return pat.sub(lambda m: m.group(1) + content + "\n" + m.group(2), text)


def main(note_path):
    note = Path(note_path)
    text = note.read_text(encoding="utf-8")
    fm = frontmatter(text)
    entries = parse_steps(text)
    steps = [e for e in entries if e["kind"] == "step"]
    nodes, branches = build_graph(entries)

    text = replace_block(text, "TREE", mermaid(nodes, branches))
    text = replace_block(text, "CURRENT", current_table(steps))
    note.write_text(text, encoding="utf-8")

    # shortcut: no "Game Description" panel yet; add a `description` entry here if you start one.
    data = {k: fm.get(k, "") for k in ("title", "heading", "project", "intro", "major", "minor")}
    notes = collect_notes(note.parent.parent, note.parent, {s["id"] for s in steps})
    for n in nodes:
        if n["kind"] == "step":
            n["notes"] = [k for k, v in notes.items() if n["id"] in v["steps"]]
    data.update(nodes=nodes, branches=branches, notes=notes)
    html_path = note.parent / fm.get("html", "game-design-changelog.html")
    html = html_path.read_text(encoding="utf-8")
    if not DATA_RE.search(html):
        sys.exit(f"{html_path.name} has no <script id=\"data\"> block to fill.")
    blob = json.dumps(data, indent=1, ensure_ascii=False).replace("</", "<\\/")
    html_path.write_text(DATA_RE.sub(lambda m: m.group(1) + blob + m.group(3), html, count=1), encoding="utf-8")
    print(f"{len(steps)} steps, {len(branches)} branches, {len(notes)} notes → {note.name}, {html_path.name}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).with_name("Game Design Changelog.md"))
