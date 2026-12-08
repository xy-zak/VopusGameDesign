/* The changelog page's editor: on when the page is served by serve.py (localhost), otherwise it does nothing.
   Builds on window.ChangelogPage (changelog.js). serve.py makes the edits to the markdown (see build.py's edit_step). */
(function () {
  "use strict";
  /* ── editing: on whenever the page is opened through serve.py, which writes the note on this computer and runs build.py.
     A step's fields are typed into in place and save when you leave them; adding a step, a branch or a merge opens a short
     form in the panel. The page reloads when the tree itself changes. Nothing here talks to git. ── */
  var P = window.ChangelogPage;
  if (!P) return;
  var el = P.el, box = P.box, treeSec = P.treeSec, N = P.N, S = P.S, B = P.B, at = P.at, STATUS = P.STATUS, EVID = P.EVID, PAOR = P.PAOR, lastOwn = P.lastOwn;
  var PILLARS = (P.data.pillars || []).map(function (p) { return p.name; });  /* from the pillars note, by build.py */
  var editable = false, form = null, saving = Promise.resolve();
  P.ext.form = function () { return form; };
  P.ext.decorate = function (n, meta) { if (editable && n.kind === "step") { makeEditable(n, meta); imageTools(n); noteTools(n); } };
  var NOTES = P.data.notes || {}, FILES = P.data.files || {};
  function button(text, fn, cls) { var b = el("button", cls || "bk", text); b.type = "button"; b.addEventListener("click", fn); return b; }  /* cls: see the control rules in changelog.css */
  function keyed(b, key, tip) { b.dataset.key = key; b.dataset.tip = tip + " · " + (key.length > 1 ? key.charAt(0).toUpperCase() + key.slice(1) : key.toUpperCase()); return b; }  /* the step panel's keys (changelog.js presses them) */
  var stepOpt = function (s) { return [s.id, s.id + " " + s.variable, function () { return P.point(s); }]; };  /* a step in a menu: its point, ID and variable */
  var noteIc = function () { return el("span", "n-ic glyph", "\u2197"); };  /* ↗, the tree's note */
  P.keys.push(["Step panel (editor)", "E", "Edit the step's title"], ["Step panel (editor)", "S", "+ Step after it"], ["Step panel (editor)", "B", "+ Branch from it"],
    ["Step panel (editor)", "M", "Merge its branch into its base"], ["Step panel (editor)", "A", "Assign a note to it, or + New note"], ["Step panel (editor)", "G", "Assign an image to it, or + New image (or drop one on the step)"], ["Step panel (editor)", "Delete", "Delete the step (it asks first)"],
    ["Forms", "Ctrl Enter", "Save the form"], ["Notes (editor)", "Ctrl Z  Ctrl Shift Z", "Undo or redo typing (a note saves as you type)"], ["Forms", "Esc", "Leave the field, then cancel the form"], ["Saves", "Ctrl Z  Ctrl Shift Z", "Undo or redo the last save"]);
  function rerender() { var n = P.current(); if (n) P.reopen(n); }
  /* this computer, or your own devices over Tailscale (serve.py --host): anywhere else, e.g. GitHub Pages, the page stays read-only */
  if (/^(localhost|127\.0\.0\.1)$|\.ts\.net$/.test(location.hostname)) local("/api/status").then(function (st) {
    editable = true;
    if (!st.remote) document.documentElement.classList.add("local");  /* shows the Open file / Open folder buttons, which open on the computer serve.py runs on */
    rerender(); notesTab(); settingsTab();
    var k = null; try { k = sessionStorage.getItem(REOPEN); sessionStorage.removeItem(REOPEN); } catch (e) {}
    if (k && NOTES[k]) P.showNote(NOTES[k], k, null);  /* a note just made: straight into its editor */
    var said = null; try { said = sessionStorage.getItem(TOAST); sessionStorage.removeItem(TOAST); } catch (e) {}
    if (st.error) toast("The note doesn't build, so this page shows its last good build. " + st.error);
    else if (said) toast(said);
  }, function () {});  /* any other server, e.g. GitHub Pages: read-only */
  box.addEventListener("focusin", function () { var n = P.current(); if (n && n !== P.pinned() && !form) P.pin(n); });  /* typing into a previewed step pins it */

  var TOAST = "vopus-toast", toastEl = el("div", "toast label"), toastT;
  toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl);
  function toast(text) { toastEl.textContent = text; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 4500); }
  function later(text) { try { sessionStorage.setItem(TOAST, text); } catch (e) {} }  /* shown after the reload */
  var REOPEN = "vopus-note";
  /* [ Open file ] / [ Open folder ] (changelog.js puts them wherever a file or folder is shown): serve.py opens it in this computer's own app */
  document.addEventListener("click", function (e) {
    var b = editable && e.target.closest && e.target.closest("[data-open]");
    if (b) local("/api/open", { path: b.dataset.open, reveal: !!b.dataset.reveal }).then(function () {
      toast((b.dataset.reveal ? "Showed in its folder: " : "Opened ") + b.dataset.open);
    }, function (err) { toast(err.message); });
  });
  /* Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y): inside a text field the browser undoes typing; anywhere else it steps through the saves */
  document.addEventListener("keydown", function (e) {
    if (!editable || form || noteEd || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k !== "z" && k !== "y") return;
    if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
    e.preventDefault();
    var redo = k === "y" || e.shiftKey;
    P.blurPanel();
    saving = saving.then(function () { return local(redo ? "/api/redo" : "/api/undo", {}); }).then(function (r) {
      var n = P.current();
      later((redo ? "Redone: " : "Undone: ") + r.label + (redo ? "" : " · Ctrl+Shift+Z redoes it"));
      reloadAt(r.go || (n && n.id));
    }, function (err) { toast(err.message); });
  });
  function reloadAt(go) { history.replaceState(null, "", go ? "#" + go : location.pathname + location.search); location.reload(); }
  function line(s) { return String(s).replace(/\s*\n\s*/g, " ").trim(); }  /* as the note stores it */
  function saveField(n, f, state, reload, after) {  /* one save at a time; after(r), if given, updates the page in place of the fields */
    state.className = "s-save"; state.textContent = "Saving…";
    saving = saving.then(function () { return edit({ op: "edit", id: n.id, fields: f }); }).then(function (r) {
      if (reload) { later("Saved " + r.label + " · Ctrl+Z undoes it"); return reloadAt(n.id); }
      if (after) after(r); else Object.keys(f).forEach(function (k) { n[k] = line(f[k]); });
      state.textContent = "Saved"; toast("Saved " + r.label + " · Ctrl+Z undoes it");
    }, function (e) { state.className = "s-save err"; state.textContent = e.message; });
  }
  var PROMPT = { variable: "Variable", change: "What changes", plan: "What to change and why", act: "What was changed", observe: "What the evidence showed", reflect: "What it means for the design" };
  function grow(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }
  function makeEditable(n, meta) {
    var state = el("span", "s-save"), t = box.querySelector(".s-title");
    function text(k, value, cls, multi) {
      var c = el(multi ? "textarea" : "input", "ed-inline " + cls);
      if (!multi) c.type = "text";
      c.value = value || ""; c.setAttribute("aria-label", k.charAt(0).toUpperCase() + k.slice(1)); c.spellcheck = true;
      c.placeholder = PROMPT[k] || "";  /* an empty field still says it can be typed into */
      c.addEventListener("change", function () { var f = {}; f[k] = c.value; saveField(n, f, state, false); });
      if (multi) { c.rows = 1; c.addEventListener("input", function () { grow(c); }); requestAnimationFrame(function () { grow(c); }); }
      else { c.addEventListener("keydown", function (e) { if (e.key === "Enter" && menuFor !== c) { e.preventDefault(); c.blur(); } }); }
      return c;
    }
    function choice(opts, value, label) { return dropdown(opts, value, "ed-inline prop-dd", label); }
    /* the title: variable and change */
    t.innerHTML = ""; t.classList.add("editable");
    var vIn = text("variable", n.variable, "ed-var"), cIn = text("change", n.change, "ed-change");
    suggest(vIn); vIn.size = Math.max(6, n.variable.length + 1); vIn.dataset.key = "e";
    vIn.addEventListener("input", function () { vIn.size = Math.max(6, vIn.value.length + 1); });
    t.appendChild(vIn); t.appendChild(cIn);
    /* status (and what replaced it) and evidence: they change the point, so the page reloads */
    var st = meta.querySelector(".s-st"), later = S.filter(function (s) { return at[s.id] > at[n.id]; }).map(stepOpt);
    var sSel = choice(P.STATES.map(function (x) { return [x, STATUS[x][0], function () { return P.point(n, x); }]; }), n.state, "Status"), bySel = choice([["", "replaced by…"]].concat(later), n.by || "", "Replaced by");
    var stv = st.querySelector(".prop-v"); stv.innerHTML = ""; stv.appendChild(P.point(n)); stv.appendChild(sSel);
    var oldBy = meta.querySelector(".s-by"); if (oldBy) oldBy.remove();
    var by = el("div", "prop s-by"), byv = el("span", "prop-v");
    by.appendChild(el("span", "prop-k label faint", "Replaced by")); byv.appendChild(bySel); by.appendChild(byv); by.hidden = n.state !== "superseded";
    st.parentNode.insertBefore(by, st.nextSibling);
    function saveStatus() {
      if (sSel.value === "superseded" && !bySel.value) { by.hidden = false; bySel.focus(); return; }  /* wait for which step replaced it */
      saveField(n, { status: sSel.value === "superseded" ? "superseded by " + bySel.value : sSel.value }, state, true);
    }
    sSel.addEventListener("change", saveStatus); bySel.addEventListener("change", saveStatus);
    var ev = meta.querySelector(".s-ev"), eSel = choice(evidenceOpts(n.evidence), n.evidence || "desk analysis", "Evidence");
    var evv = ev.querySelector(".prop-v"); evv.textContent = ""; evv.appendChild(eSel);
    eSel.addEventListener("change", function () { saveField(n, { evidence: eSel.value }, state, true); });
    /* its one owner: any of the owners in Settings, or none. A minor step shows its major step's until it's given another, and
       picking that one again sets it back to following it. It saves without a reload: only colours and names change, not the tree */
    var lead = N[at[n.lead]], ov = meta.querySelector(".s-own .prop-v"), oSel = dropdown(ownerOpts(n, lead), ownerShown(n, lead), "ed-inline prop-dd", "Owner");
    ov.textContent = ""; ov.appendChild(oSel);
    oSel.addEventListener("change", function () {
      var name = ownerSaved(oSel.value, n, lead);
      saveField(n, { owner: name }, state, false, function () { P.ownerChanged(n.id, name); });
    });
    /* Plan, Act, Observe, Reflect */
    var dds = box.querySelectorAll(".paor dd");
    PAOR.forEach(function (p, i) { dds[i].textContent = ""; dds[i].appendChild(text(p[0], n[p[0]], "", true)); });
    /* the foot: what grows from this step on the left, the save state, and taking it out on the far right */
    var b = B[n.branch], foot = el("div", "s-foot"), growRow = el("div", "s-grow");
    if (!b.outs.length) growRow.appendChild(keyed(button("+ Step", function () { addForm(n, "minor"); }, "do add"), "s", "Add a minor step after " + n.id + " on " + n.branch));
    growRow.appendChild(keyed(button("+ Branch", function () { addForm(n, "major"); }, "do add"), "b", "Open a new branch from " + n.id + " with a major step"));
    if (b.base != null && b.state === "open" && !b.outs.length) growRow.appendChild(keyed(button("Merge into " + b.base, function () { mergeForm(b); }, "do"), "m", "Merge " + b.name + " back into " + b.base));
    foot.appendChild(growRow); foot.appendChild(state);
    foot.appendChild(keyed(button("\u2212 Delete step", function () { deleteStep(n); }, "do del"), "delete", "Delete " + n.id + " (it asks first)"));
    box.appendChild(foot);
  }

  /* serve.py's calls (see its docstring) */
  function local(path, body) {
    var o = { headers: { "X-Changelog": "1" } };
    if (body) { o.method = "POST"; o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(body); }
    return fetch(path, o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "serve.py answered " + r.status + "."); return j; });
    }, function () { throw new Error("Can't reach serve.py. Is it still running?"); });
  }
  function edit(req) { return local("/api/edit", req); }  /* answers { go: the point to show, label: what changed } */

  /* a form takes over the step panel until it is saved or cancelled */
  function showForm(id, title, fill, save, pick, commit) {  /* commit: [label, class] of the button that saves it */
    form = { pick: pick };
    box.innerHTML = "";
    var head = el("div", "s-head"), t = el("span", "s-title"), foot = el("div", "s-foot"), msg = el("p", "ed-msg label faint"), body = el("div");
    head.appendChild(el("span", "s-id", id)); t.appendChild(el("b", null, title)); head.appendChild(t);
    var ok = button(commit[0], function () {
      ok.disabled = true; msg.classList.remove("err"); msg.textContent = "Saving…";
      Promise.resolve().then(save).then(function (r) {  /* saved and rebuilt: reload on the changed point */
        msg.textContent = "Saved. Reloading…"; later("Saved " + r.label + " · Ctrl+Z undoes it"); reloadAt(r.go);
      }, function (e) { ok.disabled = false; msg.classList.add("err"); msg.textContent = e.message; });
    }, commit[1]);
    ok.dataset.tip = "Save · Ctrl Enter";
    var no = button("Cancel", endForm); no.dataset.tip = "Cancel · Esc";
    foot.appendChild(msg); foot.appendChild(no); foot.appendChild(ok);
    box.appendChild(head); fill(body); box.appendChild(body); box.appendChild(foot);
    box.onkeydown = function (e) {  /* Ctrl+Enter saves; Esc leaves the field first, then cancels */
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!ok.disabled) ok.click(); }
      else if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); if (e.target.closest("input, textarea")) e.target.blur(); else endForm(); }
    };
    treeSec.classList.add("has-step", "form");
    P.swapIn();
  }
  function endForm() { form = null; box.onkeydown = null; treeSec.classList.remove("form"); P.reopen(P.pinned()); }
  function fld(parent, label, ctl, cls) { var f = el("label", "ed-f" + (cls ? " " + cls : "")); f.appendChild(el("span", "label faint", label)); f.appendChild(ctl); parent.appendChild(f); return ctl; }
  function inp(v) { var i = el("input"); i.type = "text"; i.value = v || ""; return i; }
  function sel(opts, v) { return dropdown(opts, v, "ed-dd"); }
  function show(ctl, on) { ctl.parentNode.hidden = !on; }
  var statusOpts = P.STATES.map(function (s) { return [s, STATUS[s][0]]; });
  var NOBODY = "\u0000nobody";  /* the owner menu's No owner option, never a name */
  function swatchOf(name) {  /* an owner's colour, for the owner menu */
    var o = P.OWNERS.filter(function (x) { return x.name === name; })[0];
    return function () { var sw = el("span", "lane-sw"); sw.style.background = o && o.colour ? "var(--" + o.colour + ")" : "var(--unowned)"; return sw; };
  }
  /* a step's owner menu. n: the step (null for one not made yet); lead: its branch's major step, or null for a major step.
     A minor step that names no owner shows its major step's, and naming that one again leaves it following it */
  function isMinor(n, lead) { return !!lead && (!n || lead.id !== n.id); }
  function ownerOpts(n, lead) {  /* the owners from Settings, then any named that aren't among them, then No owner (for a minor step, only when its major step has none) */
    var minor = isMinor(n, lead), o = P.OWNERS.map(function (x) { return [x.name, x.name + (x.role ? " · " + x.role : ""), swatchOf(x.name)]; });
    [n && n.own, minor && lead.own].forEach(function (name) {
      if (name && !o.some(function (x) { return x[0] === name; })) o.push([name, name + " · not in Settings", swatchOf("")]);
    });
    if (!minor || !lead.own) o.push([NOBODY, "No owner", swatchOf("")]);
    return o;
  }
  function ownerShown(n, lead) { return (n && n.own) || (isMinor(n, lead) && lead.own) || NOBODY; }
  function ownerSaved(v, n, lead) { return v === NOBODY || (isMinor(n, lead) && v === lead.own) ? "" : v; }
  function evidenceOpts(v) { var o = EVID.map(function (x) { return [x[0], x[0]]; }); if (v && !o.some(function (x) { return x[0] === v; })) o.push([v, v]); return o; }
  function paorFields(body, f, n) {
    var dl = el("dl", "paor");
    PAOR.forEach(function (p) {
      var g = el("div"), dd = el("dd"), ta = el("textarea");
      ta.value = n[p[0]] || ""; ta.setAttribute("aria-label", p[1]); f[p[0]] = ta;
      ta.addEventListener("input", function () { grow(ta); }); requestAnimationFrame(function () { grow(ta); });
      g.appendChild(el("dt", "label faint", p[1])); dd.appendChild(ta); g.appendChild(dd); dl.appendChild(g);
    });
    body.appendChild(dl);
  }
  var PENDING = "Pending; test whether ";
  var VARS = S.map(function (s) { return s.variable; }).filter(function (x, i, all) { return all.indexOf(x) === i; });  /* reuse a variable's exact name so its history stays in one row */
  function val(f, k) { return f[k].type === "checkbox" ? f[k].checked : f[k].value; }

  function addForm(start, scale) {  /* a new step after start: minor stays on its branch, major opens a branch */
    var f = {}, info;
    showForm("New", scale === "major" ? "New branch" : "New step", function (body) {
      var row = el("div", "ed-row");
      f.parent = fld(row, "After · or click a point", sel(S.map(stepOpt), start.id));
      f.scale = fld(row, "Scale", sel([["minor", "Minor: stays on its branch"], ["major", "Major: opens a branch"]], scale));
      f.branch = fld(row, "New branch", inp("")); f.branch.placeholder = "e.g. rope-verbs";
      f.pillar = fld(row, "Pillar it changes", sel(PILLARS.map(function (p, i) { return [String(i + 1), (i + 1) + ". " + p]; }), "1"));
      info = el("span", "ed-f label faint"); row.appendChild(info);
      f.variable = fld(row, "Variable", inp("")); suggest(f.variable);
      f.change = fld(row, "Change", inp(""), "wide");
      f.evidence = fld(row, "Evidence", sel(evidenceOpts(), "desk analysis"));
      f.status = fld(row, "Status", sel(statusOpts.filter(function (o) { return o[0] !== "superseded"; }), "open"));
      f.owner = fld(row, "Owner", sel([[NOBODY, "No owner"]], NOBODY)); f.ownerFor = null;  /* made again for each place it goes, in sync() */
      f.sup = el("input"); f.sup.type = "checkbox"; fld(row, "", f.sup, "check");
      function sync() {
        var major = f.scale.value === "major", p = N[at[f.parent.value]], b = B[p.branch];
        show(f.branch, major); show(f.pillar, major && PILLARS.length > 0); info.hidden = major;
        var lead = major ? null : N[at[p.lead]], key = major ? "major" : lead.id;  /* its owner menu: a minor step's starts from its major step's owner, a new branch's from the step it follows' */
        if (f.ownerFor !== key) {
          var nd = dropdown(ownerOpts(null, lead), major ? (p.owner || NOBODY) : ownerShown(null, lead), "ed-dd", "Owner");
          f.owner.replaceWith(nd); f.owner = nd; f.ownerFor = key;
        }
        show(f.owner, P.OWNERS.length > 0);
        info.textContent = b.outs.length ? p.branch + " is merged: make it major" : "Stays on " + p.branch;
        var old = S.filter(function (s) { return s.variable === f.variable.value.trim() && s.state === "kept"; }).pop();
        f.sup.dataset.id = old ? old.id : ""; f.sup.checked = f.sup.checked && !!old; show(f.sup, !!old);
        if (old) f.sup.parentNode.firstChild.textContent = "This replaces " + old.id + ": mark it superseded";
      }
      [f.parent, f.scale, f.variable].forEach(function (c) { c.addEventListener("input", sync); c.addEventListener("change", sync); });
      f.sync = sync; sync();
      body.appendChild(row); paorFields(body, f, { observe: "Not tested yet.", reflect: PENDING });  /* the Guide: an open step's Reflect is the test to run */
    }, function () {
      var p = N[at[val(f, "parent")]], major = val(f, "scale") === "major", pillar = +val(f, "pillar");
      if (!major && B[p.branch].outs.length) throw new Error(p.branch + " is merged, so a minor step can't continue it. Make it major.");
      if (!val(f, "plan").trim()) throw new Error("Write the Plan: what to change and why.");
      if (val(f, "status") === "open" && val(f, "reflect").trim() === PENDING.trim()) throw new Error("Finish the Reflect: what test would settle this step?");
      var plan = major && PILLARS[pillar - 1] ? "Pillar " + pillar + " (" + PILLARS[pillar - 1].toLowerCase() + "): " + val(f, "plan").trim() : val(f, "plan");
      return edit({ op: "add", supersedes: val(f, "sup") ? f.sup.dataset.id : "", step: { parent: p.id, scale: val(f, "scale"), branch: major ? val(f, "branch") : "",
        variable: val(f, "variable"), change: val(f, "change"), evidence: val(f, "evidence"), status: val(f, "status"), owner: ownerSaved(val(f, "owner"), null, major ? null : N[at[p.lead]]),
        plan: plan, act: val(f, "act"), observe: val(f, "observe"), reflect: val(f, "reflect") } });
    }, function (n) { if (n.kind === "step") { f.parent.value = n.id; f.sync(); } }, [scale === "major" ? "+ Add branch" : "+ Add step", "do add"]);
  }

  /* ── the page's own controls, so nothing in the editor is the browser's: a dropdown, type-ahead, and a confirmation ──
     One list serves every dropdown and every type-ahead: it opens under its owner, focus stays on the owner, and
     ↑ ↓ Enter Esc work as in a <select>. */
  var menuEl = el("div", "menu"), menuFor = null, menuItems = [], menuAt = -1, menuN = 0;
  menuEl.setAttribute("role", "listbox"); menuEl.setAttribute("popover", "manual"); menuEl.id = "ed-menu"; document.body.appendChild(menuEl);
  var menuAll = [], menuPick = null, menuQ = "";
  function menuOpen(owner, opts, pick) {  /* opts: [[value, text, icon(), class]]; pick(value) once one is chosen */
    if (!opts.length) return menuClose();
    if (menuFor && menuFor !== owner) menuClose();
    if (menuFor !== owner) menuQ = "";
    menuFor = owner; menuAll = opts; menuPick = pick;
    menuEl.className = "menu" + (owner.classList.contains("label") ? " label" : "");
    if (!menuEl.matches(":popover-open")) menuEl.showPopover();
    owner.setAttribute("aria-expanded", "true"); owner.setAttribute("aria-controls", menuEl.id);
    menuRender();
  }
  function searchable() { return menuAll.length > 7 && menuFor.tagName !== "INPUT"; }  /* a long list filters as you type (a type-ahead field filters itself) */
  function menuRender() {
    var owner = menuFor, q = menuQ.toLowerCase(), shown = menuAll.filter(function (o) { return !q || o[1].toLowerCase().indexOf(q) >= 0 || String(o[0]).toLowerCase().indexOf(q) >= 0; });
    menuEl.innerHTML = "";
    if (searchable()) menuEl.appendChild(el("div", "m-q" + (q ? "" : " faint"), q ? menuQ : "Type to search"));
    if (!shown.length) menuEl.appendChild(el("div", "m-none faint", "Nothing matches"));
    menuItems = shown.map(function (o, i) {
      var it = el("div", "mi" + (o[3] ? " " + o[3] : ""));
      if (o[2]) it.appendChild(o[2]());
      it.appendChild(el("span", null, o[1]));
      it.id = "mi-" + (++menuN); it.setAttribute("role", "option"); it.setAttribute("aria-selected", String(owner.picked ? owner.picked(o[0]) : o[0] === owner.value));
      it.addEventListener("pointerdown", function (e) { e.preventDefault(); });  /* focus stays on the owner */
      it.addEventListener("pointermove", function () { menuMove(i); });
      it.addEventListener("click", function () { if (!owner.multi) menuClose(); menuPick(o[0]); });  /* a multi-pick list stays open */
      menuEl.appendChild(it); return it;
    });
    var r = owner.getBoundingClientRect(), below = window.innerHeight - r.bottom - 12;
    menuEl.style.maxHeight = ""; menuEl.style.minWidth = Math.max(r.width, 120) + "px";
    menuEl.style.left = Math.max(8, Math.min(r.left, window.innerWidth - menuEl.offsetWidth - 8)) + "px";
    var up = below < Math.min(menuEl.offsetHeight, 240) && r.top > below;  /* flip above when there's no room under it */
    menuEl.style.maxHeight = Math.max(120, (up ? r.top : window.innerHeight - r.bottom) - 16) + "px";
    menuEl.style.top = (up ? r.top - 4 - menuEl.offsetHeight : r.bottom + 4) + "px";
    menuAt = -1;
    menuMove(Math.max(0, shown.findIndex(function (o) { return o[0] === owner.value; })));
  }
  function menuMove(i) {
    if (menuItems[menuAt]) menuItems[menuAt].classList.remove("act");
    menuAt = i; var it = menuItems[i]; if (!it) return;
    it.classList.add("act"); it.scrollIntoView({ block: "nearest" }); menuFor.setAttribute("aria-activedescendant", it.id);
  }
  function menuClose() {
    if (!menuFor) return;
    if (menuEl.matches(":popover-open")) menuEl.hidePopover();
    var was = menuFor;
    menuFor.setAttribute("aria-expanded", "false"); menuFor.removeAttribute("aria-activedescendant");
    menuFor = null; menuItems = []; menuAt = -1;
    if (was.onMenuClose) was.onMenuClose();
  }
  function menuKey(e, owner) {  /* the open list's keys; true if the key was its */
    if (menuFor !== owner) return false;
    var k = e.key, n = menuItems.length;
    if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); menuMove((menuAt + (k === "ArrowDown" ? 1 : n - 1)) % n); return true; }
    if (k === "Enter" && menuItems[menuAt]) { e.preventDefault(); menuItems[menuAt].click(); return true; }
    if (k === "Escape") { e.preventDefault(); e.stopPropagation(); menuClose(); return true; }  /* closes the list, not the step */
    if (k === "Tab") menuClose();
    if (searchable() && !e.ctrlKey && !e.metaKey && !e.altKey && (k.length === 1 || k === "Backspace")) {  /* type to filter */
      e.preventDefault(); menuQ = k === "Backspace" ? menuQ.slice(0, -1) : menuQ + k; menuRender(); return true;
    }
    return false;
  }
  document.addEventListener("pointerdown", function (e) { if (menuFor && !menuEl.contains(e.target) && !menuFor.contains(e.target)) menuClose(); });
  window.addEventListener("resize", menuClose);
  window.addEventListener("scroll", function (e) { if (e.target !== menuEl) menuClose(); }, { passive: true, capture: true });

  function dropdown(opts, value, cls, name) {  /* stands in for a <select>: .value, and "input" / "change" events when picked */
    var b = el("button", "dd " + (cls || "")), shown = el("span", "dd-v"), cur = value;
    b.type = "button"; b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
    b.appendChild(shown); b.appendChild(el("span", "dd-c", "\u2304"));  /* ⌄, Allo's own */
    function show() {
      var o = opts.filter(function (x) { return x[0] === cur; })[0], text = o ? o[1] : cur;
      shown.textContent = text; if (name) b.setAttribute("aria-label", name + ": " + text);
    }
    function pick(v) { if (v === cur) return; cur = v; show(); b.dispatchEvent(new Event("input")); b.dispatchEvent(new Event("change")); }
    Object.defineProperty(b, "value", { get: function () { return cur; }, set: function (v) { cur = v; show(); } });
    var listed = opts.filter(function (o) { return o[0] !== ""; });  /* a "" option is only the button's label, e.g. + Assign note: never listed */
    b.addEventListener("click", function () { if (menuFor === b) menuClose(); else menuOpen(b, listed, pick); });
    b.addEventListener("keydown", function (e) {
      if (menuKey(e, b)) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); menuOpen(b, listed, pick); }
      else if (listed.length > 7 && e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) { menuOpen(b, listed, pick); menuKey(e, b); }  /* typing on a long list opens it, filtered */
    });
    b.addEventListener("blur", menuClose);
    show(); return b;
  }
  function suggest(input, list) {  /* type-ahead from the variables named so far (or list) */
    input.setAttribute("autocomplete", "off");
    function open() {
      var q = input.value.trim().toLowerCase();
      menuOpen(input, (list || VARS).filter(function (v) { return v.toLowerCase().indexOf(q) >= 0 && v !== input.value; }).slice(0, 8).map(function (v) { return [v, v]; }),
        function (v) { input.value = v; input.dispatchEvent(new Event("input")); input.dispatchEvent(new Event("change")); });
    }
    input.addEventListener("input", function (e) { if (e.isTrusted) open(); });
    input.addEventListener("keydown", function (e) { if (!menuKey(e, input) && e.key === "ArrowDown") { e.preventDefault(); open(); } });
    input.addEventListener("blur", menuClose);
  }
  function ask(title, text, yes, cls) { return choose(title, text, yes ? [[yes, cls || "do", true]] : []); }  /* the page's confirmation: resolves true only if yes is chosen; with no yes it just informs */
  function choose(title, text, picks, field, no) {  /* the page's own dialog: picks [[label, class, value]] after Cancel (or no); resolves the value picked, else false. Enter in field picks the first */
    return new Promise(function (done) {
      var d = el("dialog", "ask"), row = el("div", "ask-row"), said = false;
      d.setAttribute("aria-label", title);
      d.appendChild(el("h2", "label", title)); d.appendChild(el("p", null, text));
      if (field) d.appendChild(field);
      no = button(no || (picks.length ? "Cancel" : "Close"), function () { d.close(); });
      row.appendChild(no);
      picks.forEach(function (x) { row.appendChild(button(x[0], function () { said = x[2]; d.close(); }, x[1])); });
      d.appendChild(row);
      d.addEventListener("keydown", function (e) {
        if (e.key === "Escape") e.stopPropagation();  /* Esc closes this, not the step under it */
        if (e.key === "Enter" && field && e.target.matches("input[type=text]") && field.contains(e.target)) { e.preventDefault(); said = picks[0][2]; d.close(); }
      });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });  /* a click on the veil around it */
      d.addEventListener("close", function () { d.remove(); done(said); });
      document.body.appendChild(d); d.showModal(); ((field && (field.matches("input") ? field : field.querySelector("input[type=text]"))) || no).focus();
    });
  }

  function deleteStep(n) {  /* asks first; refuses, with the reason, while anything still depends on the step */
    var after = S.filter(function (s) { return s.parents.indexOf(n.id) >= 0; }).map(function (s) { return s.id; });
    var replaced = S.filter(function (s) { return s.by === n.id; }).map(function (s) { return s.id; }), notes = n.notes || [];
    var why = after.length ? after.join(", ") + (after.length > 1 ? " build" : " builds") + " on " + n.id + ". Delete " + (after.length > 1 ? "them" : "it") + " first."
      : replaced.length ? replaced.join(", ") + " " + (replaced.length > 1 ? "say they were" : "says it was") + " superseded by " + n.id + ". Change that status first."
      : notes.length ? notes.map(function (k) { return (NOTES[k] || {}).title || k; }).join(", ") + " " + (notes.length > 1 ? "are" : "is") + " assigned to " + n.id + ". Unassign " + (notes.length > 1 ? "them" : "it") + " in the step's Notes list first." : "";
    if (why) return ask("Can't delete " + n.id + " yet", why);
    ask("Delete " + n.id + "?", n.variable + ": " + n.change + ". The step comes out of the note, with its Plan, Act, Observe and Reflect. Ctrl+Z brings it back.", "\u2212 Delete step", "do del").then(function (yes) {
      if (!yes) return;
      P.blurPanel();
      saving = saving.then(function () { return edit({ op: "delete", id: n.id }); }).then(function (r) {
        later("Deleted " + n.id + " · Ctrl+Z undoes it"); reloadAt(r.go);
      }, function (e) { toast(e.message); });
    });
  }

  /* a step's images: × takes one off (its file stays in images/, so Ctrl+Z can put it back), + Assign image picks one already
     in images/, + New image (or a file dropped on the step) copies one in from this computer. The caption is typed in place in the
     enlarged image. serve.py writes the step's ![caption](images/…) lines. */
  var ASSETS = P.data.images || [], USED = {}, NEW = "\u0000new";  /* NEW: the + New … option of an + Assign menu, never a file or a note */
  var imageIc = function () { return el("span", "n-ic glyph", "\u25A1"); };  /* □, the tree's image */
  S.forEach(function (s) { (s.images || []).forEach(function (im) { USED[im.src] = USED[im.src] || im.caption; }); });
  function fileName(src) { return src.replace(/^.*\//, ""); }
  var MAXPX = 2000;  /* an image's longest side once added: enough for any screen, and keeps git and the page small */
  function shrink(file) {  /* the image as it is sent: a big photo scaled down and saved as WebP (or as it was, if the browser can't); SVG and GIF untouched */
    function send(blob, name) {
      return new Promise(function (ok, no) {
        if (blob.size > 24 * 1024 * 1024) return no(new Error(file.name + " is over 24 MB even made smaller: make it smaller first."));
        var rd = new FileReader();
        rd.onload = function () { ok({ name: name, data: String(rd.result).split(",")[1] || "" }); };
        rd.onerror = function () { no(new Error("Couldn't read " + file.name + ".")); };
        rd.readAsDataURL(blob);
      });
    }
    if (!/^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(file.type)) return Promise.reject(new Error(file.name + " isn't an image the page can show (png, jpg, gif, webp, svg)."));
    if (/gif|svg/.test(file.type) || !window.createImageBitmap) return send(file, file.name);
    return createImageBitmap(file).then(function (bm) {
      var k = Math.min(1, MAXPX / Math.max(bm.width, bm.height));
      if (k === 1 && file.size < 1024 * 1024) { bm.close(); return send(file, file.name); }  /* small already */
      var c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height); bm.close();
      return new Promise(function (ok) { c.toBlob(ok, "image/webp", 0.85); }).then(function (b) {
        if (!b || b.type !== "image/webp" || (k === 1 && b.size >= file.size)) return send(file, file.name);  /* no WebP here, or no gain */
        return send(b, file.name.replace(/\.[^.]*$/, "") + ".webp");
      });
    }, function () { return send(file, file.name); });
  }
  function imageEdit(req, done) {
    P.blurPanel();
    saving = saving.then(function () { return edit(req); }).then(function (r) { later(done + " · Ctrl+Z undoes it"); reloadAt(r.go); }, function (e) { toast(e.message); });
  }
  function imageTools(n) {
    var row = box.querySelector(".s-row");
    if (!row) return;
    var side = row.querySelector(".s-side") || row.appendChild(el("div", "s-side")), ims = side.querySelector(".ims");
    if (!ims) { ims = el("div", "ims"); ims.appendChild(el("div", "label faint", "Images")); side.insertBefore(ims, side.querySelector(".notes")); }
    ims.querySelectorAll(".thumbs a").forEach(function (a) {
      var w = el("span", "th-w"), src = a.dataset.src;
      a.parentNode.insertBefore(w, a); w.appendChild(a);
      var x = button("×", function () { imageEdit({ op: "image-unassign", step: n.id, src: src }, "Took " + fileName(src) + " off " + n.id); }, "inl n-x");
      x.dataset.tip = "Take it off " + n.id + " (the file stays)"; x.setAttribute("aria-label", "Take " + fileName(src) + " off " + n.id); w.appendChild(x);
    });
    var on = (n.images || []).map(function (im) { return im.src; }), tools = ims.appendChild(el("div", "n-tools"));
    var free = ASSETS.filter(function (src) { return on.indexOf(src) < 0; })
      .sort(function (a, b) { return (USED[a] != null) - (USED[b] != null) || a.localeCompare(b); })  /* ones no step shows yet first */
      .map(function (src) { return [src, fileName(src) + (USED[src] != null ? "" : " · not used"), function () { var i = el("img", "mi-img"); i.src = src; i.alt = ""; return i; }]; });
    var pick = el("input"); pick.type = "file"; pick.accept = "image/png,image/jpeg,image/gif,image/webp,image/svg+xml"; pick.hidden = true;
    pick.addEventListener("change", function () { if (pick.files[0]) addImage(n, pick.files[0]); pick.value = ""; });
    var dd = keyed(dropdown([["", "+ Assign image"], [NEW, "+ New image", imageIc, "add"]].concat(free), "", "do add", "Assign an image to " + n.id), "g", "Assign an image to " + n.id);
    dd.addEventListener("change", function () {
      var v = dd.value; dd.value = "";
      if (v === NEW) pick.click();  /* this computer's file picker (or drop a file on the step) */
      else if (v) imageEdit({ op: "image-assign", step: n.id, src: v, caption: USED[v] || "" }, "Added " + fileName(v) + " to " + n.id);
    });
    tools.appendChild(pick); tools.appendChild(dd);
  }
  function addImage(n, file) {  /* the file picked or dropped: a preview and its caption, then serve.py copies it into images/, named by its caption */
    if (!/^image\//.test(file.type)) return toast(file.name + " isn't an image.");
    var url = URL.createObjectURL(file), f = el("div", "im-add"), img = el("img"), cap = el("input", "ask-in");
    img.src = url; img.alt = ""; cap.type = "text"; cap.placeholder = "Caption, e.g. Meeting other players"; cap.setAttribute("aria-label", "Caption");
    f.appendChild(img); f.appendChild(cap);
    choose("Add an image to " + n.id, file.name + " is copied into Changelog/images/ (a big photo made smaller) and shown on the step.", [["+ Add image", "do add", true]], f).then(function (yes) {
      URL.revokeObjectURL(url);
      if (!yes) return;
      shrink(file).then(function (sent) { imageEdit({ op: "image-add", step: n.id, caption: cap.value, file: sent }, "Added an image to " + n.id); }, function (e) { toast(e.message); });
    });
  }
  /* an image file dropped anywhere on an open step */
  function files(e) { return editable && !form && P.current() && P.current().kind === "step" && e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, "Files") >= 0; }
  box.addEventListener("dragover", function (e) { if (files(e)) { e.preventDefault(); box.classList.add("drop"); } });
  box.addEventListener("dragleave", function (e) { if (!box.contains(e.relatedTarget)) box.classList.remove("drop"); });
  box.addEventListener("drop", function (e) {
    box.classList.remove("drop");
    if (!files(e)) return;
    e.preventDefault();
    if (e.dataTransfer.files[0]) addImage(P.current(), e.dataTransfer.files[0]);
  });
  /* the enlarged image: its caption typed in place, saved when you leave it (or on Enter), like a step's fields */
  var capEd = null;
  P.ext.image = function (im) {
    capEd = null;
    if (!editable || !im.step) return;
    var f = el("input", "ed-inline lb-keep"); f.type = "text"; f.value = im.caption; f.placeholder = "Caption"; f.setAttribute("aria-label", "Caption");
    P.lbCap.textContent = ""; P.lbCap.appendChild(f);
    var sent = im.caption, ed = capEd = { save: save };  /* sent: the caption last saved, so leaving and closing save it once */
    function save() {
      if (f.value === sent) return;
      var v = sent = f.value;
      saving = saving.then(function () { return edit({ op: "image-caption", step: im.step, src: im.src, caption: v }); }).then(function (r) {
        im.caption = v.replace(/[\[\]]/g, ""); toast("Saved " + r.label + " · Ctrl+Z undoes it");
        var n = P.current(); if (n && n.id === im.step) P.reopen(n);  /* the thumbnail's tooltip */
      }, function (e) { toast(e.message); });
    }
    f.addEventListener("change", save);
    f.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); f.blur(); } });
  };

  /* notes: assigned to a step, or taken off it, from the step's panel or the Notes tab. serve.py rewrites the note's steps: line. */
  function assignNote(k, sid, on, go) {
    P.blurPanel();
    saving = saving.then(function () { return edit({ op: on ? "assign" : "unassign", note: k, step: sid }); }).then(function (r) {
      later((on ? "Assigned " : "Unassigned ") + NOTES[k].title + (on ? " to " : " from ") + sid + " · Ctrl+Z undoes it"); reloadAt(go);
    }, function (e) { toast(e.message); });
  }
  function unassignButton(k, sid, go) {
    var x = button("\u00D7", function () { assignNote(k, sid, false, go); }, "inl n-x");  /* × */
    x.dataset.tip = "Unassign from " + sid; x.setAttribute("aria-label", "Unassign " + NOTES[k].title + " from " + sid);
    return x;
  }
  function noteTools(n) {  /* the step panel's Notes list: × takes a note off, the menu under it assigns another */
    var row = box.querySelector(".s-row");
    if (!row) return;
    var side = row.querySelector(".s-side") || row.appendChild(el("div", "s-side")), ns = side.querySelector(".notes");
    if (!ns) { ns = side.appendChild(el("div", "notes")); ns.appendChild(el("div", "label faint", "Notes")); ns.appendChild(el("ul")); }
    ns.querySelectorAll("li[data-note]").forEach(function (li) { li.appendChild(unassignButton(li.dataset.note, n.id, n.id)); });
    var free = Object.keys(NOTES).filter(function (k) { return (n.notes || []).indexOf(k) < 0; })
      .sort(function (a, b) { return NOTES[a].steps.length - NOTES[b].steps.length || NOTES[a].title.localeCompare(NOTES[b].title); })  /* unassigned ones first */
      .map(function (k) { return [k, NOTES[k].title + (NOTES[k].steps.length ? "" : " · not assigned"), noteIc]; });
    var tools = ns.appendChild(el("div", "n-tools"));
    var dd = keyed(dropdown([["", "+ Assign note"], [NEW, "+ New note", noteIc, "add"]].concat(free), "", "do add", "Assign a note to " + n.id), "a", "Assign a note to " + n.id);
    dd.addEventListener("change", function () {
      var v = dd.value; dd.value = "";
      if (v === NEW) newNote(n.id); else if (v) assignNote(v, n.id, true, n.id);
    });
    tools.appendChild(dd);
  }
  function notesTab() {  /* + Note in the head: a blank note, not assigned yet (a note is assigned from a step, or from its own Steps) */
    var head = document.querySelector("#notes .sheet-head");
    if (head) head.insertBefore(button("+ Note", function () { newNote(""); }, "do add"), head.querySelector(".open-f, [data-close]"));
  }

  /* a note opened while serve.py runs is typed into in place, and saves as you type (a moment after you stop, and on close),
     like a step's fields. On top: its title (its file name: changing it renames the file and its [[links]]), its steps, and the
     pillars and status the page works out from them. Its markdown is formatted as it is typed (note-editor.js, loaded on first use);
     an image pasted or dropped into it is copied into the note's assets/. Closing it reloads the page only if its steps changed. */
  var noteEd = null;  /* { k, meta: { steps }, view, base: the state last saved, sent: the state last sent, session, timer, failed } */
  function noteState(ed) { return JSON.stringify([ed.meta, ed.view.state.doc.toString()]); }
  function noteDirty() { return !!(noteEd && noteEd.view) && noteState(noteEd) !== noteEd.base; }
  var editorJs = null;
  function loadEditor() {
    return editorJs = editorJs || new Promise(function (ok, no) {
      var s = el("script"); s.src = "assets/note-editor.js"; s.onload = ok;
      s.onerror = function () { editorJs = null; no(new Error("Couldn't load assets/note-editor.js.")); };
      document.head.appendChild(s);
    });
  }
  function listed(v) { return Array.isArray(v) ? v : String(v || "").replace(/^\[|\]$/g, "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); }
  P.ext.note = function (o, k) {
    if (noteEd && noteEd.view) noteEd.view.destroy();
    noteEd = null; P.lbNote.classList.remove("editing");
    if (!editable || NOTES[k] !== o) return;  /* a pillar shows only its part of the pillars note: open the file for that */
    var ed = noteEd = { k: k, meta: null, view: null, base: "", sent: "", session: k + "@" + Date.now(), timer: 0, failed: null, steps: JSON.stringify(o.steps), save: save };
    var msg = el("span", "label faint");
    P.lbTools.insertBefore(msg, P.lbTools.firstChild);
    Promise.all([local("/api/note?path=" + encodeURIComponent(k)), loadEditor()]).then(function (r) {
      if (noteEd !== ed) return;
      ed.meta = { steps: listed(r[0].meta.steps) };
      P.lbNote.innerHTML = ""; P.lbNote.classList.add("editing");
      P.lbNote.appendChild(noteHead(ed, o, changed));
      var up = (FILES.page || "Changelog").split("/").map(function () { return "../"; }).join("");  /* images are relative to the note, the page is elsewhere */
      ed.view = window.NoteEditor(P.lbNote.appendChild(el("div", "note-body")), r[0].body, {
        base: up + k.replace(/[^/]*$/, ""), label: o.title + ": its text", change: changed, save: save,
        image: function (file) {  /* pasted or dropped in: into the note's assets/, then linked where it landed */
          return shrink(file).then(function (sent) { return local("/api/edit", { op: "note-image", note: k, file: sent }); })
            .then(function (r) { toast("Added " + r.src + " to " + o.title); return r.src; }, function (e) { toast(e.message); return null; });
        }
      });
      ed.base = ed.sent = noteState(ed);
      ed.view.focus();
    }, function (e) { msg.className = "label err"; msg.textContent = e.message; });
    function changed() { clearTimeout(ed.timer); ed.timer = setTimeout(save, 800); }
    function save() {  /* now; resolves once saved (or refused) */
      clearTimeout(ed.timer);
      if (!ed.view) return saving;
      var state = noteState(ed);
      if (state === ed.sent) return saving;
      var meta = JSON.parse(JSON.stringify(ed.meta)), body = ed.view.state.doc.toString();
      ed.sent = state; msg.className = "label faint"; msg.textContent = "Saving…";
      return saving = saving.then(function () { return edit({ op: "note", note: k, meta: meta, body: body, session: ed.session }); }).then(function (r) {
        ed.base = state; ed.failed = null;
        if (r.note) Object.assign(o, r.note);  /* the page shows the note as built, without a reload */
        if (ed.derived) ed.derived();
        if (noteEd === ed) msg.textContent = "Saved";
      }, function (e) {
        ed.sent = ""; ed.failed = e.message;  /* the next change, or closing, tries again */
        msg.className = "label err"; msg.textContent = e.message;
        if (noteEd !== ed) toast("Not saved: " + e.message);
      });
    }
  };
  function noteHead(ed, o, changed) {  /* the note's title and properties, as a step's panel shows a step: its name, then its properties in one row */
    var m = ed.meta, head = el("div", "n-head"), name = el("div", "s-head"), props = el("div", "props");
    var title = el("input", "ed-inline n-title"); title.type = "text"; title.value = o.title; title.placeholder = "Title"; title.setAttribute("aria-label", "Title (its file name)");
    title.dataset.tip = "Its file name: changing it renames the file, and the [[links]] to it";
    title.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ed.view.focus(); } });
    title.addEventListener("change", function () {
      var t = title.value.trim();
      if (!t || t === o.title) { title.value = o.title; return; }
      ed.save().then(function () { return edit({ op: "rename", note: ed.k, title: t }); }).then(function (r) {
        if (ed.view) ed.base = ed.sent = noteState(ed);  /* saved above: nothing left to save on the way out */
        try { sessionStorage.setItem(REOPEN, r.file); } catch (e) {}
        later("Renamed it " + r.file + " · Ctrl+Z undoes it"); location.reload();
      }, function (e) { title.value = o.title; toast(e.message); });
    });
    name.appendChild(noteIc()); name.appendChild(title); head.appendChild(name);
    function prop(key, tip) { var p = el("div", "prop"), v = el("span", "prop-v"); p.appendChild(el("span", "prop-k label faint", key)); p.appendChild(v); if (tip) p.dataset.tip = tip; props.appendChild(p); return v; }
    /* Steps: what it is assigned to, each with × to take it off, and a menu to assign another */
    var sv = prop("Steps"), all = S.map(stepOpt);
    function draw() {
      sv.innerHTML = "";
      m.steps.forEach(function (id) {
        var c = el("span", "n-step"), s = N[at[id]];
        if (s) c.appendChild(P.point(s)); c.appendChild(el("span", "ref-id", id));
        var off = button("×", function () { m.steps = m.steps.filter(function (y) { return y !== id; }); draw(); changed(); }, "inl n-x");
        off.setAttribute("aria-label", "Take it off " + id); off.dataset.tip = "Take it off " + id; c.appendChild(off); sv.appendChild(c);
      });
      if (!m.steps.length) sv.appendChild(el("span", "faint", "None"));
      var free = all.filter(function (x) { return m.steps.indexOf(x[0]) < 0; });
      if (!free.length) return;
      var dd = dropdown([["", "+ Assign"]].concat(free), "", "inl add label n-add", "Assign it to a step");
      dd.addEventListener("change", function () {
        if (!dd.value) return;
        m.steps = m.steps.concat(dd.value).sort(function (a, b) { return at[a] - at[b]; });
        draw(); changed(); var again = sv.querySelector(".n-add"); if (again) again.focus();
      });
      sv.appendChild(dd);
    }
    draw();
    /* Pillars and Status: worked out by the page from the note's text and its steps, shown as of the last save */
    var PL = P.data.pillars || [], pv = prop("Pillars", "The pillars its text names (P1, Pillar 2…) and its steps' Plans name"),
      stv = prop("Status", "From its steps: in use (on a kept step), under test (on open ones), dropped, or an idea (on none)");
    ed.derived = function () {
      pv.innerHTML = "";
      o.pillars.forEach(function (key) {
        var i = PL.findIndex(function (p) { return p.key === key; });
        if (i >= 0) { var c = el("span", "n-step p-n", "P" + (i + 1)); c.dataset.tip = PL[i].name; pv.appendChild(c); }
      });
      if (!o.pillars.length) pv.appendChild(el("span", "faint", "None"));
      stv.textContent = o.status;
    };
    ed.derived();
    head.appendChild(props);
    return head;
  }
  P.ext.leave = function () {  /* the note closes, saving what is left to save; if its steps changed, the page reloads to show them on the tree */
    if (capEd) { capEd.save(); capEd = null; }  /* a caption saves as you leave it, closing included */
    if (!noteEd) return true;
    var ed = noteEd;
    if (ed.failed && noteDirty()) {  /* the last save was refused: closing now would lose the changes */
      setTimeout(function () {  /* after the Esc that asked, or it would close this dialog too */
        choose("Not saved", ed.failed, [["Discard changes", "do del", "discard"]], null, "Keep editing").then(function (v) {
          if (v === "discard") { ed.failed = null; ed.base = noteState(ed); P.hideNote(); } else ed.view.focus();
        });
      }, 0);
      return false;
    }
    var left = noteDirty() ? ed.save() : saving;
    if (ed.view) ed.view.destroy();
    noteEd = null; P.lbNote.classList.remove("editing");
    left.then(function () { if (!ed.failed && JSON.stringify(ed.meta && ed.meta.steps) !== ed.steps) { later("Saved " + ed.k); location.reload(); } });
    return true;
  };
  document.addEventListener("keydown", function (e) {  /* Ctrl+S with a note open, wherever the focus is: saves now (it saves as you type anyway) */
    if (noteEd && !e.defaultPrevented && (e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); noteEd.save(); }
  });
  window.addEventListener("beforeunload", function (e) { if (noteDirty()) { noteEd.save(); e.preventDefault(); e.returnValue = ""; } });
  function newNote(sid) {  /* a blank note in Notes/, named by the title typed, then straight into its editor */
    var t = el("input", "ask-in"); t.type = "text"; t.placeholder = "Title, e.g. Patch the rig"; t.setAttribute("aria-label", "Title");
    choose("New note", "A blank note in Notes/" + (sid ? ", assigned to " + sid : ", not assigned yet") + ". Its title is also its file name.", [["+ Create note", "do add", true]], t).then(function (yes) {
      if (!yes) return;
      P.blurPanel();
      saving = saving.then(function () { return edit({ op: "new-note", title: t.value, step: sid }); }).then(function (r) {
        try { sessionStorage.setItem(REOPEN, r.file); } catch (e) {}
        later("Made " + r.file + " · Ctrl+Z undoes it"); reloadAt(r.go);
      }, function (e) { toast(e.message); });
    });
  }

  /* the Settings tab's owners: a name and role are typed into in place and save when you leave them (a new name is written onto
     their steps too); × removes one, once no step names them; + Owner adds one. serve.py rewrites Settings.md's Owners table. */
  function ownerEdit(req, done) {
    saving = saving.then(function () { return edit(req); }).then(function (r) { later(done + " · Ctrl+Z undoes it"); reloadAt(r.go); }, function (e) { toast(e.message); });
  }
  function settingsTab() {
    var head = document.querySelector("#settings-panel .sheet-head");
    head.insertBefore(button("+ Owner", addOwner, "do add"), head.querySelector(".open-f, [data-close]"));
    document.querySelectorAll("#owner-rows tr[data-owner]").forEach(function (tr) {
      var name = tr.dataset.owner, o = P.OWNERS.filter(function (x) { return x.name === name; })[0];
      var nIn = el("input", "ed-inline"), rIn = el("input", "ed-inline"), nc = tr.querySelector(".o-name"), rc = tr.querySelector(".o-role");
      nIn.type = rIn.type = "text"; nIn.value = o.name; rIn.value = o.role; rIn.placeholder = "Role, e.g. Game design";
      nIn.setAttribute("aria-label", "Name"); rIn.setAttribute("aria-label", "Role of " + o.name);
      nIn.dataset.tip = "Renaming them renames them on their steps too";
      function save() {
        if (nIn.value.trim() === o.name && rIn.value.trim() === o.role) return;
        ownerEdit({ op: "owner-edit", name: o.name, to: nIn.value, role: rIn.value }, nIn.value.trim() !== o.name ? "Renamed " + o.name + " to " + nIn.value.trim() : "Saved " + o.name + "'s role");
      }
      [nIn, rIn].forEach(function (i) {
        i.addEventListener("change", save);
        i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); i.blur(); } });
      });
      nc.textContent = ""; nc.appendChild(nIn); rc.textContent = ""; rc.classList.remove("faint"); rc.appendChild(rIn);
      var cc = tr.querySelector(".o-col"), col = dropdown(P.COLOURS.map(function (c) {  /* each colour, with who else has it */
        var also = P.OWNERS.filter(function (x) { return x.colour === c && x.name !== o.name; }).map(function (x) { return x.name; });
        return [c, c + (also.length ? " · " + also.join(", ") : ""), function () { var sw = el("span", "lane-sw"); sw.style.background = "var(--" + c + ")"; return sw; }];
      }), o.colour, "ed-dd o-dd", "Colour of " + o.name);
      col.dataset.tip = "Their branches' lines and points";
      col.addEventListener("change", function () { ownerEdit({ op: "owner-edit", name: o.name, colour: col.value }, "Gave " + o.name + " " + col.value); });
      var sw0 = cc.querySelector(".lane-sw"); cc.textContent = ""; cc.appendChild(sw0); cc.appendChild(col);
      var x = button("\u00D7", function () { removeOwner(o); }, "inl n-x"); x.dataset.tip = "Remove " + o.name; x.setAttribute("aria-label", "Remove " + o.name);
      tr.querySelector(".n-steps").appendChild(x);
    });
  }
  function removeOwner(o) {  /* refused, with the reason, while a step names them */
    var theirs = S.filter(function (s) { return s.own === o.name; }).map(function (s) { return s.id; });
    if (theirs.length) return ask("Can't remove " + o.name + " yet", o.name + " owns " + theirs.join(", ") + ". Take them off " + (theirs.length > 1 ? "those steps" : "it") + " first.");
    ownerEdit({ op: "owner-delete", name: o.name }, "Removed " + o.name);
  }
  function addOwner() {
    var f = el("div", "own-add"), name = el("input", "ask-in"), role = el("input", "ask-in");
    name.type = role.type = "text"; name.placeholder = "Name, e.g. Thibaud"; role.placeholder = "Role, e.g. Concept art (optional)";
    name.setAttribute("aria-label", "Name"); role.setAttribute("aria-label", "Role");
    f.appendChild(name); f.appendChild(role);
    choose("New owner", "Someone who can own a branch. They are added to the Owners table in " + (FILES.settings || "Changelog/Settings.md") + ".", [["+ Add owner", "do add", true]], f).then(function (yes) {
      if (yes) ownerEdit({ op: "owner-add", name: name.value, role: role.value }, "Added " + name.value.trim());
    });
  }

  function mergeForm(b) {  /* merging says the branch's design is confirmed: its open steps are marked kept on the way */
    var what, still = S.filter(function (s) { return s.branch === b.name && s.state === "open"; }).map(function (s) { return s.id; });
    showForm("Merge", b.name + " into " + b.base, function (body) {
      body.appendChild(el("p", "ed-note", b.name + " (" + N[b.rows[0]].id + "–" + N[lastOwn(b)].id + ") rejoins " + b.base + ", the branch it came from, and takes no more steps after this." +
        (still.length ? " Its open steps (" + still.join(", ") + ") will be marked kept; set any that didn't work out to discarded first." : "")));
      var row = el("div", "ed-row"); what = fld(row, "What it brings back", inp(""), "wide"); body.appendChild(row);
    }, function () {
      return edit({ op: "merge", branch: b.name, what: what.value });
    }, null, ["Merge into " + b.base, "do"]);
  }
})();
