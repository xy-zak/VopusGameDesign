#!/usr/bin/env python3
"""Open the changelog page with its editor on.

    python3 serve.py [port] [--host NAME]...   (or double-click one of the "Edit Changelog" launchers in the repo folder)

Serves the repo at http://127.0.0.1:<port>/ (this machine only) and opens the page. --host also lets the page edit when it is
opened under NAME, e.g. through `tailscale serve` from another of your own devices (--host zak-pi.tail7fcff9.ts.net); there
the Open file buttons are hidden, since they would open on this machine. Loading the page rebuilds it first,
so edits made straight in the markdown (by hand or by an AI) always show. The page's editor:
  GET  /api/status       is serve.py there, and does the note build? ({"error": reason or null, "remote": opened under a --host})
  POST /api/edit         one edit (edit, add, merge or delete), e.g. {"op": "edit", "id": "AR-05", "fields": {"plan": "…"}};
                         see apply(). Or a note assigned to a step or taken off it: {"op": "assign" or "unassign",
                         "note": "Notes/x.md", "step": "AR-05"}, which writes that note's steps: line (see assign()).
                         A note: {"op": "note", "note": "Notes/x.md", "meta": {"steps": […]}, "body": "…", "session": "…"}
                         (the page saves as you type: saves with the same session undo as one); a blank note:
                         {"op": "new-note", "title": "…", "step": "AR-05" or ""}; a note renamed: {"op": "rename", "note",
                         "title"}, which also rewrites the [[links]] to it (see notes()). An image put into a note:
                         {"op": "note-image", "note", "file": {"name", "data": base64}}, copied into the note's assets/
                         folder; answers {"src"}, for the note's text. A step's image:
                         {"op": "image-assign", "step", "src": "images/x.png", "caption"}, "image-unassign" (step, src),
                         "image-caption" (step, src, caption), or "image-add" (step, caption, "file": {"name", "data": base64}),
                         which first copies the file into the changelog's images/ folder (see upload()).
                         An owner, in the Settings tab: {"op": "owner-add", "name", "role"}, {"op": "owner-edit", "name",
                         "to", "role"} or {"op": "owner-delete", "name"}, which write Settings.md, and the steps they own
                         when renamed (see owners()).
                         It is made to the files as they are on disk, which are written, rebuilt and, if build.py rejects
                         it, put back. Answers {"go": the point to show, "label": what changed}, and for a note saved
                         {"note": it as the page shows it}.
  GET  /api/note?path=   a note as it is on disk, for the page's note editor: {"meta": its frontmatter, "body": the rest}.
  POST /api/open         {"path": "Notes/x.md" or "Notes/"}: opens a file or folder of the repo in this computer's own app;
                         with "reveal": true, the file manager opens at its folder with the file picked out (Show in folder).
  POST /api/undo, /redo  step back and forth through the edits made while serve.py runs.
If serve.py is already running, starting it again just opens the page. Nothing here touches git.
"""
import base64, hashlib, json, os, re, subprocess, sys, threading, urllib.parse, urllib.request, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import build

HERE = Path(__file__).resolve().parent
MAX_BYTES = 32 * 1024 * 1024  # an image upload, as base64
LOCK = threading.Lock()  # one write + build at a time
HISTORY = {"undo": [], "redo": []}  # {"files": {file: (text before, digest after)}, "label", "go", "session"}, newest last; lives as long as serve.py runs
OPENS = {".md", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}  # what /api/open opens besides folders: never a script or launcher


def digest(text):
    """None for a file that isn't there (a note made, then undone)."""
    return None if text is None else hashlib.sha256(text.encode("utf-8")).hexdigest()


def rebuild(note):
    """Run build.py in its own process (as on the command line); None if it built, else the reason it gave."""
    built = subprocess.run([sys.executable, str(HERE / "build.py"), str(note)], capture_output=True, encoding="utf-8",
                           cwd=note.parent, env={**os.environ, "PYTHONUTF8": "1"})  # UTF-8 output on Windows too
    return None if built.returncode == 0 else (built.stderr.strip().splitlines() or ["build.py failed."])[-1]


