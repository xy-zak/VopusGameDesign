#!/usr/bin/env python3
"""Rebuild the changelog page from the design notes. Guide.md (next to this file) says where each kind of note lives
and the format it takes; the page shows that guide in its Guide tab.

Reads the steps in "Game Design Changelog.md", the pillars, the owners in Settings.md, the notes in the folders of FOLDERS
and the guide, then
  - writes Overview.md (the tree and the current design, generated: never edit it), and
  - rewrites the data block inside the HTML page named by `html:` in the changelog's frontmatter.
It stops, saying why, on anything the page can't show right (an unknown step, status or parent); smaller problems
(a missing image, a [[link]] to no note, an image nothing shows) are printed as warnings.

It also holds the edits serve.py makes for the page's editor (edit_step, add_step, add_merge, edit_owners), so the note's
format lives in this one file: the parser and the writer side by side.

Usage:  python3 build.py ["Game Design Changelog.md"]
"""
import datetime, json, os, re, sys
from pathlib import Path

NOTE = Path(__file__).with_name("Game Design Changelog.md")
DEFAULT_HTML = "game-design-changelog.html"
DEFAULT_PILLARS = "../Foundational/Game Design Pillars.md"  # relative to the note
DEFAULT_OVERVIEW = "Overview.md"  # relative to the note: generated
DEFAULT_SETTINGS = "Settings.md"  # relative to the note: the page's settings (its owners), shown in its Settings tab
GUIDE = Path(__file__).with_name("Guide.md")
STATES = {"kept", "open", "superseded", "discarded"}
# the folders (from the repo root) whose notes the page shows, and what the page calls a note in each
FOLDERS = {"Foundational": "foundation", "Notes": "note"}
IMAGES = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}  # what a step's or a note's image may be
STEP_IMAGES = "images"  # the step images' folder, next to the changelog (assets/ is the page's own code)
WIKILINK_RE = re.compile(r"\[\[([^\]|#]*)[^\]]*\]\]")  # [[Note]], [[Note#Heading|text]]: the note's name
LINK_RE = re.compile(r"(\]\()(?!https?:|mailto:|#|/)([^)\s]+)")  # relative markdown link/image targets
DATA_RE = re.compile(r'(<script type="application/json" id="data">)(.*?)(</script>)', re.S)
FIELDS = ("Plan", "Act", "Observe", "Reflect")  # a step's "- **Plan:** …" lines, in order


def save(path, text):
    """Write UTF-8 with \n line ends on every OS, and only if it changed (editors and git watching it stay quiet)."""
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.write_bytes(text.encode("utf-8"))


def unquote(v):
    v = v.strip()
    return v[1:-1] if len(v) > 1 and v[0] == v[-1] and v[0] in "'\"" else v


def frontmatter(text):
    """The --- block at the top of a note: `key: value`, a list as `key: [a, b]`, or a list as indented `- a` lines
    under its key (how Obsidian's Properties panel writes one). Lists come back as lists, everything else as text."""
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    if not m:
        return {}
    out, last = {}, None
    for line in m.group(1).splitlines():
        item = re.match(r"\s*-\s+(.*)$", line)
        if item and last is not None:
            out[last] = (out[last] if isinstance(out[last], list) else []) + [unquote(item.group(1))]
            continue
        k, sep, v = line.partition(":")
        if sep and not line[:1].isspace():
            last, v = k.strip(), v.strip()
            out[last] = [unquote(x) for x in v[1:-1].split(",") if x.strip()] if v.startswith("[") and v.endswith("]") else unquote(v)
    return out


def listed(value):
    """A frontmatter list, in either form; '' or a missing key is []."""
    if isinstance(value, list):
        return [x.strip() for x in value if x.strip()]
    return [x.strip() for x in (value or "").strip("[]").split(",") if x.strip()]


def link_problems(text, folder, names):
    """Relative links and images in text that point at no file, and [[links]] to no note."""
    out = [f"links to {t}, which isn't there" for _, t in LINK_RE.findall(text)
           if not (folder / re.sub(r"[#?].*", "", t).replace("%20", " ")).exists()]
    return out + [f"links to [[{t}]], which is no note" for t in WIKILINK_RE.findall(text) if t.strip() and t.strip() not in names]


def md_files(root):
    """Every .md under root, by its path from root, leaving out hidden folders (.git, .claude) and installed packages."""
    return [p for p in sorted(root.rglob("*.md")) if not any(x.startswith(".") or x == "node_modules" for x in p.relative_to(root).parts)]


