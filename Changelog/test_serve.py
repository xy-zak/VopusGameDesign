"""Check serve.py's calls on a scratch copy of the changelog folder, with test_fixture.md as its note. Run: python3 test_serve.py"""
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
    shutil.copy(here / "test_fixture.md", note)
    assert serve.rebuild(note) is None  # as serve.py does at start
    page = root / "Changelog" / "game-design-changelog.html"
    handler = partial(type("H", (serve.Handler,), {"note": note}), directory=str(root))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]
    url = f"http://127.0.0.1:{port}"
    text = lambda p: p.read_text(encoding="utf-8")

    def call(path, body=None, **headers):
        headers = {"X-Changelog": "1", **headers}
        req = urllib.request.Request(url + path, data=None if body is None else json.dumps(body).encode(), headers={k: v for k, v in headers.items() if v})
        try:
            with urllib.request.urlopen(req) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def load_page():
        with urllib.request.urlopen(url + "/Changelog/game-design-changelog.html") as r:
            assert r.status == 200

    assert call("/api/status", **{"X-Changelog": None})[0] == 403  # no custom header: refused
    assert call("/api/status") == (200, {"error": None})
    assert serve.running(port)
    step = {"parent": "AR-03", "scale": "minor", "variable": "Pit tempo", "change": "The piece speeds up", "evidence": "desk analysis",
            "status": "open", "plan": "p", "act": "a", "observe": "Not tested yet.", "reflect": "Pending.", "date": "2026-12-01"}
    add = {"op": "add", "step": step}
    assert call("/api/edit", add, Origin="https://evil.example")[0] == 403  # another site
    before = text(note)
    assert call("/api/edit", add) == (200, {"go": "AR-04", "label": "add AR-04"})
    assert "### AR-04 · Pit tempo" in text(note) and '"id": "AR-04"' in text(page)
    code, r = call("/api/edit", {"op": "edit", "id": "AR-04", "fields": {"plan": "faster\nstill", "status": "kept"}})
    assert code == 200 and r["label"] == "AR-04 plan, status → kept" and "- **Plan:** faster still" in text(note), r
    # undo puts the note back as it was before each edit; redo brings it back; both rebuild the page
    assert call("/api/undo", {})[0] == 200 and "- **Plan:** p" in text(note)
    assert call("/api/undo", {})[0] == 200 and text(note) == before and '"id": "AR-04"' not in text(page)
    assert call("/api/undo", {})[0] == 409  # nothing older
    code, r = call("/api/redo", {})
    assert code == 200 and r["go"] == "AR-04" and '"id": "AR-04"' in text(page), r
    # merge marks the branch's open steps kept
    code, r = call("/api/edit", {"op": "merge", "branch": "side", "what": "The pit joins main"})
    assert code == 200 and r["go"] == "merge-side" and "### Merge · side · The pit joins main" in text(note) and '"id": "merge-side"' in text(page), r
    assert "parents: AR-03 · date: 2026-12-01 · evidence: desk analysis · status: kept" in text(note)
    # delete: refused while a step builds on it; allowed for a tip, and undone like any edit
    assert "builds on AR-02" in call("/api/edit", {"op": "delete", "id": "AR-02"})[1]["error"]
    assert call("/api/edit", {"op": "delete", "id": "AR-04"}) == (200, {"go": "AR-03", "label": "delete AR-04"})
    assert "### AR-04" not in text(note) and '"id": "AR-04"' not in text(page)
    assert call("/api/undo", {})[0] == 200 and "### AR-04" in text(note)
    # an edit build.py rejects is put back; a malformed one is refused
    before = text(note)
    code, err = call("/api/edit", {"op": "edit", "id": "AR-01", "fields": {"status": "maybe"}})
    assert code == 400 and "status must be" in err["error"], err
    assert text(note) == before
    for bad in ({"op": "edit", "id": "AR-01"}, {"op": "edit", "id": "AR-01", "fields": {"plan": 5}}, {"op": "x"}, [1]):
        assert call("/api/edit", bad)[0] == 400, bad
    # the markdown edited directly (by hand or an AI): loading the page rebuilds it, and undo won't overwrite that edit
    note.write_text(text(note).replace("- **Plan:** p1", "- **Plan:** typed in the note"), encoding="utf-8")
    load_page()
    assert "typed in the note" in text(page)
    assert call("/api/undo", {})[0] == 409
    note.write_text(text(note).replace("status: kept", "status: maybe", 1), encoding="utf-8")  # a broken note
    load_page()
    assert "status must be" in call("/api/status")[1]["error"]
    server.shutdown()
print("serve ok")