def apply(md, req):
    """The page's edits, as build.py's note edits. Returns (new note, point to show, label for the undo history)."""
    op = req.get("op")
    if op == "edit":  # {"id", "fields": {field: value}}
        sid, f = req["id"], req["fields"]
        label = f"{sid} " + ", ".join(f"{k} → {v}" if k in ("status", "evidence") else k for k, v in f.items())
        return build.edit_step(md, sid, f), sid, label
    if op == "add":  # {"step": {parent, scale, branch, variable, …}, "supersedes": an id or ""}
        new, sid, branch = build.add_step(md, req["step"])
        if req.get("supersedes"):
            new = build.edit_step(new, req["supersedes"], {"status": f"superseded by {sid}"})
        return new, sid, f"add {sid}" + (f" (opens {branch})" if req["step"]["scale"] == "major" else "")
    if op == "merge":  # {"branch", "what"}: merging confirms the branch, so its open steps are marked kept
        branch = req["branch"]
        for s in build.only_steps(build.parse_steps(md)):
            if s["branch"] == branch and s["state"] == "open":
                md = build.edit_step(md, s["id"], {"status": "kept"})
        return build.add_merge(md, branch, req.get("what", "")), f"merge-{branch}", f"merge {branch}"
    if op in ("image-assign", "image-unassign", "image-caption"):  # {"step", "src", "caption"}
        sid, src = req["step"], req["src"]
        if op != "image-unassign" and not isinstance(req.get("caption", ""), str):
            raise ValueError("The caption was malformed.")
        verb = {"image-assign": "add image {} to", "image-unassign": "take image {} off", "image-caption": "caption image {} on"}[op]
        return build.step_image(md, sid, src, None if op == "image-unassign" else req.get("caption", "")), sid, f"{verb.format(src[7:])} {sid}"
    if op == "delete":  # {"id"}: afterwards the page shows the step it came after
        sid = req["id"]
        parent = next((s["parents"][:1] for s in build.only_steps(build.parse_steps(md)) if s["id"] == sid), [])
        return build.delete_step(md, sid), (parent or [""])[0], f"delete {sid}"
    raise ValueError("Unknown edit.")


def upload(folder, f, name):
    """f, {"name": "hall.JPG", "data": base64}: the image written to folder as <name, as a slug>.<ext>, never over another
    file (main-hall.jpg, main-hall-2.jpg…). Named by what it shows, not by a step, so it stays right when it moves. Returns its path."""
    ext = Path(str(f["name"])).suffix.lower()
    if ext not in build.IMAGES:
        raise ValueError(f"An image is {', '.join(sorted(build.IMAGES))}, not {ext or 'a file without one'}.")
    try:
        data = base64.b64decode(f["data"], validate=True)
    except (ValueError, TypeError):
        raise ValueError("The image didn't arrive whole.")
    if not data:
        raise ValueError("The image is empty.")
    stem = re.sub(r"[^a-z0-9]+", "-", str(name).lower()).strip("-")[:40].strip("-") or "image"
    path, n = folder / f"{stem}{ext}", 1
    while path.exists():
        n += 1
        path = folder / f"{stem}-{n}{ext}"
    folder.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return path


def note_file(root, rel):
    """The note a page asks to change, only if it is one the page shows: a .md under one of build.FOLDERS, not a template."""
    p = (root / str(rel)).resolve()
    try:
        parts = p.relative_to(root.resolve()).parts
    except ValueError:
        parts = ()
    if len(parts) < 2 or parts[0] not in build.FOLDERS or p.suffix != ".md" or p.name.startswith("_") or not p.is_file():
        raise ValueError(f"{rel} is not a note the page shows.")
    return p


def note_path(folder, title):
    """Where a note titled title lives: its title is its file name, so only what a file name can hold."""
    name = re.sub(r'[\\/:*?"<>|#^\[\]]', "", str(title)).strip().strip(".")
    if not name or len(name) > 120:
        raise ValueError("Give the note a title (up to 120 characters).")
    path = folder / f"{name}.md"
    if path.exists():  # also refuses a change of case only, which a Mac or Windows disk would read as this same file
        raise ValueError(f"{folder.name}/{name}.md is already there: pick another title.")
    return path


def rename(root, path, title):
    """The changes that rename note path to title: the file moved, and every [[link]] to it (and its path, as the changelog
    names it in `code`) rewritten in every note. Returns ({file: new text, or None to remove it}, the new file)."""
    new = note_path(path.parent, title)
    old_rel, new_rel = (x.relative_to(root).as_posix() for x in (path, new))
    wiki = re.compile(r"\[\[" + re.escape(path.stem) + r"(?=[\]|#])")
    out = {}
    for p in build.md_files(root):
        t = p.read_text(encoding="utf-8")
        n = wiki.sub(lambda _: "[[" + new.stem, t).replace(old_rel, new_rel)
        if p == path:
            out[path], out[new] = None, n
        elif n != t:
            out[p] = n
    return out, new