def targets(text, folder):
    """The files text's relative links and images point at."""
    return {(folder / re.sub(r"[#?].*", "", t).replace("%20", " ")).resolve() for _, t in LINK_RE.findall(text)}


def collect_notes(root, page_dir, step_ids, warnings, used):
    """The notes in FOLDERS, keyed by their path from root: each its title (its file name), type (its folder's), steps (its
    one frontmatter key) and body. Templates (files starting with _) are skipped; problems go in warnings, linked files in used."""
    notes, names = {}, {p.stem for p in md_files(root)}
    for p in md_files(root):
        rel = p.relative_to(root)
        kind = FOLDERS.get(rel.parts[0]) if len(rel.parts) > 1 else None
        if not kind or p.name.startswith("_"):
            continue
        text = p.read_text(encoding="utf-8")
        fm, body = split_note(text)
        steps = listed(fm.get("steps"))
        bad = [s for s in steps if s not in step_ids]
        if bad:
            sys.exit(f"{rel}: unknown step {', '.join(bad)} in steps:")
        warnings += [f"{rel.as_posix()}: {w}" for w in link_problems(text, p.parent, names)]
        used |= targets(text, p.parent)
        up = Path(os.path.relpath(p.parent, page_dir)).as_posix()
        body = LINK_RE.sub(lambda m: f"{m.group(1)}{up}/{m.group(2)}", body)  # the page opens images from its own folder
        notes[rel.as_posix()] = {"title": p.stem, "type": kind, "steps": steps, "body": body}
    return notes


def pillars_named(text, pillars):
    """The keys of the pillars text names by number: "Pillar 1 (order the chaos)", "**P3:** …"."""
    nums = {int(n) for n in re.findall(r"\b(?:P|Pillars? )(\d)\b", text)}
    return [p["key"] for p in pillars if p["num"] in nums]


def note_status(steps):
    """A note's status, from the steps it is on: in use (on a kept step), under test (on open ones), dropped, or an idea (on none)."""
    states = {s["state"] for s in steps}
    return "in use" if "kept" in states else "under test" if "open" in states else "dropped" if states else "idea"


def parse_meta(lines):
    """The '> key: value · key: value' line among a step's lines, as a dict ({} if there is none)."""
    line = next((l for l in lines if l.startswith(">")), None)
    if line is None:
        return None
    return {k.strip(): v.strip() for k, v in (p.split(":", 1) for p in line[1:].split(" · ") if ":" in p)}


def only_steps(entries):
    return [e for e in entries if e["kind"] == "step"]


def parse_pillars(path):
    """The pillars from a note's '## 1. Name' headings, most important first: each its key (the `Key: chaos` line
    under its heading, which notes' `pillars:` use), name and the text under it; [] if the file is missing."""
    if not path.exists():
        return []
    parts = re.split(r"^## (\d+)\.\s+(.+)$", path.read_text(encoding="utf-8"), flags=re.M)[1:]  # number, name, text, …
    out = []
    for num, name, text in zip(parts[::3], parts[1::3], parts[2::3]):
        text = re.split(r"^#{1,2} ", text, flags=re.M)[0].strip()
        key = re.match(r"Key:\s*`?([a-z0-9]+(?:-[a-z0-9]+)*)`?\s*(?:\n|$)", text)
        if not key:
            sys.exit(f"{path.name}: pillar {num} ({name.strip()}) needs a `Key: short-name` line right under its heading")
        if any(p["key"] == key.group(1) for p in out):
            sys.exit(f"{path.name}: two pillars have the key {key.group(1)}")
        out.append({"key": key.group(1), "num": int(num), "name": name.strip(), "body": text[key.end():].strip()})
    return out


