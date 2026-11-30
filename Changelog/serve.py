#!/usr/bin/env python3
"""Open the changelog page with its editor on.

    python3 serve.py [port]

Serves the repo at http://127.0.0.1:<port>/ (this machine only) and opens the page. The page's editor reads the note
with GET /api/note and saves it with POST /api/save: each save writes "Game Design Changelog.md", runs build.py and
answers once the page is rebuilt, so the page can simply reload. A save that build.py rejects is undone.
Nothing here touches git: commit and push the changed files as usual.
"""
import hashlib, json, subprocess, sys, threading, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
MAX_BYTES = 5 * 1024 * 1024
LOCK = threading.Lock()  # one save (write + build) at a time


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def rebuild(note):
    return subprocess.run([sys.executable, str(HERE / "build.py"), str(note)], capture_output=True, text=True, cwd=note.parent)


class Handler(SimpleHTTPRequestHandler):
    note = HERE / "Game Design Changelog.md"  # the one file the editor may write

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # a reload always shows the rebuilt page
        super().end_headers()

    def log_message(self, *args):
        pass  # quiet: saves print their own line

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
        if self.path.split("?")[0] == "/api/note":
            if not self.allowed():
                return self.reply(403, {"error": "Not allowed."})
            text = self.note.read_text(encoding="utf-8")
            return self.reply(200, {"text": text, "hash": digest(text)})
        if self.path.startswith("/api/"):
            return self.reply(404, {"error": "No such call."})
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/save":
            return self.reply(404, {"error": "No such call."})
        if not self.allowed():
            return self.reply(403, {"error": "Not allowed."})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= MAX_BYTES:
                raise ValueError
            body = json.loads(self.rfile.read(size))
            text, base = body["text"], body["base"]
            if not isinstance(text, str) or not isinstance(base, str) or not text.strip():
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": "The save request was malformed."})
        with LOCK:
            old = self.note.read_text(encoding="utf-8")
            if digest(old) != base:
                return self.reply(409, {"error": "The note changed on disk since the page read it (another tab or app?). Save again."})
            self.note.write_text(text, encoding="utf-8")
            built = rebuild(self.note)
            if built.returncode:
                self.note.write_text(old, encoding="utf-8")  # build.py rejected it: the note goes back as it was
                why = (built.stderr.strip().splitlines() or ["build.py failed."])[-1]
                return self.reply(400, {"error": "Not saved: " + why})
        print("saved:", built.stdout.strip())
        return self.reply(200, {"ok": True})


def main():
    import build
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
    note = Handler.note
    built = rebuild(note)  # start from a page that matches the note
    if built.returncode:
        sys.exit(built.stderr.strip())
    page = build.frontmatter(note.read_text(encoding="utf-8")).get("html", "game-design-changelog.html")
    server = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(HERE.parent)))
    url = f"http://127.0.0.1:{port}/{HERE.name}/{page}"
    print(f"Changelog editor: {url}\nPress Ctrl+C to stop.")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