def notes(note, req):
    """{"op": "assign" or "unassign", "note", "step"}, {"op": "note", "note", "meta", "body"}, {"op": "new-note", "title", "step"}
    or {"op": "rename", "note", "title"}: returns ({file: its new text, or None to remove it}, the note's file after, point to show, label)."""
    root, sid = note.parent.parent, req.get("step") or ""
    if sid and sid not in build.step_ids(note.read_text(encoding="utf-8")):
        raise ValueError(f"{sid} is not in the changelog.")
    if req["op"] == "new-note":
        (root / "Notes").mkdir(exist_ok=True)
        path = note_path(root / "Notes", req["title"])
        return {path: f"---\nsteps: [{sid}]\n---\n\n"}, path, sid or "notes", f"new note {path.stem}"
    path = note_file(root, req["note"])
    if req["op"] == "rename":
        changes, new = rename(root, path, req["title"])
        return changes, new, "notes", f"rename {path.stem} to {new.stem}"
    if req["op"] == "note":
        if not isinstance(req["body"], str) or not isinstance(req["meta"], dict):
            raise ValueError("The note was malformed.")
        return {path: build.set_meta(path.read_text(encoding="utf-8"), req["meta"], req["body"])}, path, "notes", f"edit {path.stem}"
    path, text, go, label = assign(path, req)
    return {path: text}, path, go, label


def owners(note, req):
    """The Settings tab's owner edits (build.edit_owners): returns ({file: its new text}, the changelog, point to show, label)."""
    path, md = build.settings_file(note), note.read_text(encoding="utf-8")
    settings, new, label = build.edit_owners(path.read_text(encoding="utf-8") if path.exists() else "", md, req)
    return {path: settings, **({note: new} if new != md else {})}, note, "settings-panel", label


def repo_path(root, rel):
    """A file or folder the page names, for /api/open: in the repo but not a hidden folder (.git), and no program."""
    p = (root / str(rel)).resolve()
    try:
        parts = p.relative_to(root.resolve()).parts
    except ValueError:
        parts = (".",)
    if any(x.startswith(".") for x in parts) or not p.exists() or not (p.is_dir() or p.suffix.lower() in OPENS):
        raise ValueError(f"{rel} is not a file or folder the page can open.")
    return p


def reveal_here(p):
    """Show p in this computer's file manager: its folder, with p picked out where the file manager can do that."""
    if os.name == "nt":
        return subprocess.Popen(["explorer", f"/select,{p}"])
    if sys.platform == "darwin":
        return subprocess.Popen(["open", "-R", str(p)])
    try:  # the freedesktop file-manager call (Nautilus, Dolphin, Nemo, Thunar…), which picks the file out
        shown = subprocess.run(["gdbus", "call", "--session", "--dest", "org.freedesktop.FileManager1",
                                "--object-path", "/org/freedesktop/FileManager1",
                                "--method", "org.freedesktop.FileManager1.ShowItems", f"['{p.as_uri()}']", ""],
                               capture_output=True, timeout=5).returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        shown = False
    if not shown:
        open_here(p if p.is_dir() else p.parent)  # no such service: open the folder it's in


def open_here(p):
    """Open p in this computer's own app for it: a folder in the file manager, a note in the markdown editor."""
    if os.name == "nt":
        os.startfile(p)  # noqa: only on Windows
    else:
        subprocess.Popen(["open" if sys.platform == "darwin" else "xdg-open", str(p)], stdin=subprocess.DEVNULL,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)


def assign(path, req):
    """A note put on step req["step"] or taken off it (the step is checked by notes())."""
    sid, on = req["step"], req["op"] == "assign"
    if not sid:
        raise KeyError("step")
    text = build.assign_note(path.read_text(encoding="utf-8"), sid, on)
    return path, text, sid, f"{'assign' if on else 'unassign'} {path.stem} {'to' if on else 'from'} {sid}"


def put(path, text):
    if text is None:
        path.unlink(missing_ok=True)
    else:
        build.save(path, text)


