"""Check serve.py's calls on a scratch copy of the changelog folder, with test_fixture.md as its note. Run: python3 test_serve.py"""
import json, shutil, tempfile, threading, urllib.error, urllib.request
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import serve

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as d:
    root = Path(d)
    shutil.copytree(here, root / "Changelog", ignore=shutil.ignore_patterns("__pycache__", "node_modules"))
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
    assert call("/api/status") == (200, {"error": None, "remote": False})
    # another of your devices, through a proxy such as tailscale serve: only under a --host name, never a foreign origin
    serve.Handler.hosts = {"pi.example.ts.net"}
    assert call("/api/status", Host="pi.example.ts.net:8443") == (200, {"error": None, "remote": True})
    assert call("/api/status", Host="pi.example.ts.net:8443", Origin="https://pi.example.ts.net:8443")[0] == 200
    assert call("/api/status", Host="pi.example.ts.net:8443", Origin="https://evil.example")[0] == 403
    assert call("/api/status", Host="other.ts.net")[0] == 403
    assert call("/api/open", {"path": "Notes/"}, Host="pi.example.ts.net")[0] == 400  # it would open on the Pi
    serve.Handler.hosts = set()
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
    # a note in Notes/ assigned to a step and taken off it again: its steps: line changes, the page follows, undo puts it back
    nf = root / "Notes" / "Pit idea.md"
    nf.parent.mkdir(); nf.write_text("---\nsteps: []\n---\nan idea, from [[Pit idea]]\n", encoding="utf-8")
    load_page()
    assert '"Notes/Pit idea.md"' in text(page)
    code, r = call("/api/edit", {"op": "assign", "note": "Notes/Pit idea.md", "step": "AR-02"})
    assert (code, r) == (200, {"go": "AR-02", "label": "assign Pit idea to AR-02", "file": "Notes/Pit idea.md"}), r
    assert "steps: [AR-02]" in text(nf) and '"Notes/Pit idea.md"' in text(page).split('"id": "AR-02"')[1].split('"id":')[0]
    assert "already on AR-02" in call("/api/edit", {"op": "assign", "note": "Notes/Pit idea.md", "step": "AR-02"})[1]["error"]
    assert call("/api/edit", {"op": "unassign", "note": "Notes/Pit idea.md", "step": "AR-02"})[0] == 200 and "steps: []" in text(nf)
    assert call("/api/undo", {})[0] == 200 and "steps: [AR-02]" in text(nf)
    assert call("/api/undo", {})[0] == 200 and "steps: []" in text(nf)  # back to the changelog's own edits on the stack
    for bad in ({"note": "Notes/Pit idea.md", "step": "AR-99"}, {"note": "../Notes/Pit idea.md", "step": "AR-01"},
                {"note": "Changelog/Guide.md", "step": "AR-01"}, {"note": "Notes/missing.md", "step": "AR-01"}, {"note": "Notes/Pit idea.md"}):
        assert call("/api/edit", {"op": "assign", **bad})[0] == 400, bad
    (root / "Notes" / "_template.md").write_text("---\nsteps: []\n---\n", encoding="utf-8")
    assert call("/api/edit", {"op": "assign", "note": "Notes/_template.md", "step": "AR-01"})[0] == 400
    # a note's whole text, read and saved from the page as it is typed: saves of one session undo as one; one that doesn't build is put back
    assert call("/api/note?path=Notes/Pit%20idea.md") == (200, {"meta": {"steps": []}, "body": "an idea, from [[Pit idea]]\n"})
    assert call("/api/note?path=../Changelog/serve.py")[0] == 400
    saved = text(nf)
    for body in ("rewr", "rewritten\r\n"):
        code, r = call("/api/edit", {"op": "note", "note": "Notes/Pit idea.md", "meta": {"steps": ["AR-02"]}, "body": body, "session": "s1"})
        assert code == 200 and r["label"] == "edit Pit idea" and r["note"]["body"] == body.replace("\r", "") and r["note"]["status"] == "in use", r
    assert text(nf) == "---\nsteps: [AR-02]\n---\nrewritten\n" and "rewritten" in text(page), text(nf)
    assert call("/api/undo", {})[0] == 200 and text(nf) == saved  # both saves at once
    assert call("/api/redo", {})[0] == 200 and text(nf).endswith("rewritten\n")
    code, r = call("/api/edit", {"op": "note", "note": "Notes/Pit idea.md", "meta": {"steps": ["AR-99"]}, "body": ""})
    assert code == 400 and "unknown step AR-99" in r["error"] and text(nf).endswith("rewritten\n"), r
    for bad in ({"meta": {}, "body": 5}, {"meta": [], "body": ""}, {"meta": {"a b": "x"}, "body": ""}, {"meta": {"steps": [1]}, "body": ""}):
        assert call("/api/edit", {"op": "note", "note": "Notes/Pit idea.md", **bad})[0] == 400, bad
    # renamed: the file moves and the [[links]] to it follow; undo puts both back
    other = root / "Notes" / "Other.md"
    other.write_text("---\nsteps: []\n---\nsee [[Pit idea#Top|it]] and [[Pit ideas]]\n", encoding="utf-8")
    code, r = call("/api/edit", {"op": "rename", "note": "Notes/Pit idea.md", "title": "Pit: the idea"})
    moved = root / "Notes" / "Pit the idea.md"
    assert (code, r["file"], r["label"]) == (200, "Notes/Pit the idea.md", "rename Pit idea to Pit the idea"), r
    assert not nf.exists() and text(moved).endswith("rewritten\n") and text(other).endswith("see [[Pit the idea#Top|it]] and [[Pit ideas]]\n")
    assert "already there" in call("/api/edit", {"op": "rename", "note": "Notes/Pit the idea.md", "title": "Other"})[1]["error"]
    assert call("/api/undo", {})[0] == 200 and nf.exists() and not moved.exists() and "[[Pit idea#Top|it]]" in text(other)
    other.unlink()
    # an image pasted into a note: only the file is written, into the note's assets/, for the note's text to link
    import base64
    png = base64.b64encode(b"\x89PNG\r\n\x1a\n fake").decode()
    assert call("/api/edit", {"op": "note-image", "note": "Notes/Pit idea.md", "file": {"name": "image.png", "data": png}}) == (200, {"src": "assets/pit-idea.png"})
    assert call("/api/edit", {"op": "note-image", "note": "Notes/Pit idea.md", "file": {"name": "Rig Plan.webp", "data": png}}) == (200, {"src": "assets/rig-plan.webp"})
    assert (root / "Notes" / "assets" / "pit-idea.png").exists()
    for bad in ({"note": "Changelog/Guide.md", "file": {"name": "x.png", "data": png}}, {"note": "Notes/Pit idea.md", "file": {"name": "x.html", "data": png}}, {"note": "Notes/Pit idea.md"}):
        assert call("/api/edit", {"op": "note-image", **bad})[0] == 400, bad
    # a blank note, made on a step: undo takes the file away again, redo brings it back
    code, r = call("/api/edit", {"op": "new-note", "title": "Wings: a/b", "step": "AR-02"})
    made = root / "Notes" / "Wings ab.md"
    assert (code, r) == (200, {"go": "AR-02", "label": "new note Wings ab", "file": "Notes/Wings ab.md"}), r
    assert text(made) == "---\nsteps: [AR-02]\n---\n\n" and '"Notes/Wings ab.md"' in text(page)
    assert "already there" in call("/api/edit", {"op": "new-note", "title": "Wings ab", "step": ""})[1]["error"]
    assert call("/api/edit", {"op": "new-note", "title": " / ", "step": ""})[0] == 400
    assert call("/api/undo", {})[0] == 200 and not made.exists() and '"Notes/Wings ab.md"' not in text(page)
    assert call("/api/redo", {})[0] == 200 and made.exists()
    assert call("/api/undo", {})[0] == 200 and call("/api/undo", {})[0] == 200 and not text(nf).endswith("rewritten\n")
    # a step's image: uploaded into images/, named by its caption (never over another file), captioned, taken off and put back; undo follows
    imgs = root / "Changelog" / "images"
    code, r = call("/api/edit", {"op": "image-add", "step": "AR-02", "caption": "The Main Hall!", "file": {"name": "x.PNG", "data": png}})
    shot = imgs / "the-main-hall.png"
    assert (code, r) == (200, {"go": "AR-02", "label": "add image the-main-hall.png to AR-02"}), r
    assert shot.read_bytes().startswith(b"\x89PNG") and "![The Main Hall!](images/the-main-hall.png)" in text(note)
    assert '"src": "images/the-main-hall.png"' in text(page)
    code, r = call("/api/edit", {"op": "image-add", "step": "AR-03", "caption": "", "file": {"name": "Main Hall.png", "data": png}})
    assert code == 200 and "add image main-hall.png" in r["label"], r
    code, r = call("/api/edit", {"op": "image-add", "step": "AR-02", "caption": "The main hall", "file": {"name": "z.png", "data": png}})
    assert code == 200 and (imgs / "the-main-hall-2.png").exists(), r
    for bad in ({"name": "x.exe", "data": png}, {"name": "x.png", "data": "not base64!"}, {"name": "x.png", "data": ""}):
        assert call("/api/edit", {"op": "image-add", "step": "AR-02", "caption": "c", "file": bad})[0] == 400, bad
    assert call("/api/edit", {"op": "image-add", "step": "AR-99", "caption": "c", "file": {"name": "x.png", "data": png}})[0] == 400
    assert sorted(p.name for p in imgs.glob("*hall*.png")) == ["main-hall.png", "the-main-hall-2.png", "the-main-hall.png"]  # nothing left by the refused ones
    code, r = call("/api/edit", {"op": "image-caption", "step": "AR-02", "src": "images/the-main-hall.png", "caption": "Hall [new]"})
    assert code == 200 and "![Hall new](images/the-main-hall.png)" in text(note), r
    assert call("/api/edit", {"op": "image-unassign", "step": "AR-02", "src": "images/the-main-hall.png"})[0] == 200
    assert "the-main-hall.png)" not in text(note) and shot.exists()  # the file stays, so undo can bring it back
    assert "not on AR-02" in call("/api/edit", {"op": "image-unassign", "step": "AR-02", "src": "images/the-main-hall.png"})[1]["error"]
    assert call("/api/edit", {"op": "image-assign", "step": "AR-01", "src": "../serve.py", "caption": "x"})[0] == 400
    assert call("/api/undo", {})[0] == 200 and "![Hall new](images/the-main-hall.png)" in text(note)
    for _ in range(4):
        assert call("/api/undo", {})[0] == 200
    assert "main-hall" not in text(note)
    # owners, in the Settings tab: Settings.md is written (made if missing), a rename follows onto the steps, and undo puts both back
    settings = root / "Changelog" / "Settings.md"
    settings.unlink(missing_ok=True)
    assert call("/api/edit", {"op": "owner-add", "name": "Zak", "role": "Design"}) == (200, {"go": "settings-panel", "label": "add owner Zak"})
    assert "| Zak | Design | cyan |" in text(settings) and '"owners": [' in text(page)
    data = json.loads(serve.build.DATA_RE.search(text(page)).group(2))
    assert data["owners"][0]["colour"] == "cyan" and data["colours"][0] == "cyan", "the page knows each owner's colour, and the palette"
    assert call("/api/edit", {"op": "owner-edit", "name": "Zak", "colour": "rust"}) == (200, {"go": "settings-panel", "label": "owner Zak colour"})
    assert "| Zak | Design | rust |" in text(settings)
    assert call("/api/undo", {})[0] == 200 and "| Zak | Design | cyan |" in text(settings)
    assert call("/api/edit", {"op": "edit", "id": "AR-00", "fields": {"owner": "Zak"}})[0] == 200 and "status: kept · owner: Zak" in text(note)
    assert "one owner" in call("/api/edit", {"op": "edit", "id": "AR-01", "fields": {"owner": "Zak, Ana"}})[1]["error"]
    steps = {n["id"]: n for n in json.loads(serve.build.DATA_RE.search(text(page)).group(2))["nodes"] if n["kind"] == "step"}
    assert (steps["AR-01"]["own"], steps["AR-01"]["owner"], steps["AR-01"]["lead"]) == ("", "Zak", "AR-00"), "a minor step without one takes its major step's owner"
    assert steps["AR-03"]["owner"] == "" and steps["AR-03"]["lead"] == "AR-02"
    assert call("/api/edit", {"op": "edit", "id": "AR-01", "fields": {"owner": "Ana"}})[0] == 200  # its own, even one not in Settings (the build warns)
    steps = {n["id"]: n for n in json.loads(serve.build.DATA_RE.search(text(page)).group(2))["nodes"] if n["kind"] == "step"}
    assert (steps["AR-01"]["own"], steps["AR-01"]["owner"]) == ("Ana", "Ana")
    assert call("/api/undo", {})[0] == 200
    assert "Zak owns AR-00" in call("/api/edit", {"op": "owner-delete", "name": "Zak"})[1]["error"]
    assert call("/api/edit", {"op": "owner-edit", "name": "Zak", "to": "Zakaria", "role": "Design"})[0] == 200
    assert "owner: Zakaria" in text(note) and "| Zakaria | Design |" in text(settings)
    for _ in range(3):
        assert call("/api/undo", {})[0] == 200
    assert not settings.exists() and "owner:" not in text(note)
    # open on this computer: files and folders of the repo only, never a script or anything outside it
    opened, serve.open_here = [], lambda p: opened.append(p)
    assert call("/api/open", {"path": "Notes/"}) == (200, {}) and call("/api/open", {"path": "Changelog/Game Design Changelog.md"}) == (200, {})
    assert [x.name for x in opened] == ["Notes", "Game Design Changelog.md"]
    shown, serve.reveal_here = [], lambda p: shown.append(p)  # Show in folder: the same paths, the same checks
    assert call("/api/open", {"path": "Notes/_template.md", "reveal": True}) == (200, {}) and [x.name for x in shown] == ["_template.md"]
    assert call("/api/open", {"path": "Changelog/serve.py", "reveal": True})[0] == 400 and len(shown) == 1
    for bad in ("../", "Changelog/serve.py", "Notes/missing.md", ".git", "/etc/passwd"):
        assert call("/api/open", {"path": bad})[0] == 400, bad
    assert call("/api/open", {"path": "Notes/"}, **{"X-Changelog": None})[0] == 403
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
