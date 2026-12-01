#!/usr/bin/env python3
"""Open the changelog page with its editor on.

    python3 serve.py [port]        (or double-click one of the "Edit Changelog" launchers in the repo folder)

Serves the repo at http://127.0.0.1:<port>/ (this machine only) and opens the page. Loading the page rebuilds it first,
so edits made straight in the markdown (by hand or by an AI) always show. The page's editor:
  GET  /api/status       is serve.py there, and does the note build? ({"error": reason or null})
  POST /api/edit         one edit (edit, add, merge or delete), e.g. {"op": "edit", "id": "AR-05", "fields": {"plan": "…"}};
                         see apply().
                         It is made to the note as it is on disk, which is written, rebuilt and, if build.py rejects
                         it, put back. Answers {"go": the point to show, "label": what changed}.
  POST /api/undo, /redo  step back and forth through the edits made while serve.py runs.
If serve.py is already running, starting it again just opens the page. Nothing here touches git.
"""
import hashlib, json, os, subprocess, sys, threading, urllib.request, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import build

HERE = Path(__file__).resolve().parent
MAX_BYTES = 1024 * 1024
LOCK = threading.Lock()  # one write + build at a time
HISTORY = {"undo": [], "redo": []}  # (note before, digest after, label, go), newest last; lives as long as serve.py runs


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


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
    if op == "delete":  # {"id"}: afterwards the page shows the step it came after
        sid = req["id"]
        parent = next((s["parents"][:1] for s in build.only_steps(build.parse_steps(md)) if s["id"] == sid), [])
        return build.delete_step(md, sid), (parent or [""])[0], f"delete {sid}"
    raise ValueError("Unknown edit.")


class Handler(SimpleHTTPRequestHandler):
    note = build.NOTE.resolve()  # the one file the editor may write
    broken = None  # why the note last failed to build on a page load, if it did
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,  # Windows' registry can map these wrongly
                      ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2"}

    def read(self):
        return self.note.read_text(encoding="utf-8")

    def write(self, text):
        """Write the note and rebuild; if build.py rejects it, put back what was there. Returns build.py's reason, or None."""
        old = self.read()
        build.save(self.note, text)
        why = rebuild(self.note)
        if why:
            build.save(self.note, old)
        return why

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
        origin = self.headers.get("Origin")
        return (self.headers.get("Host") in hosts and self.headers.get("X-Changelog") == "1"
                and (origin is None or origin in {"http://" + h for h in hosts}))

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
            return self.reply(200, {"error": Handler.broken})
        if path.startswith("/api/"):
            return self.reply(404, {"error": "No such call."})
        if path == f"/{self.note.parent.name}/{build.frontmatter(self.read()).get('html', build.DEFAULT_HTML)}":
            with LOCK:  # the markdown may have changed since the last build: show what is on disk now
                Handler.broken = rebuild(self.note)
            if Handler.broken:
                print("not rebuilt:", Handler.broken)
        super().do_GET()

    def do_POST(self):
        if self.path not in ("/api/edit", "/api/undo", "/api/redo"):
            return self.reply(404, {"error": "No such call."})
        if not self.allowed():
            return self.reply(403, {"error": "Not allowed."})
        if self.path != "/api/edit":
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
        with LOCK:
            old = self.read()
            try:
                text, go, label = apply(old, req)
            except ValueError as e:
                return self.reply(400, {"error": str(e) or "The edit request was malformed."})
            except (KeyError, TypeError, AttributeError):
                return self.reply(400, {"error": "The edit request was malformed."})
            except SystemExit as e:  # parse_steps on a note that doesn't parse
                return self.reply(400, {"error": f"Not saved: {e}"})
            why = self.write(text)
            if why:
                return self.reply(400, {"error": "Not saved: " + why})
            Handler.broken = None
            HISTORY["undo"].append((old, digest(self.read()), label, go))
            del HISTORY["undo"][:-100]
            HISTORY["redo"].clear()
        print("saved:", label)
        return self.reply(200, {"go": go, "label": label})

    def travel(self, frm, to):
        """Undo (or redo) the newest edit: put the note back as it was before it, if nothing else has changed it since."""
        with LOCK:
            if not HISTORY[frm]:
                return self.reply(409, {"error": f"Nothing to {frm}."})
            before, after, label, go = HISTORY[frm][-1]
            now = self.read()
            if digest(now) != after:
                HISTORY["undo"].clear(); HISTORY["redo"].clear()
                return self.reply(409, {"error": "The note was changed outside the page, so earlier edits can't be undone from here."})
            why = self.write(before)
            if why:
                return self.reply(400, {"error": f"Can't {frm}: {why}"})
            HISTORY[frm].pop()
            HISTORY[to].append((now, digest(self.read()), label, go))
        print(f"{frm}:", label)
        return self.reply(200, {"label": label, "go": go})


def running(port):
    """Is serve.py already answering on this port?"""
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{port}/api/status", headers={"X-Changelog": "1"})
        with urllib.request.urlopen(req, timeout=2) as r:
            return r.status == 200
    except OSError:
        return False


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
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