class Handler(SimpleHTTPRequestHandler):
    note = build.NOTE.resolve()  # the one file the editor may write
    broken = None  # why the note last failed to build on a page load, if it did
    hosts = set()  # the --host names the page may also edit under (served to this machine by a proxy such as tailscale serve)
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,  # Windows' registry can map these wrongly
                      ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2"}

    def read(self, path=None):
        """The file's text (the changelog unless told), or None if it isn't there."""
        path = path or self.note
        return path.read_text(encoding="utf-8") if path.exists() else None

    def write(self, changes):
        """Write each file of changes ({file: text, or None to remove it}) and rebuild; if build.py rejects that, put back
        what was there. Returns build.py's reason, or None."""
        old = {path: self.read(path) for path in changes}
        for path, text in changes.items():
            put(path, text)
        why = rebuild(self.note)
        if why:
            for path, text in old.items():
                put(path, text)
        return why

    def built(self, key):
        """Note key as the rebuilt page shows it (its body's links made relative to the page)."""
        html = self.note.parent / build.frontmatter(self.read()).get("html", build.DEFAULT_HTML)
        m = build.DATA_RE.search(html.read_text(encoding="utf-8"))
        return json.loads(m.group(2).replace("<\\/", "</"))["notes"].get(key) if m else None

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # a reload always shows the rebuilt page
        super().end_headers()

    def log_message(self, *args):
        pass  # quiet: edits print their own line

    def allowed(self):
        """Only this page may use the API: a local Host (no DNS rebinding), no foreign Origin, and a custom header,
        which another site's form or script can't send without a CORS preflight this server never grants."""
        port = self.server.server_address[1]
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        host, origin = self.headers.get("Host", ""), self.headers.get("Origin")
        if self.remote():  # a --host name, with any port the proxy serves it on, over http or https
            return self.headers.get("X-Changelog") == "1" and (origin is None or origin in {"https://" + host, "http://" + host})
        return (host in hosts and self.headers.get("X-Changelog") == "1"
                and (origin is None or origin in {"http://" + h for h in hosts}))

    def remote(self):
        """Is the page opened under one of the --host names, not on this machine?"""
        return self.headers.get("Host", "").rsplit(":", 1)[0].lower() in self.hosts

    def reply(self, code, body):
        data = json.dumps(body).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/status":
            if not self.allowed():
                return self.reply(403, {"error": "Not allowed."})
            return self.reply(200, {"error": Handler.broken, "remote": self.remote()})
        if path == "/api/note":
            if not self.allowed():
                return self.reply(403, {"error": "Not allowed."})
            try:
                rel = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get("path", [""])[0]
                meta, body = build.split_note(self.read(note_file(self.note.parent.parent, rel)))
                return self.reply(200, {"meta": meta, "body": body})
            except ValueError as e:
                return self.reply(400, {"error": str(e)})
        if path.startswith("/api/"):
            return self.reply(404, {"error": "No such call."})
        if path == f"/{self.note.parent.name}/{build.frontmatter(self.read()).get('html', build.DEFAULT_HTML)}":
            with LOCK:  # the markdown may have changed since the last build: show what is on disk now
                Handler.broken = rebuild(self.note)
            if Handler.broken:
                print("not rebuilt:", Handler.broken)
        super().do_GET()

    def do_POST(self):
        if self.path not in ("/api/edit", "/api/undo", "/api/redo", "/api/open"):
            return self.reply(404, {"error": "No such call."})
        if not self.allowed():
            return self.reply(403, {"error": "Not allowed."})
        if self.path in ("/api/undo", "/api/redo"):
            return self.travel(*(("undo", "redo") if self.path == "/api/undo" else ("redo", "undo")))
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= MAX_BYTES:
                raise ValueError
            req = json.loads(self.rfile.read(size))
            if not isinstance(req, dict):
                raise ValueError
        except ValueError:
            return self.reply(400, {"error": "The edit request was malformed."})
        if self.path == "/api/open":
            if self.remote():
                return self.reply(400, {"error": "Open file works only on the computer serve.py runs on."})
            try:
                (reveal_here if req.get("reveal") else open_here)(repo_path(self.note.parent.parent, req.get("path", "")))
            except ValueError as e:
                return self.reply(400, {"error": str(e)})
            except OSError as e:
                return self.reply(500, {"error": f"This computer couldn't open it: {e}"})
            return self.reply(200, {})
        root = self.note.parent.parent
        if req.get("op") == "note-image":  # only the file: the note's text, with the image in it, is saved as typed
            try:
                with LOCK:
                    path = note_file(root, req.get("note"))
                    stem = Path(str(req["file"]["name"])).stem
                    made = upload(path.parent / "assets", req["file"], path.stem if stem.lower() in ("", "image", "blob") else stem)
            except ValueError as e:
                return self.reply(400, {"error": str(e)})
            except (KeyError, TypeError, AttributeError):
                return self.reply(400, {"error": "The image request was malformed."})
            print("added:", made.relative_to(root).as_posix())
            return self.reply(200, {"src": made.relative_to(path.parent).as_posix()})
        with LOCK:
            made = None
            try:
                if req.get("op") in ("assign", "unassign", "note", "new-note", "rename"):
                    changes, path, go, label = notes(self.note, req)
                elif str(req.get("op")).startswith("owner-"):
                    changes, path, go, label = owners(self.note, req)
                else:
                    path = self.note
                    if req.get("op") == "image-add":
                        if str(req.get("step")) not in build.step_ids(self.read()):
                            raise ValueError(f"{req.get('step')} is not in the changelog.")
                        made = upload(self.note.parent / build.STEP_IMAGES, req["file"], req.get("caption") or Path(str(req["file"]["name"])).stem)
                        req = {**req, "op": "image-assign", "src": f"{build.STEP_IMAGES}/{made.name}"}
                    text, go, label = apply(self.read(), req)
                    changes = {path: text}
                old = {p: self.read(p) for p in changes}
                why = self.write(changes)
            except ValueError as e:
                why = str(e) or "The edit request was malformed."
            except (KeyError, TypeError, AttributeError):
                why = "The edit request was malformed."
            except SystemExit as e:  # parse_steps on a note that doesn't parse
                why = f"Not saved: {e}"
            else:
                why = why and "Not saved: " + why
            if why:
                if made:
                    made.unlink(missing_ok=True)  # the upload the edit or the build refused
                return self.reply(400, {"error": why})
            Handler.broken = None
            files = {p: (old[p], digest(self.read(p))) for p in changes}
            last = HISTORY["undo"][-1] if HISTORY["undo"] else None
            if req.get("op") == "note" and req.get("session") and last and last["session"] == req["session"] and last["files"].keys() == files.keys():
                last["files"] = {p: (last["files"][p][0], d) for p, (_, d) in files.items()}  # one typing session, one undo
            else:
                HISTORY["undo"].append({"files": files, "label": label, "go": go, "session": req.get("session") if req.get("op") == "note" else None})
                del HISTORY["undo"][:-100]
            HISTORY["redo"].clear()
        print("saved:", label)
        out = {"go": go, "label": label}
        if path != self.note:  # the note, for the page to open or show
            out["file"] = path.resolve().relative_to(root.resolve()).as_posix()
            if req.get("op") == "note":
                out["note"] = self.built(out["file"])
        return self.reply(200, out)

    def travel(self, frm, to):
        """Undo (or redo) the newest edit: put its files back as they were before it, if nothing else has changed them since."""
        with LOCK:
            if not HISTORY[frm]:
                return self.reply(409, {"error": f"Nothing to {frm}."})
            entry = HISTORY[frm][-1]
            now = {p: self.read(p) for p in entry["files"]}
            moved = [p.name for p, (_, after) in entry["files"].items() if digest(now[p]) != after]
            if moved:
                HISTORY["undo"].clear(); HISTORY["redo"].clear()
                return self.reply(409, {"error": f"{moved[0]} was changed outside the page, so earlier edits can't be undone from here."})
            why = self.write({p: before for p, (before, _) in entry["files"].items()})
            if why:
                return self.reply(400, {"error": f"Can't {frm}: {why}"})
            HISTORY[frm].pop()
            HISTORY[to].append({**entry, "files": {p: (now[p], digest(self.read(p))) for p in entry["files"]}, "session": None})
        print(f"{frm}:", entry["label"])
        return self.reply(200, {"label": entry["label"], "go": entry["go"]})