def parse_steps(text):
    body = text.split("\n## Steps", 1)[-1]
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)  # the copy-me template lives in a comment
    steps = []
    for chunk in re.split(r"\n(?=### )", body)[1:]:
        head, *rest = chunk.strip().splitlines()
        parts = [p.strip() for p in head[4:].split(" · ", 2)]
        if parts[0].lower() == "merge":  # ### Merge · <branch> · <what it brings>, then > date: … (· into: <branch>)
            meta = parse_meta(rest) or {}
            if len(parts) < 2 or not parts[1]:
                sys.exit(f"Merge heading needs 'Merge · branch · what it brings': {head!r}")
            steps.append({"kind": "merge", "from": parts[1], "change": parts[2] if len(parts) > 2 else "", "date": meta.get("date", ""),
                          "into": meta.get("into") or None})
            continue
        if len(parts) != 3:
            sys.exit(f"Step heading needs 'ID · Variable · Change': {head!r}")
        meta = parse_meta(rest)
        if meta is None:
            sys.exit(f"{parts[0]}: missing the '> branch: … · status: …' line")
        status = meta.get("status", "").split()
        field = lambda name: next((l.split(":**", 1)[1].strip() for l in rest
                                   if l.startswith(f"- **{name}:**")), "")
        step = {
            "kind": "step", "id": parts[0], "variable": parts[1], "change": parts[2],
            "branch": meta.get("branch", ""), "scale": meta.get("scale", ""),
            "parents": [p.strip() for p in meta.get("parents", "—").split(",") if p.strip() not in ("", "—", "-")],
            "date": meta.get("date", ""), "evidence": meta.get("evidence", ""), "owners": owner_list(meta.get("owner", "")),
            "state": status[0] if status else "",
            "by": status[2] if len(status) == 3 and status[1] == "by" else None,
            **{f.lower(): field(f) for f in FIELDS},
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


def merge_node(b, tip, date, trigger=None, change="", into=None):
    """Merge branch b into the branch it forked from, or into another open branch (into), which carries on from the merge."""
    into = into or b["base"]
    m = {"kind": "merge", "id": f"merge-{b['name']}", "branch": into, "gparents": [tip[into], b["last"]],
         "from": b["name"], "into": into, "first": b["first"], "last": b["last"], "trigger": trigger,
         "change": change, "date": date}
    tip[into] = b["merge"] = m["id"]
    return m


def build_graph(entries):
    """Lay the steps out as branches and merges, following the rules in the note."""
    steps = only_steps(entries)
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
            into = s.get("into")
            if into is not None:
                t = branches.get(into) or sys.exit(f"Merge · {s['from']}: into {into}: no such branch above it")
                if into == b["name"] or t.get("merge") or t["base"] is not None and by_id[t["major"]]["state"] == "discarded":
                    sys.exit(f"Merge · {s['from']}: into {into}: it must be another branch that is still going")
            nodes.append(merge_node(b, tip, s["date"], change=s["change"], into=into))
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


def current_table(steps, note_name):
    link = lambda s: f"[[{note_name}#{s['id']} · {s['variable']} · {s['change']}\\|{s['id']}]]"
    rows = ["| Variable | Current design | Step | Under test |", "| --- | --- | --- | --- |"]
    steps = only_steps(steps)
    for v in dict.fromkeys(s["variable"] for s in steps):
        mine = [s for s in steps if s["variable"] == v]
        kept = [s for s in mine if s["state"] == "kept"]
        kept = kept[-1] if kept else None
        opn = [s for s in mine if s["state"] == "open"]
        cur = kept["change"] if kept else "*(new, under test)*" if opn else "*(dropped)*"
        test = "; ".join(f"{link(o)} {o['change']}" for o in opn) or "—"
        rows.append(f"| {v} | {cur} | {link(kept) if kept else '—'} | {test} |")
    return "\n".join(rows)


def overview(note, nodes, branches, steps):
    """Overview.md: the tree and the current design, for reading in the repo (the page draws its own)."""
    return "\n".join([
        "---", "title: Design overview", "generated: by build.py from the changelog; edit the steps there, not this file", "---", "",
        "# Design overview", "",
        f"Written by `build.py` from [[{note.stem}]] on every build, so any edit here is lost. Where everything lives: [Guide](Guide.md).", "",
        "## Tree", "", mermaid(nodes, branches), "", "## Current design", "", current_table(steps, note.stem), ""])


# ── editing the note: what serve.py does for the page's editor. Markdown in, markdown out, in exactly the format
#    parse_steps reads. Bad input raises ValueError with a message for the page. ──

EDITABLE = {"variable", "change", "status", "evidence", "owner", *(f.lower() for f in FIELDS)}
BRANCH_RE = re.compile(r"^> branch: ([^·\n]+?) ·", re.M)  # a step's meta line, capturing its branch


def one_line(s):
    """The parser reads one line per field."""
    return re.sub(r"\s*\n\s*", " ", str(s or "")).strip()


def live(md, pattern):
    """Matches of pattern that aren't inside a <!-- comment --> (the copy-me template is one)."""
    spans = [m.span() for m in re.finditer(r"<!--.*?-->", md, re.S)]
    return [m for m in re.finditer(pattern, md, re.M) if not any(a <= m.start() < b for a, b in spans)]


def step_span(md, sid):
    """Where step sid's block starts and ends."""
    hit = next(iter(live(md, rf"^### {re.escape(sid)} · .*$")), None)
    if not hit:
        raise ValueError(f"{sid} is not in the note.")
    end = md.find("\n### ", hit.start() + 1)
    return hit.start(), len(md) if end < 0 else end


def step_ids(md):
    return [m.group(1) for m in live(md, r"^### (AR-\d+) · ")]


def next_id(md):
    return f"AR-{max((int(i[3:]) for i in step_ids(md)), default=-1) + 1:02d}"


def meta_line(meta):
    return "> " + " · ".join(f"{k}: {v}" for k, v in meta.items())


def owner_list(v):
    """A step's owners from its 'owner: A, B' (or a list of names): each name once, in order."""
    names = v if isinstance(v, list) else str(v or "").split(",")
    out = []
    for n in (one_line(x) for x in names):
        if n and n not in out:
            out.append(n)
    return out


def check(f):
    if "variable" in f:
        if not one_line(f["variable"]):
            raise ValueError("Name the variable.")
        if "·" in str(f["variable"]):
            raise ValueError("The variable can't contain ·.")
    if "change" in f and not one_line(f["change"]):
        raise ValueError("Say what changes.")
    if "·" in ",".join(owner_list(f.get("owner", ""))):
        raise ValueError("An owner's name can't contain ·.")
    if len(owner_list(f.get("owner", ""))) > 1:
        raise ValueError("A step has one owner.")


def edit_step(md, sid, f):
    """Change some of a step's fields (any of EDITABLE); everything else stays as it is."""
    if not isinstance(f, dict) or not f.keys() <= EDITABLE or not all(isinstance(v, str) for v in f.values()):
        raise ValueError(f"A step's editable fields are {', '.join(sorted(EDITABLE))}.")
    check(f)
    a, b = step_span(md, sid)
    lines = md[a:b].split("\n")
    head = lines[0][4:].split(" · ")
    lines[0] = f"### {sid} · {one_line(f['variable']) if 'variable' in f else head[1]} · {one_line(f['change']) if 'change' in f else ' · '.join(head[2:])}"
    mi = next((i for i, l in enumerate(lines) if l.startswith(">")), None)
    if mi is None:
        raise ValueError(f"{sid} has no meta line.")
    meta = parse_meta(lines)
    meta.update({k: one_line(f[k]) for k in ("evidence", "status") if k in f})
    if "owner" in f:  # the last key on the line, and left off it when the step has none (a minor step then takes its major step's)
        meta.pop("owner", None)
        if owner_list(f["owner"]):
            meta["owner"] = ", ".join(owner_list(f["owner"]))
    lines[mi] = meta_line(meta)
    for name in FIELDS:
        if name.lower() in f:
            i = next((i for i, l in enumerate(lines) if l.startswith(f"- **{name}:**")), None)
            if i is None:
                raise ValueError(f"{sid} has no {name} line; edit it in the note.")
            lines[i] = f"- **{name}:** {one_line(f[name.lower()])}"
    return md[:a] + "\n".join(lines) + md[b:]


def append(md, block):
    return md.rstrip() + "\n\n" + block + "\n"


def add_step(md, s):
    """A new step after s["parent"]: a minor one stays on the parent's branch, a major one opens s["branch"].
    s also has variable, change, evidence, status, plan, act, observe, reflect and maybe date and owner. Returns (md, id, branch)."""
    check({"variable": s.get("variable", ""), "change": s.get("change", ""), "owner": s.get("owner", "")})
    parent = one_line(s.get("parent"))
    if parent not in step_ids(md):
        raise ValueError(f"Parent {parent} is not in the note.")
    if s.get("scale") == "minor":
        m = BRANCH_RE.search(md, step_span(md, parent)[0])
        if not m:
            raise ValueError(f"{parent} has no branch.")
        branch = m.group(1).strip()
    elif s.get("scale") == "major":
        branch = one_line(s.get("branch"))
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", branch):
            raise ValueError("Name the new branch in lowercase words joined by hyphens, e.g. rope-verbs.")
        if branch in {m.group(1).strip() for m in live(md, BRANCH_RE.pattern)}:
            raise ValueError(f"Branch {branch} already exists; a major step opens a new one.")
    else:
        raise ValueError("Scale must be major or minor.")
    sid = next_id(md)
    meta = {"branch": branch, "scale": s["scale"], "parents": parent, "date": one_line(s.get("date")) or datetime.date.today().isoformat(),
            "evidence": one_line(s.get("evidence")), "status": one_line(s.get("status"))}
    if owner_list(s.get("owner")):  # without one, a minor step takes its major step's owner
        meta["owner"] = ", ".join(owner_list(s.get("owner")))
    block = "\n".join([f"### {sid} · {one_line(s.get('variable'))} · {one_line(s.get('change'))}", meta_line(meta), ""]
                      + [f"- **{name}:** {one_line(s.get(name.lower()))}" for name in FIELDS])
    return append(md, block), sid, branch


def add_merge(md, branch, what="", date=None):
    """Merge branch back into the branch it came from (build_graph checks it is settled)."""
    branch, what = one_line(branch), one_line(what)
    if live(md, rf"^### Merge · {re.escape(branch)}( · .*)?$"):
        raise ValueError(f"{branch} is already merged.")
    return append(md, f"### Merge · {branch}" + (f" · {what}" if what else "") + f"\n> date: {date or datetime.date.today().isoformat()}")


def delete_step(md, sid):
    """Take a step out of the note, unless another step builds on it or names it as what replaced it."""
    steps = only_steps(parse_steps(md))
    if sid not in {s["id"] for s in steps}:
        raise ValueError(f"{sid} is not in the note.")
    after = [s["id"] for s in steps if sid in s["parents"]]
    if after:
        raise ValueError(f"{', '.join(after)} {'builds' if len(after) == 1 else 'build'} on {sid}. Delete {'it' if len(after) == 1 else 'them'} first.")
    replaced = [s["id"] for s in steps if s["by"] == sid]
    if replaced:
        raise ValueError(f"{', '.join(replaced)} {'says it was' if len(replaced) == 1 else 'say they were'} superseded by {sid}. Change that status first.")
    a, b = step_span(md, sid)
    return md[:a].rstrip("\n") + ("\n" + md[b:] if b < len(md) else "\n")


def step_image(md, sid, src, caption):
    """Step sid with image src (from the note's folder, e.g. images/main-hall.jpg) put on it, its caption changed, or,
    with caption None, taken off it. A new one goes on a line of its own after the step's last line."""
    src = one_line(src)
    if not re.fullmatch(r"[^\s()\[\]]+", src) or Path(src).suffix.lower() not in IMAGES:
        raise ValueError(f"{src} is not an image the page can show.")
    a, b = step_span(md, sid)
    block = md[a:b]
    hit = re.search(rf"^!\[.*?\]\({re.escape(src)}\)[ \t]*\n?", block, re.M)
    if caption is None:
        if not hit:
            raise ValueError(f"{src} is not on {sid}.")
        block = block[:hit.start()] + block[hit.end():]
    else:
        caption = re.sub(r"[\[\]]", "", one_line(caption))  # a ] would end the caption early
        line = f"![{caption}]({src})"
        if hit:
            block = block[:hit.start()] + line + "\n" + block[hit.end():]
        else:
            body = block.rstrip("\n")
            block = body + "\n" + line + block[len(body):] if b < len(md) else body + "\n" + line + "\n"
    return md[:a] + block + md[b:]


def note_steps(text, steps):
    """text with its frontmatter's steps: set to steps, written [a, b] in place of the old line or lines (either list form);
    added if the note has none, and a frontmatter block made if it has none."""
    line = f"steps: [{', '.join(steps)}]\n"
    m = re.match(r"---\n(.*?\n)?---\n", text, re.S)
    if not m:
        return "---\n" + line + "---\n\n" + text
    head, n = re.subn(r"^steps:.*\n(?:[ \t]+-.*\n)*", line, m.group(1) or "", count=1, flags=re.M)
    return "---\n" + (head if n else (m.group(1) or "") + line) + "---\n" + text[m.end():]


OWNERS_RE = re.compile(r"^## Owners[ \t]*\n(.*?)(?=^#{1,2} |\Z)", re.M | re.S)  # the section, up to the next heading
TABLE_RE = re.compile(r"^\|.*(?:\n\|.*)*", re.M)  # a markdown table: its lines, each starting with |
SETTINGS_HEAD = ("---\ntitle: Settings\n---\n\n# Settings\n\nThe changelog page's settings, shown in its Settings tab. "
                 "Change them there while the editor runs, or here, then run `python3 build.py`.\n\n")
OWNERS_HEAD = ("## Owners\n\nWho can own a step, each with their colour. A step names its one owner at the end of its meta line, e.g. `· owner: Zak`; a minor step without one takes its major step's. A step's point is drawn in its owner's colour and a branch's line in its major step's owner's; purple is for nobody's. "
               "Renaming an owner in the Settings tab renames them on their steps too; by hand, change both.\n\n")


# the owners' colours, in the order they're handed out (their values are in assets/changelog.css): each owner has one, a step's
# point is drawn in its owner's and a branch's line in its major step's owner's. Purple is no one's: a step or branch nobody owns, main included.
COLOURS = ("cyan", "pink", "orange", "green", "blue", "slate", "rust", "olive", "berry", "rose")


def settings_file(note_path, fm=None):
    """Where the page's settings live: Settings.md next to the changelog, unless its frontmatter names another file."""
    note_path = Path(note_path)
    fm = frontmatter(note_path.read_text(encoding="utf-8")) if fm is None else fm
    return note_path.parent / fm.get("settings", DEFAULT_SETTINGS)


def parse_owners(text):
    """The owners in the '## Owners' table of the settings: each its name, role and colour ("" if it has none), in the table's order."""
    sec = OWNERS_RE.search(text or "")
    table = TABLE_RE.search(sec.group(1)) if sec else None
    lines = table.group(0).splitlines() if table else []
    cells = lambda line: [c.strip() for c in line.strip().strip("|").split("|")]
    head = [c.lower() for c in cells(lines[0])] if lines else []
    col = next((i for i, c in enumerate(head) if c in ("colour", "color")), None)  # a table from before colours has none
    out = []
    for line in lines[2:]:  # after its header and its | --- | line
        c = cells(line)
        if c[0]:
            out.append({"name": c[0], "role": c[1] if len(c) > 1 else "", "colour": c[col].lower() if col is not None and col < len(c) else ""})
    return out


def free_colour(owners):
    """The colour a new owner gets: the first of COLOURS that no owner has, or once all are taken, the one fewest have."""
    taken = [o.get("colour") for o in owners]
    return min(COLOURS, key=lambda c: (taken.count(c), COLOURS.index(c)))


def with_colours(owners):
    """The owners, each without a colour of COLOURS (by hand, or from a table before colours) given a free one, in order."""
    out = []
    for o in owners:
        out.append({**o, "colour": o.get("colour") if o.get("colour") in COLOURS else free_colour(out + [x for x in owners if x.get("colour") in COLOURS])})
    return out


def set_owners(text, owners):
    """The settings' text with its Owners table rewritten from owners; the section, and the file's head, made if missing."""
    table = "\n".join(["| Name | Role | Colour |", "| --- | --- | --- |"] + [f"| {o['name']} | {o['role']} | {o.get('colour', '')} |" for o in owners])
    sec = OWNERS_RE.search(text or "")
    if not sec:
        return ((text.rstrip() + "\n\n") if (text or "").strip() else SETTINGS_HEAD) + OWNERS_HEAD + table + "\n"
    body = sec.group(1)
    t = TABLE_RE.search(body)
    body = body[:t.start()] + table + body[t.end():] if t else body.rstrip("\n") + "\n\n" + table + "\n" + ("\n" if sec.end(1) < len(text) else "")
    return text[:sec.start(1)] + body + text[sec.end(1):]


def check_colour(colour):
    colour = one_line(colour).lower()
    if colour not in COLOURS:
        raise ValueError(f"{colour or 'That'} isn't one of the owners' colours: {', '.join(COLOURS)}.")
    return colour


def check_owner(name, role):
    name, role = one_line(name), one_line(role)
    if not name:
        raise ValueError("Name the owner.")
    if "|" in name + role or "·" in name or "," in name:
        raise ValueError("An owner's name can't contain |, · or a comma, nor their role |.")
    return name, role


def edit_owners(settings, md, req):
    """The Settings tab's edits: {"op": "owner-add", "name", "role", "colour"?} (a free colour if none is given), {"op": "owner-edit",
    "name", "to", "role", "colour"?} (a new name is written onto their steps too) or {"op": "owner-delete", "name"} (not while a step
    names them). Every owner without a colour is given one on the way. Returns (the new settings, the new changelog, a label for the undo history)."""
    owners, op = with_colours(parse_owners(settings)), req.get("op")
    taken = lambda name, but=None: any(o["name"].lower() == name.lower() and o["name"] != but for o in owners)
    if op == "owner-add":
        name, role = check_owner(req.get("name"), req.get("role", ""))
        if taken(name):
            raise ValueError(f"{name} is already an owner.")
        colour = check_colour(req["colour"]) if req.get("colour") else free_colour(owners)
        return set_owners(settings, owners + [{"name": name, "role": role, "colour": colour}]), md, f"add owner {name}"
    old = one_line(req.get("name"))
    if old not in [o["name"] for o in owners]:
        raise ValueError(f"{old} is not in the owners.")
    theirs = [s for s in only_steps(parse_steps(md)) if old in s["owners"]]
    if op == "owner-delete":
        if theirs:
            raise ValueError(f"{old} owns {', '.join(s['id'] for s in theirs)}. Take them off {'it' if len(theirs) == 1 else 'those steps'} first.")
        return set_owners(settings, [o for o in owners if o["name"] != old]), md, f"remove owner {old}"
    if op == "owner-edit":
        was = next(o for o in owners if o["name"] == old)
        name, role = check_owner(req.get("to", old), req.get("role", was["role"]))
        colour = check_colour(req.get("colour", was["colour"]))
        if taken(name, but=old):
            raise ValueError(f"{name} is already an owner.")
        for st in theirs if name != old else []:
            md = edit_step(md, st["id"], {"owner": ", ".join(name if x == old else x for x in st["owners"])})
        label = f"rename owner {old} to {name}" if name != old else f"owner {old} colour" if colour != was["colour"] else f"owner {old} role"
        return set_owners(settings, [{"name": name, "role": role, "colour": colour} if o["name"] == old else o for o in owners]), md, label
    raise ValueError("Unknown edit.")


def split_note(text):
    """A note as (its frontmatter, as frontmatter() reads it, and the text after it)."""
    m = re.match(r"---\n(.*?\n)?---\n", text, re.S)
    return frontmatter(text), text[m.end():] if m else text


def meta_value(v):
    """A frontmatter value as written: a list as [a, b], text quoted when YAML would read it as something else."""
    if isinstance(v, list):
        return "[" + ", ".join(v) + "]"
    if re.match(r"[\[\]{}\"'#&*!|>%@`]", v) or ": " in v or " #" in v:
        return f"'{v}'" if '"' in v else f'"{v}"'
    return v


def set_meta(text, meta, body):
    """The note with body after its frontmatter, and each key of meta set (a str, or a list of str): its line rewritten in
    place (either list form), or added at the end. An empty value empties a line that is there and adds none. Other keys stay."""
    m = re.match(r"---\n(.*?\n)?---\n", text, re.S)
    head = (m.group(1) or "") if m else ""
    for k, v in meta.items():
        if not re.fullmatch(r"[A-Za-z_][\w-]*", str(k)) or not (isinstance(v, str) or isinstance(v, list) and all(isinstance(x, str) for x in v)):
            raise ValueError(f"The note's {k} was malformed.")
        v = [x.strip() for x in v if x.strip()] if isinstance(v, list) else one_line(v)
        new = f"{k}: {meta_value(v)}".rstrip() + "\n"
        head, n = re.subn(rf"^{k}:.*\n(?:[ \t]+-.*\n)*", lambda _: new, head, count=1, flags=re.M)
        if not n and v:
            head += new
    return "---\n" + head + "---\n" + body.replace("\r\n", "\n")


def assign_note(text, sid, on):
    """A note's text with step sid added to (on) or taken off its steps:, kept in step order."""
    steps = listed(frontmatter(text).get("steps"))
    if on == (sid in steps):
        raise ValueError(f"The note is {'already' if on else 'not'} on {sid}.")
    steps = steps + [sid] if on else [s for s in steps if s != sid]
    return note_steps(text, sorted(steps, key=lambda s: int(re.sub(r"\D", "", s) or 0)))


def main(note_path):
    note = Path(note_path)
    root = note.parent.parent
    text = note.read_text(encoding="utf-8")
    fm = frontmatter(text)
    entries = parse_steps(text)
    steps = only_steps(entries)
    nodes, branches = build_graph(entries)
    warnings = []
    rel = lambda p: Path(os.path.relpath(p.resolve(), root.resolve())).as_posix()
    names = {p.stem for p in md_files(root)}

    pillars_path = note.parent / fm.get("pillars_file", DEFAULT_PILLARS)
    pillars = parse_pillars(pillars_path)
    if pillars:
        if [p["num"] for p in pillars] != list(range(1, len(pillars) + 1)):
            warnings.append(f"{rel(pillars_path)}: the pillars aren't numbered 1, 2, 3… in order")
    else:
        warnings.append(f"{rel(pillars_path)}: no pillars found (## 1. Name headings)")
    settings_path = settings_file(note, fm)
    owners = parse_owners(settings_path.read_text(encoding="utf-8")) if settings_path.exists() else []
    who = {o["name"] for o in owners}
    if len(who) < len(owners):
        warnings.append(f"{rel(settings_path)}: two owners have the same name")
    warnings += [f"{rel(settings_path)}: {o['name']} " + (f"has the colour {o['colour']}, which isn't one of: {', '.join(COLOURS)}" if o["colour"] else "has no colour")
                 + f"; the page gives them {c['colour']} for now" for o, c in zip(owners, with_colours(owners)) if o["colour"] != c["colour"]]
    owners = with_colours(owners)
    for c in COLOURS:
        same = [o["name"] for o in owners if o["colour"] == c]
        if len(same) > 1:
            warnings.append(f"{rel(settings_path)}: {', '.join(same)} have the same colour, {c}")
    warnings += [f"{rel(note)}: {s['id']} is owned by {o}, who isn't in the owners in {rel(settings_path)}"
                 for s in steps for o in s["owners"] if o not in who]
    lead = {b["name"]: b["major"] for b in branches}  # a branch's major step: its owner is the branch's, and its minor steps' unless they name their own
    warnings += [f"{rel(note)}: {s['id']} has more than one owner, but a step has one; the page shows only {s['owners'][0]}"
                 for s in steps if len(s["owners"]) > 1]
    used = set()
    notes = collect_notes(root, note.parent, {s["id"] for s in steps}, warnings, used)
    shown = "".join(f"![]({i['src']})" for s in steps for i in s["images"])
    warnings[:0] = [f"{rel(note)}: {s['id']} {w}" for s in steps for w in link_problems("".join(f"![]({i['src']})" for i in s["images"]), note.parent, names)]
    used |= targets(shown, note.parent)
    stored = [note.parent / STEP_IMAGES] + [root / f / "assets" for f in FOLDERS]
    warnings += [f"{rel(p)}: no step or note shows it (delete it, or put it back on one)" for d in stored for p in sorted(d.rglob("*"))
                 if p.suffix.lower() in IMAGES and p.resolve() not in used]
    by_id = {n["id"]: n for n in nodes if n["kind"] == "step"}  # the page's copies of the steps
    for s in by_id.values():
        s["pillars"] = pillars_named(s["plan"], pillars)
        s["lead"] = lead[s["branch"]]
    for s in by_id.values():  # own: the owner the step names; owner: its own, else its major step's ("" for nobody)
        s["own"] = s["owners"][0] if s["owners"] else ""
    for s in by_id.values():
        s["owner"] = s["own"] or (by_id[s["lead"]]["own"] if s["lead"] in by_id else "")
        del s["owners"]
    for o in notes.values():  # a note's pillars and status follow from its text and its steps
        on = [by_id[x] for x in o["steps"]]
        mine = set(pillars_named(o["body"], pillars)).union(*(s["pillars"] for s in on))
        o["pillars"] = [p["key"] for p in pillars if p["key"] in mine]
        o["status"] = note_status(on)
    for n in nodes:
        if n["kind"] == "step":
            n["notes"] = [k for k, v in notes.items() if n["id"] in v["steps"]]

    over = note.parent / fm.get("overview", DEFAULT_OVERVIEW)
    save(over, overview(note, nodes, branches, steps))
    guide = GUIDE.read_text(encoding="utf-8") if GUIDE.exists() else ""
    if not guide:
        warnings.append(f"{GUIDE.name} is missing, so the Guide tab is empty")
    for w in warnings:
        print("warning:", w, file=sys.stderr)

    # shortcut: no "Game Description" panel yet; add a `description` entry here if you start one.
    data = {k: fm.get(k, "") for k in ("title", "heading", "project", "intro", "major", "minor")}
    files = {"changelog": rel(note), "pillars": rel(pillars_path), "guide": rel(GUIDE), "settings": rel(settings_path), "page": rel(note.parent), "notes": "Notes"}  # from the repo root, for the editor's Open buttons
    images = sorted(f"{STEP_IMAGES}/{p.name}" for p in (note.parent / STEP_IMAGES).glob("*") if p.suffix.lower() in IMAGES)  # for the editor's + Assign image
    data.update(files=files, images=images, owners=owners, colours=list(COLOURS), nodes=nodes, branches=branches, notes=notes, pillars=pillars, guide=re.sub(r"\A---\n.*?\n---\n", "", guide, count=1, flags=re.S))
    html_path = note.parent / fm.get("html", DEFAULT_HTML)
    html = html_path.read_text(encoding="utf-8")
    if not DATA_RE.search(html):
        sys.exit(f"{html_path.name} has no <script id=\"data\"> block to fill.")
    blob = json.dumps(data, indent=1, ensure_ascii=False).replace("</", "<\\/")
    save(html_path, DATA_RE.sub(lambda m: m.group(1) + blob + m.group(3), html, count=1))
    print(f"{len(steps)} steps, {len(branches)} branches, {len(notes)} notes, {len(warnings)} warnings → {over.name}, {html_path.name}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else NOTE)
