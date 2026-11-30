"""Check serve.py's save calls on a scratch copy of the changelog. Run: python3 test_serve.py"""
import json, shutil, tempfile, threading, urllib.error, urllib.request
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import serve

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as d:
    root = Path(d)
    shutil.copytree(here, root / "Changelog", ignore=shutil.ignore_patterns("__pycache__"))
    note = root / "Changelog" / "Game Design Changelog.md"
    page = root / "Changelog" / "game-design-changelog.html"
    handler = partial(type("H", (serve.Handler,), {"note": note}), directory=str(root))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_address[1]}"

    def call(path, body=None, **headers):
        headers = {"X-Changelog": "1", **headers}
        req = urllib.request.Request(url + path, data=None if body is None else json.dumps(body).encode(), headers={k: v for k, v in headers.items() if v})
        try:
            with urllib.request.urlopen(req) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    assert call("/api/note", **{"X-Changelog": None})[0] == 403  # no custom header: refused
    code, got = call("/api/note")
    assert code == 200 and got["text"] == note.read_text(encoding="utf-8"), code
    step = "\n\n### AR-22 · Pit tempo · The piece speeds up\n> branch: pit-orchestra · scale: minor · parents: AR-21 · date: 2026-12-01 · evidence: desk analysis · status: open\n\n- **Plan:** p\n- **Act:** a\n- **Observe:** Not tested yet.\n- **Reflect:** Pending.\n"
    good = got["text"].rstrip() + step
    assert call("/api/save", {"text": good, "base": got["hash"]}, Origin="https://evil.example")[0] == 403  # another site
    assert call("/api/save", {"text": good, "base": got["hash"]})[0] == 200
    assert "### AR-22 · Pit tempo" in note.read_text(encoding="utf-8") and '"id": "AR-22"' in page.read_text(encoding="utf-8")
    assert call("/api/save", {"text": good, "base": got["hash"]})[0] == 409  # read before the last save: stale
    code, now = call("/api/note")
    before = note.read_text(encoding="utf-8")
    code, err = call("/api/save", {"text": now["text"].replace("status: open\n\n- **Plan:** p", "status: maybe\n\n- **Plan:** p"), "base": now["hash"]})
    assert code == 400 and "status must be" in err["error"], err
    assert note.read_text(encoding="utf-8") == before  # rejected by build.py: put back
    assert call("/api/save", {"text": 5, "base": now["hash"]})[0] == 400
    with urllib.request.urlopen(url + "/Changelog/game-design-changelog.html") as r:
        assert r.status == 200
    server.shutdown()
print("serve ok")