def running(port):
    """Is serve.py already answering on this port?"""
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{port}/api/status", headers={"X-Changelog": "1"})
        with urllib.request.urlopen(req, timeout=2) as r:
            return r.status == 200
    except OSError:
        return False


def main():
    args, hosts = sys.argv[1:], []
    while "--host" in args:
        i = args.index("--host")
        if i + 1 >= len(args):
            sys.exit("--host needs a name, e.g. --host zak-pi.tail7fcff9.ts.net")
        hosts.append(args[i + 1].lower().split(":")[0]); del args[i:i + 2]
    Handler.hosts = set(hosts)
    port = int(args[0]) if args else 8123
    note = Handler.note
    page = build.frontmatter(note.read_text(encoding="utf-8")).get("html", build.DEFAULT_HTML)
    url = f"http://127.0.0.1:{port}/{HERE.name}/{page}"
    if running(port):
        print(f"The changelog editor is already running: {url}")
        return webbrowser.open(url)
    ThreadingHTTPServer.allow_reuse_address = os.name != "nt"  # on Windows it would share a port another program holds
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(HERE.parent)))
    except OSError:
        sys.exit(f"Port {port} is taken by another program. Try another: python3 serve.py {port + 1}")
    why = rebuild(note)  # start from a page that matches the note
    if why:
        print("The note doesn't build yet (the page shows the last build that did):", why)
    print(f"Changelog editor: {url}\nPress Ctrl+C (or close this window) to stop.")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
