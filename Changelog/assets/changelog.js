/* The changelog page: reads the data block build.py writes into the page, and draws the tree, the step panel and the tables.
   Read-only; assets/changelog-edit.js adds editing when the page is served by serve.py. */
(function () {
  "use strict";
  var data = JSON.parse(document.getElementById("data").textContent);
  var NOTES = data.notes || {}, PILLARS = data.pillars || [];  /* pillars: { key, name, body }, most important first, from the pillars note */
  function pillarNo(key) { for (var i = 0; i < PILLARS.length; i++) if (PILLARS[i].key === key) return i + 1; return 0; }  /* notes name pillars by key */
  var N = data.nodes || [];
  var S = N.filter(function (n) { return n.kind === "step"; });
  S.forEach(function (n) { n.start = !n.parents.length; (n.images || []).forEach(function (im) { im.step = n.id; }); });  /* an image knows its step, for the editor's caption */
  var ext = { form: function () { return null; }, decorate: function () {}, note: function () {}, image: function () {}, leave: function () { return true; } };  /* the editor's hooks (changelog-edit.js): an open form, the step panel's fields, a note's or an image's editor, and whether it may close */
  var FILES = data.files || {};  /* the changelog, pillars, guide and settings files, from the repo root */
  var OWNERS = data.owners || [];  /* { name, role, colour }: who can own a branch, from Settings.md (the Settings tab) */
  var COLOURS = data.colours || [], UNOWNED = "var(--unowned)";  /* the owners' colours, by name (changelog.css holds them); purple is nobody's */
  function ownerOf(name) { return OWNERS.filter(function (o) { return o.name === name; })[0]; }
  function ownerColour(name) { var o = ownerOf(name); return o && COLOURS.indexOf(o.colour) >= 0 ? "var(--" + o.colour + ")" : null; }
  function ownerIn(v, n) {  /* a step's owner, with their role as its tooltip, and the major step it's from if it names none itself */
    if (!n.owner) { v.appendChild(el("span", "faint", "none")); return; }
    var o = ownerOf(n.owner), sp = el("span", "own", n.owner);
    if (o && o.role) sp.dataset.tip = o.role;
    v.appendChild(sp);
    if (!n.own && n.lead !== n.id) { var via = el("span", "faint own-via", " from "); via.appendChild(link(n.lead)); v.appendChild(via); }
  }
  var STATUS = {
    kept: ["Kept", "filled: part of the current design"],
    open: ["Open", "outline: under test, not yet decided"],
    superseded: ["Superseded", "pale fill: kept for a while, then replaced"],
    discarded: ["Discarded", "grey fill: tried and rejected"]
  };
  var STATES = Object.keys(STATUS);
  var PAOR = [["plan", "Plan"], ["act", "Act"], ["observe", "Observe"], ["reflect", "Reflect"]];  /* a step's four fields, in order */
  /* evidence, weakest to strongest: a step counts as its strongest kind (it may name several) */
  var EVID = [["desk analysis", "reasoning and paper tests, no outline"], ["feedback", "a design review, dotted outline"], ["prototype", "built and tried, thin outline"], ["playtest", "played by others, bold outline"]];
  function evidenceRank(n) { var s = (n.evidence || "").toLowerCase(); for (var i = EVID.length - 1; i > 0; i--) if (s.indexOf(EVID[i][0]) >= 0) return i; return 0; }
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sv(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function txt(parent, s) { parent.appendChild(document.createTextNode(s)); }
  function link(id) {  /* a step or merge named anywhere: its point as the tree draws it, then its ID */
    var n = N[at[id]], a = el("a", n ? "ref" : null); a.href = "#" + id;
    if (n) { a.appendChild(point(n)); a.appendChild(el("span", "ref-id", n.kind === "merge" ? "Merge " + n.from : id)); } else a.textContent = id;
    return a;
  }
  function point(n, state) {  /* the point's shape, fill and branch colour at the tree's size, without its evidence outline */
    var s = sv("svg", { "class": "pt", viewBox: "-9 -9 18 18", "aria-hidden": "true" });
    var m = state ? Object.assign({}, n, { state: state }) : n, g = mark(m, 0, 0, n.branch && B[n.branch] ? stepColour(n) : null);
    var ev = g.querySelector(".ev"); if (ev) ev.remove();
    s.appendChild(g); return s;
  }
  function opener(path) {  /* [ Open file ] or, for a path ending in /, [ Open folder ]: on this computer, so shown only while serve.py runs (changelog-edit.js does the opening) */
    var b = el("button", "bk open-f", /\/$/.test(path) ? "Open folder" : "Open file");
    b.type = "button"; b.dataset.open = path; b.dataset.tip = "Open " + path + " on this computer";
    return b;
  }
  function revealer(path) {  /* [ Show in folder ]: the file manager opens at the file's folder, with the file picked out; quieter than Open file */
    var b = el("button", "bk open-f reveal", "Show in folder");
    b.type = "button"; b.dataset.open = path; b.dataset.reveal = "1"; b.dataset.tip = "Show " + path + " in its folder on this computer";
    return b;
  }
  function num(id) { return String(id).replace(/^[A-Z]+-/, ""); }

  /* ── branches and lanes (a lane is a horizontal track; lane 0 is the trunk) ── */
  var at = {}; N.forEach(function (n, i) { at[n.id] = i; });
  var B = {}, order = [];
  (data.branches || []).forEach(function (b) {
    var r = { name: b.name, base: b.base, major: b.major, state: b.state, fork: b.fork != null ? at[b.fork] : null, rows: [], outs: [] };
    B[b.name] = r; order.push(r);
  });
  N.forEach(function (n, i) {
    B[n.branch].rows.push(i);
    if (n.kind === "merge") B[n.from].outs.push(i);
  });
  order.forEach(function (b) {
    b.start = b.fork != null ? b.fork : b.rows[0];
    b.end = Math.max(b.rows[b.rows.length - 1], b.outs.length ? b.outs[b.outs.length - 1] : -1);
  });
  var stack = order.slice().sort(function (a, b) {  /* top to bottom: the trunk, then by where each branch starts */
    return (a.base == null ? -1 : 0) - (b.base == null ? -1 : 0) || a.start - b.start || a.rows[0] - b.rows[0];
  });
  /* colours: each owner has one in Settings. A step's point is its owner's (a minor step without one takes its major step's),
     a branch's line its major step's owner's. Nobody's, main's included, is purple. */
  function branchColour(b) { var lead = N[at[b.major]]; return lead && ownerColour(lead.owner) || UNOWNED; }
  function stepColour(n) { return n.kind === "step" ? ownerColour(n.owner) || UNOWNED : branchColour(B[n.branch]); }
  function artColour(i) { return i ? "var(--" + (COLOURS[(i - 1) % COLOURS.length] || "cyan") + ")" : UNOWNED; }  /* the legend's and the Guide's drawings: 0 is nobody's, then the owners' colours in order */
  function laneSw(b) {  /* a branch's line, as a swatch */
    var sw = el("span", "lane-sw"); sw.dataset.branch = b.name; sw.style.background = branchColour(b); return sw;
  }

  /* ── discarded branches (their major step discarded: the build calls them abandoned) fold away into a ✕ stub on the point
     they forked from, and take no row, unless Show discarded is on or one of their steps is open; a branch grown out of
     one goes with it. Search, links and Prev / Next still reach their steps, and opening one unfolds its branch. ── */
  var GONE_KEY = "changelog-show-discarded", showGone = false;
  try { showGone = localStorage.getItem(GONE_KEY) === "1"; } catch (e) {}
  var discarded = order.filter(function (b) { return b.state === "abandoned"; });
  function parentOf(b) { return b.fork != null ? B[N[b.fork].branch] : null; }
  function goneSet(open) {  /* {branch: folded away} for the plan with branch open */
    var keep = {}, g = {};
    for (var o = open && B[open]; o; o = parentOf(o)) keep[o.name] = true;  /* the open branch and those it grew from */
    stack.forEach(function (b) {  /* top to bottom, so a branch's parent is settled before it */
      var p = parentOf(b);
      g[b.name] = !showGone && !keep[b.name] && (b.state === "abandoned" || !!(p && g[p.name]));
    });
    return g;
  }

  /* ── folded and open: the tree shows each branch by its major step alone (its first point), its name and number of steps
     after it, except the one open branch (the pinned step's), which shows every step. Merges always show.
     plan(open) says where everything goes then: each point's column (a hidden step sits in the column of the shown point
     before it on its branch, folded into it) and each branch's row, the rows packed so no two branches' spans meet. ── */
  order.forEach(function (b) {
    b.steps = b.rows.filter(function (i) { return N[i].kind === "step" && N[i].branch === b.name; }).length;
    b.count = b.steps + (b.steps === 1 ? " step" : " steps");
    b.labelW = 30 + (b.name.length + 3 + b.count.length) * 7.5;  /* room for "name · n steps" after its last point, in tree units */
  });
  var STUB_H = 0.6;  /* a stub's slot, in lanes: shorter than a branch's */
  function stubLabW(d) { return (16 + d.labelW) / COL_FULL; }  /* its label, "name · n steps" as every branch's, in columns */
  function plan(open, stubsOn) {  /* stubsOn: the open tree, which shows the discarded branches' stubs */
    var gone = goneSet(open);
    var vis = N.map(function (n) {
      if (gone[n.branch] || (n.kind === "merge" && gone[n.from])) return false;  /* a discarded branch folds into its fork point */
      return n.kind === "merge" || n.id === B[n.branch].major || n.branch === open;
    });
    var col = [], c = -1, rows = [], row = {};
    N.forEach(function (n, i) { if (vis[i]) col[i] = ++c; });
    stack.forEach(function (b) { var last = gone[b.name] ? b.fork : b.rows[0]; b.rows.forEach(function (i) { if (vis[i]) last = i; else col[i] = col[last]; }); });
    var slot = {}, real = [], stubbed = {}, back = {}, shift = {}, curves = [], rightAt = {};  /* curves[l]: where a fork's curve passes through slot l on its way down */
    function meets(list, s, e) { return (list || []).some(function (x) { return s <= x[1] && x[0] <= e; }); }
    function place(key, s, e, l, isReal, dodge) {  /* the first slot from l down where span s..e meets nothing (dodge: nor a curve passing through) */
      while (meets(rows[l], s, e) || (dodge && meets(curves[l], s, e))) l++;
      (rows[l] = rows[l] || []).push([s, e]); slot[key] = l; real[l] = real[l] || isReal;
      return l;
    }
    function passes(from, to, s, e) { for (var l = from + 1; l < to; l++) (curves[l] = curves[l] || []).push([s, e]); }
    stack.forEach(function (b) {
      if (gone[b.name]) return;
      var s = col[b.fork != null ? b.fork : b.rows[0]], end = lastOwn(b);
      var e = b.base == null ? Infinity : Math.max(col[end] + b.labelW / COL_FULL, b.outs.length ? col[b.outs[b.outs.length - 1]] : -1);
      var l = place(b.name, s, e, 0, true);
      if (b.fork != null) passes(slot[N[b.fork].branch], l, s, s + 0.7);
    });
    /* the folded discarded branches, once every branch has its row: each curves back from its fork, against the way the tree grows,
       to its ✕ a column behind it; its label left of that where there's room, else right of it (near the very start); on the
       first slot under its parent that is clear, curves included; the earliest fork highest, so no stub's curve crosses another's label */
    if (stubsOn) discarded.filter(function (d) { return gone[d.name] && !gone[parentOf(d).name]; })
      .sort(function (x, y) { return col[x.fork] - col[y.fork] || at[x.major] - at[y.major]; })
      .forEach(function (d) {
        var f = col[d.fork], lw = stubLabW(d), from = slot[parentOf(d).name], l;
        back[d.name] = f - 0.85 - lw >= -0.45;  /* back: its label behind its ✕ too */
        var sh = shift[d.name] = back[d.name] ? 0 : (rightAt[f] = (rightAt[f] || 0) + 1) - 1, b0 = f - 0.7 - sh * 0.25;  /* labels to the right: each lower one's ✕ an icon further back, so its curve passes behind the label above */
        l = back[d.name] ? place("~" + d.name, b0 - 0.15 - lw, f - 0.05, from + 1, false, true)
          : place("~" + d.name, b0 - 0.15, Math.max(f - 0.05, b0 + 0.15 + lw), from + 1, false, true);
        passes(from, l, b0, f);
        stubbed[d.name] = true;
      });
    var pos = [], n = rows.length;  /* each slot's place in lanes: a stub's slot is shorter */
    for (var l = 0; l < n; l++) pos[l] = l ? pos[l - 1] + ((real[l - 1] ? 1 : STUB_H) + (real[l] ? 1 : STUB_H)) / 2 : 0;
    Object.keys(slot).forEach(function (k) { row[k] = pos[slot[k]]; });
    stack.forEach(function (b) {  /* a folded branch sits on its stub, or on its parent's row: so it unfolds from there */
      if (!gone[b.name]) return;
      row[b.name] = stubbed[b.name] ? row["~" + b.name] : row[parentOf(b).name];
    });
    discarded.forEach(function (d) { if (!stubbed[d.name]) row["~" + d.name] = row[d.name]; });
    return { open: open, vis: vis, gone: gone, stubbed: stubbed, back: back, shift: shift, col: col, row: row, cols: c + 1, rows: n ? pos[n - 1] + 1 : 1 };
  }
  /* the tree moves from one plan to the next: C and R are a point's column and a branch's row part of the way there */
  var flat, goal, from, mixT = 1, expanded = null;  /* flat: everything folded, as the compact tree always is */
  function C(i) { return from.col[i] + (goal.col[i] - from.col[i]) * mixT; }
  function R(name) { return from.row[name] + (goal.row[name] - from.row[name]) * mixT; }
  function rowsNow() { return from.rows + (goal.rows - from.rows) * mixT; }

  /* ── header ── */
  var heading = (data.heading || data.title || "").split(" : ");
  if (heading.length === 1) heading = ["", heading[0], ""];
  var title = heading[1] || data.title || "", subtitle = heading.slice(2).join(" · ");
  document.getElementById("title").textContent = title;
  document.getElementById("sub").textContent = subtitle;
  document.getElementById("intro").textContent = data.intro || "";
  document.getElementById("brand").textContent = title;
  document.getElementById("brand-sub").textContent = subtitle;
  document.getElementById("foot-l").textContent = title + " / " + (data.title || "");

  /* ── a node mark, shared by the tree and the legend ── */
  /* the icons are Allo's own glyphs, set like the labels: □ an image, ↗ a note to open */
  var ICON = { img: "\u25A1", note: "\u2197" };
  function count(list, word) { var k = (list || []).length; return k ? ", " + k + " " + word + (k > 1 ? "s" : "") : ""; }
  var SLOT = 16, MAXS = 5;  /* a column shows up to five icons; past that the top one reads +N and opens the step */
  function attItems(n) {
    return (n.images || []).map(function (im) { return { kind: "img", title: im.caption, show: function (from) { showImage(im, from); } }; })
      .concat((n.notes || []).map(function (k) { var o = NOTES[k]; return { kind: "note", title: o.title, show: function (from) { showNote(o, k, from); } }; }));
  }
  var stackMax = Math.min(MAXS, Math.max.apply(null, S.map(function (n) { return attItems(n).length; }).concat(0)));
  /* the four shapes, the only ones the tree uses: soft polar outlines after Material 3 Expressive's shape library, one per kind of point.
     rot: how far it turns on hover, part of its own symmetry so the turn shows */
  var SHAPE = {
    sunny: { r: 9, lobes: 8, depth: .14, rot: 22.5 },  /* the first step, where the tree starts */
    cookie: { r: 8.5, lobes: 9, depth: .09, rot: 40 },  /* a major step, which opens a branch */
    square: { r: 5.5, sq: 4, rot: 45 },  /* a minor step: a soft square, a diamond once turned */
    gem: { r: 7, sq: 1.5, rot: 45 }  /* a merge: a puffy diamond */
  };
  function shapeOf(n) { return n.kind === "merge" ? "gem" : n.start ? "sunny" : n.scale === "major" ? "cookie" : "square"; }
  function shapeD(name, grow) {  /* the outline round 0,0, pointing up; grow adds px all round, for outlines drawn outside the shape */
    var s = SHAPE[name], d = "";
    for (var i = 0; i < 72; i++) {
      var t = i / 72 * 2 * Math.PI, c = Math.cos(t), si = Math.sin(t);
      var r = s.lobes ? s.r * (1 + s.depth * Math.cos(s.lobes * t)) / (1 + s.depth)  /* scalloped */
        : s.r / Math.pow(Math.pow(Math.abs(c), s.sq) + Math.pow(Math.abs(si), s.sq), 1 / s.sq);  /* superellipse */
      r += grow || 0;
      d += (i ? "L" : "M") + (r * si).toFixed(2) + " " + (-r * c).toFixed(2);
    }
    return d + "Z";
  }
  function mark(n, x, y, c) {  /* a point's shape and, for a step, its evidence outline, in a group placed at x, y, all in one colour c */
    var name = shapeOf(n), g = sv("g", { transform: "translate(" + x + " " + y + ")" });
    g.style.setProperty("--c", c || UNOWNED);
    var m = sv("path", { "class": "m " + (n.kind === "merge" ? "merge" : n.state), d: shapeD(name) });
    m.style.setProperty("--rot", SHAPE[name].rot + "deg");
    g.appendChild(m);
    if (n.kind === "step") g.appendChild(sv("path", { "class": "ev ev-" + evidenceRank(n), d: shapeD(name, 3.5) }));
    return g;
  }

  /* ── horizontal tree: built once, then laid out by lay(lane) so its height can animate
     (compact while you are elsewhere on the page, full when the tree section is centred) ── */
  var COL_FULL = 92, COL = COL_FULL, PX = 56, PY_SMALL = 16, PY_FULL = stackMax ? 14 + stackMax * SLOT : 16, PY = PY_FULL, AXIS_FULL = 52, AXIS_SMALL = 22, AXIS = AXIS_FULL, LANE_FULL = 48;  /* wide on purpose: the tree scrolls sideways (compact, it fits the screen) */
  var LANE = LANE_FULL, H, axisY;
  /* the tree is drawn in its own units and shown K times as large: K follows the page's root size, which grows on big screens (changelog.css) */
  var K = 1;
  function measureK() { K = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1; }
  measureK();
  flat = goal = from = plan(null, false);
  function X(c) { return PX + c * COL; }  /* a column's x */
  function Y(l) { return PY + l * LANE; }  /* a row's y */
  var W = X(flat.cols - 1) + PX;
  var svg = sv("svg", { width: W, role: "img", "aria-label": "Design tree, oldest step on the left" });
  var dur = Math.min(1.6, 0.03 * flat.cols);  /* the whole tree draws in under ~1.6s, left to right as it first shows */
  function delayAt(r) { return (0.15 + dur * flat.col[r] / Math.max(1, flat.cols - 1)).toFixed(2) + "s"; }

  function lastOwn(b) { return b.rows.filter(function (i) { return N[i].branch === b.name; }).pop(); }
  function edgePath(b) {
    var y = Y(R(b.name)), k = COL * 0.7, d;
    if (b.fork != null) {
      var fx = X(C(b.fork)), fy = Y(R(N[b.fork].branch));
      d = "M" + fx + " " + fy + " C" + (fx + k * 0.6) + " " + fy + " " + (fx + k * 0.4) + " " + y + " " + (fx + k) + " " + y;
    } else d = "M" + X(C(b.rows[0])) + " " + y;
    d += " L" + X(C(lastOwn(b))) + " " + y;
    b.outs.forEach(function (m) {
      var mx = X(C(m)), my = Y(R(N[m].into));
      d += " L" + (mx - k) + " " + y + " C" + (mx - k * 0.4) + " " + y + " " + (mx - k * 0.6) + " " + my + " " + mx + " " + my;
    });
    return d;
  }
  var edges = order.map(function (b) {  /* each branch: its line, and its name and number of steps after its last point (a click opens it) */
    var e = { line: sv("path", { "class": "edge", pathLength: 1 }), label: sv("text", { "class": "blabel" }), name: sv("tspan"), cnt: sv("tspan", { "class": "bcount" }) };
    e.label.appendChild(e.name); e.label.appendChild(e.cnt);
    e.label.addEventListener("click", function () { if (wide) pin(N[b.rows[0]]); });
    [e.line, e.label].forEach(function (p) { p.style.setProperty("--c", branchColour(b)); p.style.setProperty("--d", delayAt(b.start)); svg.appendChild(p); });
    return e;
  });

  var stubs = discarded.map(function (b) {  /* a folded discarded branch, in its own short slot under its parent: a dashed curve off its fork point,
     its major step's shape hollow with a ✕, and its name and steps as every branch is labelled; a click opens it */
    var a = sv("a", { "class": "gone-stub", href: "#" + b.major, role: "button" });
    var st = { b: b, a: a, line: sv("path", { "class": "gs-line" }), ring: sv("path", { "class": "gs-ring", d: shapeD(shapeOf(N[at[b.major]])) }), x: sv("path", { "class": "gs-x" }),
      label: sv("text", { "class": "blabel" }), hit: sv("rect", { "class": "hit", height: 22 }) };
    var nm = sv("tspan"), cnt = sv("tspan", { "class": "bcount" });
    nm.textContent = b.name; cnt.textContent = " \u00B7 " + b.count; st.label.appendChild(nm); st.label.appendChild(cnt);
    a.setAttribute("aria-label", b.name + ", discarded, " + b.count + ": opens it");
    [st.hit, st.line, st.ring, st.x, st.label].forEach(function (p) { a.appendChild(p); });
    a.style.setProperty("--c", branchColour(b));
    a.addEventListener("click", function (e) { e.preventDefault(); if (wide) pin(N[at[b.major]]); else reveal(treeSec); });
    return st;  /* added once the points are, so it sits over their stems */
  });

  var nodeEls = {}, parts = [];
  N.forEach(function (n, r) {
    var a = sv("a", { "class": "nd", href: "#" + n.id, "aria-label": n.kind === "merge" ? "Merge " + n.from + " into " + n.into : n.id + " " + n.variable + ": " + n.change + count(n.images, "image") + count(n.notes, "note") });
    a.style.setProperty("--d", delayAt(r));
    var q = {  /* the point and its number are the only hit areas: the space between is "empty" */
      stem: sv("line", { "class": "stem" }), hit: sv("rect", { "class": "hit", width: 40, height: 40 }),
      hitNum: sv("rect", { "class": "hit", width: 40, height: 26 }), g: mark(n, 0, 0, stepColour(n))
    };
    var sh = SHAPE[shapeOf(n)];
    q.m = q.g.querySelector(".m");
    q.ring = sv("path", { "class": "ring", d: shapeD(shapeOf(n), sh.r * .4 + 3) });  /* the pinned outline, clear of the enlarged shape */
    q.ring.style.setProperty("--rot", sh.rot + "deg");
    q.g.insertBefore(q.ring, q.m);
    a.appendChild(q.stem); a.appendChild(q.hit); a.appendChild(q.hitNum); a.appendChild(q.g);
    if (n.kind === "step") { q.num = sv("text", { "class": "num" }); q.num.textContent = num(n.id); a.appendChild(q.num); }
    a.addEventListener("mouseenter", function () { if (!pinned && !drag && wide && treeHere) open(n); });  /* hover previews on the wide tree in view, until a point is pinned */
    a.addEventListener("focus", function () { if (!pinned && wide && treeHere) open(n); });
    a.addEventListener("click", function (e) { e.preventDefault(); if (wide) pin(n); else reveal(treeSec); });  /* keyboard Enter on a compact point opens the tree */
    svg.appendChild(a); nodeEls[n.id] = a; parts.push(q);
  });
  var tip = document.getElementById("att-tip");
  N.forEach(function (n, r) {  /* the icon columns go on top of the points and lines */
    var items = n.kind === "step" ? attItems(n) : [];
    if (!items.length) return;
    var g = sv("g", { "class": "att" }), line = sv("line", { "class": "att-line" }), slots = [];
    g.appendChild(line);
    if (items.length > MAXS) items = items.slice(0, MAXS - 1).concat({ more: items.length - MAXS + 1 });
    items.forEach(function (it) {
      var a = sv("a", { "class": "att-i", href: "#" + n.id, role: "button" }), label = it.more ? it.more + " more on " + n.id : it.title;
      a.setAttribute("aria-label", label);
      a.appendChild(sv("rect", { "class": "hit", x: -3, y: -3, width: 16, height: 16 }));
      var t = sv("text", { x: 5, y: 9.5 });
      if (!it.more) t.setAttribute("class", "g");
      t.textContent = it.more ? "+" + it.more : ICON[it.kind];
      a.appendChild(t);
      a.addEventListener("click", function (e) { e.preventDefault(); hideTip(); if (it.more) pin(n); else it.show(a); });
      a.addEventListener("mouseenter", function () { showTip(label, a); });
      a.addEventListener("focus", function () { if (a.matches(":focus-visible")) showTip(label, a); });  /* keyboard focus only: not when a closed popup hands focus back */
      a.addEventListener("mouseleave", hideTip); a.addEventListener("blur", hideTip);
      g.appendChild(a); slots.push(a);
    });
    svg.appendChild(g);
    parts[r].att = { g: g, line: line, slots: slots };
  });
  stubs.forEach(function (st) { svg.appendChild(st.a); });
  function showTip(text, a) {  /* the title beside its icon, flipped to the left near the right edge */
    var x = +a.dataset.x, y = +a.dataset.y;
    tip.textContent = text; tip.classList.add("on");
    var left = (x + 12) * K;
    if (left + tip.offsetWidth > (W - 8) * K) left = (x - 2) * K - tip.offsetWidth;
    tip.style.left = left + "px"; tip.style.top = (y - 4) * K + "px";
  }
  function hideTip() { tip.classList.remove("on"); }

  /* compact (the title page), a branch's label is only its number of steps; its name shows once the tree opens */
  function labels() {
    var short = !wide;
    order.forEach(function (b, i) { edges[i].name.textContent = short ? "" : b.name; edges[i].cnt.textContent = short ? String(b.steps) : " \u00B7 " + b.count; });
  }
  function labelW(b) { return !wide ? 30 + String(b.steps).length * 7.5 : b.labelW; }
  function lay(lane, col, axis, py) {
    LANE = lane; COL = col || COL; AXIS = axis || AXIS; PY = py || PY;
    W = X(Math.max.apply(null, N.map(function (n, i) { return C(i); }))) + PX;
    order.forEach(function (b) { if (!goal.gone[b.name]) W = Math.max(W, X(C(lastOwn(b))) + labelW(b)); });  /* room for a branch name past the last column */
    discarded.forEach(function (d) { if (goal.stubbed[d.name] && goal.back[d.name] === false) W = Math.max(W, X(C(d.fork)) - COL * 0.7 + 14 + d.labelW); });  /* a label right of its ✕ */
    axisY = Y(rowsNow() - 1) + AXIS; H = axisY + 6;
    svg.setAttribute("width", W * K); svg.setAttribute("height", H * K); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    canvas.style.width = W * K + "px";
    order.forEach(function (b, i) {
      var d = edgePath(b), end = lastOwn(b), ec = goal.col[end], me = goal.row[b.name], up = false, down = false;
      order.forEach(function (o) {  /* forks leaving its last shown point (a folded step's fork leaves from the point it folds into) */
        var ol = !goal.gone[o.name] ? goal.row[o.name] : null;  /* a folded discarded one's stub curves back, clear of the label */
        if (o.fork != null && ol != null && N[o.fork].branch === b.name && goal.col[o.fork] === ec) { up = up || ol < me; down = down || ol > me; }
      });
      b.outs.forEach(function (m) { var l = goal.row[N[m].into]; up = up || l < me; down = down || l > me; });  /* and its merges */
      edges[i].line.setAttribute("d", d);
      edges[i].label.setAttribute("x", X(C(end)) + 14); edges[i].label.setAttribute("y", Y(R(b.name)) + (down ? -9 : up ? 15 : 4));  /* after its last point: in line, or on the side no curve leaves by */
    });
    stubs.forEach(function (st) {  /* on its slot: a curve off the fork point as a branch's, but pointing back, then its shape and label (s: the label's side) */
      var s = goal.back[st.b.name] === false ? 1 : -1, fx = X(C(st.b.fork)), fy = Y(R(N[st.b.fork].branch)), y = Y(R("~" + st.b.name)), k = COL * 0.7 + (goal.shift[st.b.name] || 0) * 23, cx = fx - k, d = 2.8, lw = st.b.labelW;
      st.line.setAttribute("d", s < 0 ? "M" + fx + " " + fy + " C" + (fx - k * 0.6) + " " + fy + " " + (fx - k * 0.4) + " " + y + " " + (cx + 9) + " " + y  /* into its ✕ from the right */
        : "M" + fx + " " + fy + " C" + (fx - k * 0.5) + " " + fy + " " + cx + " " + (fy + (y - fy) * 0.4) + " " + cx + " " + (y - 9));  /* from above: its label is on the right */
      st.ring.setAttribute("transform", "translate(" + cx + " " + y + ")");  /* the ✕ inside the branch's shape */
      st.x.setAttribute("d", "M" + (cx - d) + " " + (y - d) + " L" + (cx + d) + " " + (y + d) + " M" + (cx + d) + " " + (y - d) + " L" + (cx - d) + " " + (y + d));
      st.label.setAttribute("text-anchor", s < 0 ? "end" : "start");
      st.label.setAttribute("x", cx + s * 14); st.label.setAttribute("y", y + 4);
      st.hit.setAttribute("x", s < 0 ? cx + 11 - 25 - lw : cx - 11); st.hit.setAttribute("y", y - 11); st.hit.setAttribute("width", 25 + lw);
    });
    N.forEach(function (n, r) {
      var x = X(C(r)), y = Y(R(n.branch)), q = parts[r];
      q.stem.setAttribute("x1", x); q.stem.setAttribute("x2", x); q.stem.setAttribute("y1", y + 12); q.stem.setAttribute("y2", axisY - 16);
      q.hit.setAttribute("x", x - 20); q.hit.setAttribute("y", y - 20);
      q.hitNum.setAttribute("x", x - 20); q.hitNum.setAttribute("y", axisY - 18);
      q.g.setAttribute("transform", "translate(" + x + " " + y + ")");
      if (q.num) { q.num.setAttribute("x", x); q.num.setAttribute("y", axisY); }
      if (q.att) {  /* the column stands on a shared line just above the top lane; slot 0 is the lowest */
        var base = PY - 14;
        q.att.line.setAttribute("x1", x); q.att.line.setAttribute("x2", x);
        q.att.line.setAttribute("y1", y - (n.scale === "major" ? 12 : 9)); q.att.line.setAttribute("y2", base);
        q.att.slots.forEach(function (a, k) {
          var top = base - (k + 1) * SLOT + 3;
          a.setAttribute("transform", "translate(" + (x - 5) + " " + top + ")");
          a.dataset.x = x; a.dataset.y = top;
        });
      }
    });
  }
  var wrap = document.getElementById("tree-wrap"), canvas = document.getElementById("tree-canvas");
  lay(LANE_FULL);
  canvas.insertBefore(svg, canvas.firstChild);
  N.forEach(function (n, i) { if (!flat.vis[i]) { nodeEls[n.id].classList.add("hid"); if (parts[i].att) parts[i].att.g.classList.add("hid"); } });  /* folded from the start, before setWide */
  order.forEach(function (b, i) { edges[i].line.classList.toggle("gone", !!flat.gone[b.name]); edges[i].label.classList.toggle("gone", !!flat.gone[b.name]); });
  stubs.forEach(function (st) { st.a.classList.add("hid"); });  /* they show once the tree opens */
  wrap.addEventListener("click", function (e) { if (!wide) reveal(treeSec); });  /* compact: a click anywhere on the tree opens it */
  wrap.addEventListener("click", function (e) {  /* a click on empty tree space releases the pin (the card keeps it) */
    var inside = e.composedPath().some(function (t) { return t === box || (t.classList && (t.classList.contains("nd") || t.classList.contains("att-i") || t.classList.contains("blabel") || t.classList.contains("gone-stub"))); });  /* the path, not e.target: Prev / Next rebuild the card, so the clicked button is already detached */
    if (pinned && !inside) close();
  });
  /* a mouse can drag the tree sideways; the wheel scrolls the page as usual (shift+wheel and trackpads still scroll it sideways) */
  var drag = null, dragged = false;
  svg.addEventListener("dragstart", function (e) { e.preventDefault(); });  /* no ghost image when dragging from a point's link */
  wrap.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("#step")) return;
    drag = { x: e.clientX, left: wrap.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x) > 4) { drag.moved = true; wrap.classList.add("dragging"); }
    if (drag.moved) wrap.scrollLeft = drag.left - (e.clientX - drag.x);
  });
  window.addEventListener("pointerup", function () {
    if (drag && drag.moved) { dragged = true; setTimeout(function () { dragged = false; }, 0); }
    drag = null; wrap.classList.remove("dragging");
  });
  wrap.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);  /* a drag is not a click */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) svg.classList.add("drawn");
  requestAnimationFrame(function () { if (pinned) keepInView(pinned.id, true); });  /* start at the pinned step, else the oldest: opening the tree pans across to the newest */

  /* ── the one open step: hover or click a point, or step through with Prev / Next ── */
  var treeSec = document.getElementById("tree"), box = document.getElementById("step"), tether = document.getElementById("tether");
  var current = null, pinned = null;  /* current: shown in the card; pinned: clicked, stays until another click */
  function markNodes(cls, id) { Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.toggle(cls, k === id); }); }
  function blurPanel() { if (box.contains(document.activeElement)) document.activeElement.blur(); }  /* a field being typed in saves before the panel changes */
  function swapIn() { box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap"); }  /* replay the panel's fade-in */
  function reopen(n) { current = null; if (n) open(n); else close(); }  /* show n again, rebuilt; or close the panel */

  function neighbour(n, dir) {  /* the nearest step before or after n in the tree (merges are skipped) */
    for (var i = at[n.id] + dir; i >= 0 && i < N.length; i += dir) if (N[i].kind === "step") return N[i];
    return null;
  }
  function keepInView(id, now) {  /* scroll the point into view, centred, if it is near or past an edge */
    var x = X(C(at[id])) * K, left = wrap.scrollLeft, w = wrap.clientWidth;
    if (x >= left + 40 && x <= left + w - 40) return;
    wrap.scrollTo({ left: x - w / 2, behavior: now ? "auto" : "smooth" });
  }
  function pin(n) {
    if (!n) return;
    var f = ext.form();
    if (f) { if (f.pick) f.pick(n); return; }  /* a form is open: a click on a point picks it (a new step's parent), nothing else */
    if (!wide) reveal(treeSec);  /* a link to a step from elsewhere: open the tree */
    pinned = n;
    setOpen(n.kind === "merge" ? n.from : n.branch);  /* its branch unfolds (a merge's: the branch it brings back) */
    markNodes("pin", n.id);
    history.replaceState(null, "", "#" + n.id);
    open(n); keepInView(n.id);
  }
  function close() {
    if (ext.form()) return;  /* a form stays until it is saved or cancelled */
    blurPanel();
    current = null; pinned = null;
    setOpen(null);  /* every branch folds back to its major step */
    treeSec.classList.remove("has-step");
    markNodes("sel", null); markNodes("pin", null);
    history.replaceState(null, "", location.pathname + location.search);
  }

  function open(n) {
    if (!n || n === current || ext.form()) return;
    blurPanel();
    current = n;
    markNodes("sel", n.id);
    box.innerHTML = "";

    var head = el("div", "s-head"), titleEl = el("span", "s-title");
    if (n.kind === "merge") {
      var mid = el("span", "s-id label"); mid.appendChild(point(n)); txt(mid, "Merge"); head.appendChild(mid);
      titleEl.appendChild(el("b", null, n.from)); txt(titleEl, " ");
      titleEl.appendChild(el("span", null, (n.into === B[n.from].base ? "rejoins " : "joins ") + n.into + (n.change ? ": " + n.change : "")));
    } else {
      var sid = el("span", "s-id"); sid.appendChild(point(n)); txt(sid, n.id); head.appendChild(sid);
      titleEl.classList.add(n.state);
      titleEl.appendChild(el("b", null, n.variable)); txt(titleEl, " ");
      titleEl.appendChild(el("span", null, n.change));
    }
    head.appendChild(titleEl);

    var nav = el("span", "s-nav label");
    var prev = el("button", "bk", "← Prev"), next = el("button", "bk", "Next →"), shut = el("button", "bk", "Close"), share = el("button", "bk", "Copy link");
    [prev, next, shut, share].forEach(function (b) { b.type = "button"; });
    share.dataset.tip = "Copy a link that opens this step · C"; share.dataset.key = "c";
    prev.dataset.tip = "Previous step · ←"; next.dataset.tip = "Next step · →"; shut.dataset.tip = "Close the step · Esc";
    share.addEventListener("click", function () {
      var url = location.href.split("#")[0] + "#" + n.id, t;
      function said(s) { share.textContent = s; clearTimeout(t); t = setTimeout(function () { share.textContent = "Copy link"; }, 1600); }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { said("Copied"); }, function () { said("See address bar"); });
      else said("See address bar");
      history.replaceState(null, "", "#" + n.id);  /* the address bar holds the same link, for when the clipboard is blocked */
    });
    var before = neighbour(n, -1), after = neighbour(n, 1);
    prev.disabled = !before; next.disabled = !after;
    prev.addEventListener("click", function () { pin(before); });
    next.addEventListener("click", function () { pin(after); });
    shut.addEventListener("click", close);
    /* the navigation row, above the step: sharing on the left, moving through the tree in the middle, closing on the right */
    var navRow = el("div", "s-navrow label"), left = el("span", "s-share");
    if (n.kind === "step") left.appendChild(share);
    nav.appendChild(prev);
    nav.appendChild(el("span", "s-pos faint", n.kind === "step" ? num(n.id) + " / " + num(S[S.length - 1].id) : "merge"));
    nav.appendChild(next);
    var right = el("span", "s-shut"); right.appendChild(shut);
    navRow.appendChild(left); navRow.appendChild(nav); navRow.appendChild(right);
    box.appendChild(navRow);
    box.appendChild(head);

    /* its properties, each a caption over its value: where it sits in the tree (fixed), then its outcome (the editor's dropdowns) */
    var meta = el("div", "props"), where = el("div", "prop-grp"), how = el("div", "prop-grp prop-out");
    function prop(grp, key, cls) {
      var p = el("div", "prop" + (cls ? " " + cls : "")), v = el("span", "prop-v");
      p.appendChild(el("span", "prop-k label faint", key)); p.appendChild(v); grp.appendChild(p); return v;
    }
    function branchIn(v, name) { v.appendChild(laneSw(B[name])); txt(v, name); }
    meta.appendChild(where); meta.appendChild(how);
    if (n.kind === "merge") {
      branchIn(prop(where, "Branch"), n.from);
      branchIn(prop(where, "Into"), n.into);
      var c = prop(where, "Carries"); c.appendChild(link(n.first));
      if (n.last !== n.first) { txt(c, " – "); c.appendChild(link(n.last)); }
      prop(where, "Date").textContent = n.date;
      var tr = prop(how, n.trigger ? "Built on by" : "Outcome");
      if (n.trigger) tr.appendChild(link(n.trigger)); else tr.textContent = "Confirmed and merged";
      box.appendChild(meta);
    } else {
      branchIn(prop(where, "Branch"), n.branch);
      prop(where, "Scale").textContent = n.scale === "major" ? "Major" : "Minor";
      var ps = prop(where, n.scale === "major" ? "Branches from" : "After");
      if (n.parents.length) ps.appendChild(link(n.parents[0])); else ps.textContent = "The start";
      prop(where, "Date").textContent = n.date;
      var st = prop(how, "Status", "s-st"); st.appendChild(point(n)); txt(st, STATUS[n.state][0]);
      if (n.by) prop(how, "Replaced by", "s-by").appendChild(link(n.by));
      prop(how, "Evidence", "s-ev").textContent = n.evidence || "none";
      ownerIn(prop(how, "Owner", "s-own"), n);
      box.appendChild(meta);

      var dl = el("dl", "paor");
      PAOR.forEach(function (p) {
        var g = el("div"); g.appendChild(el("dt", "label faint", p[1])); g.appendChild(el("dd", null, n[p[0]])); dl.appendChild(g);
      });
      var row = el("div", "s-row"), side = el("div", "s-side"); row.appendChild(dl); box.appendChild(row);
      if ((n.images || []).length) {
        var ims = el("div", "ims"), th = el("div", "thumbs");
        ims.appendChild(el("div", "label faint", "Images"));
        n.images.forEach(function (im) {  /* a small thumbnail, its caption as its tooltip; click opens the full image with the caption */
          var a = el("a"), img = el("img");
          a.href = im.src; a.target = "_blank"; a.rel = "noopener"; a.dataset.tip = im.caption; a.dataset.src = im.src;
          a.addEventListener("click", function (e) {  /* enlarge in place; ctrl/cmd/shift/middle click still opens a new tab */
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault(); showImage(im, a);
          });
          img.src = im.src; img.alt = im.caption; img.loading = "lazy";
          a.appendChild(img); th.appendChild(a);
        });
        ims.appendChild(th); side.appendChild(ims);
      }
      if ((n.notes || []).length) {
        var ns = el("div", "notes"), ul = el("ul");
        ns.appendChild(el("div", "label faint", "Notes"));
        n.notes.forEach(function (k) {
          var o = NOTES[k], li = el("li"), b = el("button");
          li.dataset.note = k;
          b.type = "button"; b.dataset.tip = k;
          b.appendChild(el("span", "n-ic glyph", ICON.note)); b.appendChild(el("b", null, o.title));
          if (o.type !== "note") b.appendChild(el("span", "n-type label faint", o.type));
          b.addEventListener("click", function () { showNote(o, k, b); });
          li.appendChild(b); ul.appendChild(li);
        });
        ns.appendChild(ul); side.appendChild(ns);
      }
      if (side.firstChild) row.appendChild(side);
    }

    ext.decorate(n, meta);
    treeSec.classList.add("has-step");
    place();
    swapIn();
  }

  /* ── an enlarged image, centred over the page in the same thin black frame ── */
  var lb = el("div", "lightbox"), lbImg = el("img"), lbNote = el("div", "lb-note"), lbCap = el("span", "lb-cap"), lbShut = el("button", "bk", "Close"), lbTools = el("span", "lb-tools"), lbFrom = null, lbT;
  (function () {
    var f = el("figure", "lb-fig"), frame = el("div", "lb-frame"), cap = el("figcaption", "label faint");
    lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Enlarged image");
    lbShut.type = "button";
    frame.appendChild(lbImg); frame.appendChild(lbNote); cap.appendChild(lbCap); cap.appendChild(lbTools); cap.appendChild(lbShut);
    f.appendChild(frame); f.appendChild(cap); lb.appendChild(f); document.body.appendChild(lb);
    lb.addEventListener("click", function (e) {  /* anywhere, the image included; a note and the caption's tools stay clickable */
      if (!e.composedPath().some(function (t) { return t.classList && (t.classList.contains("lb-note") || t.classList.contains("lb-tools") || t.classList.contains("lb-keep")); })) hideImage();  /* the path: a clicked × may already be redrawn away */
    });
    function still(e) { if (!e.target.closest(".lb-note")) e.preventDefault(); }  /* the page under it stays put; a note scrolls */
    lb.addEventListener("wheel", still, { passive: false });
    lb.addEventListener("touchmove", still, { passive: false });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) hideImage(); });
    document.addEventListener("keydown", function (e) {  /* with a step card open: ← → step through, Esc closes it */
      if (!current || !lb.hidden || openTab || e.altKey || e.ctrlKey || e.metaKey || document.querySelector(":popover-open, dialog[open]")) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable], [aria-haspopup]")) return;  /* the editor's dropdowns use the arrows */
      if (e.key === "Escape") { close(); return; }
      var to = e.key === "ArrowLeft" ? neighbour(current, -1) : e.key === "ArrowRight" ? neighbour(current, 1)
        : e.key === "Home" ? S[0] : e.key === "End" ? S[S.length - 1] : undefined;
      if (to === undefined) return;
      e.preventDefault();  /* no sideways scroll of the tree as well */
      if (to) pin(to);
    });
  })();
  function showBox(label, from) {  /* the lightbox fades in, holding whichever of image or note was filled in */
    clearTimeout(lbT); lbFrom = from;
    lb.setAttribute("aria-label", label);
    lb.hidden = false; void lb.offsetWidth; lb.classList.add("on");
    lbShut.focus({ preventScroll: true });
  }
  function showImage(im, from) {
    lbImg.src = im.src; lbImg.alt = im.caption; lbCap.textContent = im.caption;
    lbTools.innerHTML = "";
    if (!/^[a-z]+:/i.test(im.src) && FILES.page) { var ip = FILES.page + "/" + decodeURI(im.src); lbTools.appendChild(revealer(ip)); lbTools.appendChild(opener(ip)); }
    lbImg.hidden = false; lbNote.hidden = true;
    showBox("Enlarged image", from);
    ext.image(im);
  }
  function showNote(o, path, from) {
    var md = (/^\s*# /.test(o.body) ? "" : "# " + o.title + "\n\n") + o.body;  /* a note's title is its file name */
    md = md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (m, a, b) { return b || a; });  /* [[wikilinks]] read as plain text */
    /* shortcut: note HTML is not sanitised, since only people with push access write notes; add DOMPurify if notes ever come from outside */
    if (window.marked) lbNote.innerHTML = marked.parse(md); else lbNote.textContent = md;
    lbNote.querySelectorAll("a").forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });
    lbCap.textContent = path;
    lbImg.hidden = true; lbNote.hidden = false; lbNote.scrollTop = 0;
    lbTools.innerHTML = ""; if (/\.md$/.test(path)) { lbTools.appendChild(revealer(path)); lbTools.appendChild(opener(path)); }
    showBox(o.title, from);
    ext.note(o, path);
  }
  function hideImage(force) {  /* force: past the editor's "unsaved changes?" */
    if (lb.hidden || (!force && !ext.leave())) return;
    lb.classList.remove("on");
    lbT = setTimeout(function () { lb.hidden = true; }, reduced ? 0 : 260);
    if (lbFrom) lbFrom.focus({ preventScroll: true });
  }

  /* the card sits under its point (kept inside the canvas); the dotted line runs from the point's number down to it */
  function place() {
    if (!current) return;
    var x = X(C(at[current.id])) * K, top = (axisY + 8) * K;  /* from the point's number down to the panel's top rule, across the tree's bottom padding */
    tether.style.left = x + "px"; tether.style.top = top + "px";
    tether.style.height = Math.max(0, canvas.offsetHeight + parseFloat(getComputedStyle(wrap).paddingBottom) - top) + "px";
  }
  window.addEventListener("resize", place);

  var topBar = document.querySelector(".top");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function topH() {
    document.documentElement.style.setProperty("--top-h", topBar.offsetHeight + "px");
  }
  window.addEventListener("resize", topH);
  topH();

  /* ── the title. Allo is variable in weight (wght 100–900) and roundness (ROND 0–100): the title rests heavy and round,
     and thins in a wave from left to right as the page scrolls on to the tree. It moves only with the scroll.
     The top bar's name rounds off as the title leaves. ── */
  (function () {
    var h = document.getElementById("title"), hero = document.querySelector(".hero"), brand = document.getElementById("brand");
    var REST = [900, 100], THIN = [100, 100], raf = 0, last = 0;
    function spacing(w) { return (-0.045 + 0.045 * (w - THIN[0]) / (REST[0] - THIN[0])).toFixed(4) + "em"; }  /* heavy letters get room; thin ones close up */
    var bw = 400, br = 30, brandHot = false;  /* the top bar's name: weight and roundness, rounded right off while hovered */
    h.textContent = "";
    var L = Array.from(title).map(function (ch) { var s = el("span", "ch", ch); h.appendChild(s); return { el: s, w: REST[0], r: REST[1] }; });
    function set(node, w, r, opsz) { node.style.fontVariationSettings = '"wght" ' + w.toFixed(1) + ', "ROND" ' + r.toFixed(1) + (opsz ? ', "opsz" ' + opsz : ""); }
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function ease(x) { return x * x * (3 - 2 * x); }
    function setL(l) { set(l.el, l.w, l.r, 32); l.el.style.letterSpacing = spacing(l.w); }
    if (reduced) { L.forEach(setL); return; }
    L.forEach(setL);  /* at rest before the first scroll */
    function frame(now) {
      var p = clamp(window.scrollY / (hero.offsetHeight * 0.55)), n = L.length, moving = false;
      var f = 1 - Math.exp(-Math.min(100, last ? now - last : 16.7) / 90);  /* follow by time, not by frame: the same glide at any frame rate */
      last = now;
      L.forEach(function (l, i) {
        var wave = ease(clamp((p - 0.4 * i / Math.max(1, n - 1)) / 0.6));  /* each letter a little after the one before */
        var w = REST[0] + (THIN[0] - REST[0]) * wave, r = REST[1] + (THIN[1] - REST[1]) * wave;
        l.w += (w - l.w) * f; l.r += (r - l.r) * f;  /* follow, never jump */
        if (Math.abs(w - l.w) > 0.5 || Math.abs(r - l.r) > 0.3) moving = true;
        setL(l);
      });
      var tw = 400 + 250 * p, tr = brandHot ? 100 : 30 + 70 * p;
      bw += (tw - bw) * f; br += (tr - br) * f;
      if (Math.abs(tw - bw) > 0.5 || Math.abs(tr - br) > 0.3) moving = true;
      set(brand, bw, br);
      raf = moving ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    window.addEventListener("scroll", kick, { passive: true });
    var home = brand.parentNode;
    ["pointerenter", "focus"].forEach(function (t) { home.addEventListener(t, function () { brandHot = true; kick(); }); });
    ["pointerleave", "blur"].forEach(function (t) { home.addEventListener(t, function () { brandHot = false; kick(); }); });
    kick();
  })();

  /* ── the design pillars, beside the title: each opens its text from the pillars note ── */
  if (PILLARS.length) {
    var pList = document.getElementById("pillar-list");
    PILLARS.forEach(function (p, i) {
      var li = el("li"), b = el("button");
      b.type = "button";
      b.appendChild(el("span", "p-n", String(i + 1))); b.appendChild(el("span", "p-name", p.name));
      if (p.body) b.addEventListener("click", function () { showNote({ title: p.name, body: "# " + (i + 1) + ". " + p.name + "\n\n" + p.body }, FILES.pillars || "Game Design Pillars", b); });
      else b.disabled = true;
      li.appendChild(b); pList.appendChild(li);
    });
    document.getElementById("pillars").hidden = false;
  }

  /* ── tooltips: anything with data-tip shows it in the page's own type after a short pause, never the browser's ── */
  var tipEl = el("div", "tip label"), tipT, tipFor = null;
  tipEl.setAttribute("role", "tooltip"); document.body.appendChild(tipEl);
  function tipShow(t) {
    tipFor = t; tipEl.textContent = t.dataset.tip; tipEl.classList.add("on");
    var r = t.getBoundingClientRect(), w = tipEl.offsetWidth, hgt = tipEl.offsetHeight, y = r.bottom + 6;
    if (y + hgt > window.innerHeight - 8) y = r.top - hgt - 6;
    tipEl.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8)) + "px"; tipEl.style.top = y + "px";
  }
  function tipHide() { clearTimeout(tipT); tipFor = null; tipEl.classList.remove("on"); }
  function tipAt(t, wait) { if (t === tipFor) return; tipHide(); if (t) { tipFor = t; tipT = setTimeout(function () { tipShow(t); }, wait); } }
  document.addEventListener("pointerover", function (e) { tipAt(e.target.closest ? e.target.closest("[data-tip]") : null, 450); });
  document.addEventListener("focusin", function (e) { var t = e.target.closest && e.target.closest("[data-tip]"); if (t && t.matches(":focus-visible")) tipAt(t, 0); });
  document.addEventListener("focusout", tipHide);
  document.addEventListener("pointerdown", tipHide);
  window.addEventListener("scroll", tipHide, { passive: true, capture: true });

  /* ── each section is a page: it unfolds once its top passes the reading line, 55% down the screen, and folds again only when scrolled back below it ── */
  function reveal(sec) { sec.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" }); }

  /* ── the overviews (Current design, Next tests, Notes): tabs in the top bar, each dropping its panel down under it, over the page.
     The same tab, Close, Esc, a click outside or a link to a step put it away. ── */
  var sheet = document.getElementById("sheet"), veil = document.getElementById("sheet-veil"), openTab = null, sheetT;
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function showTab(t) {
    if (t === openTab) return hideSheet();
    clearTimeout(sheetT);
    tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", String(on)); document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
    openTab = t; sheet.hidden = veil.hidden = false; sheet.scrollTop = 0;
    void sheet.offsetWidth; sheet.classList.add("on"); veil.classList.add("on");
  }
  function hideSheet() {
    if (!openTab) return;
    openTab = null;
    tabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); });
    sheet.classList.remove("on"); veil.classList.remove("on");
    sheetT = setTimeout(function () { sheet.hidden = veil.hidden = true; }, reduced ? 0 : 320);
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { showTab(t); }); });
  veil.addEventListener("click", hideSheet);
  veil.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });  /* the page under it stays put */
  sheet.addEventListener("click", function (e) { if (e.target.closest("[data-close], a[href^='#']")) hideSheet(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !openTab || !lb.hidden || document.querySelector("dialog[open]")) return;
    var t = openTab; hideSheet(); t.focus({ preventScroll: true });
  });
  /* the name in the top left goes home: the title page, with any tab put away */
  document.querySelector(".top .brand").addEventListener("click", function (e) {
    e.preventDefault();
    hideSheet();
    history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
  function hideSection(id) { document.getElementById("t-" + id).hidden = true; }  /* an overview with nothing in it: no tab */

  /* a link to a step (#AR-04, from a point, a meta link or the address bar) opens it; #current, #next or #notes opens that tab */
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1)), n = N[at[id]];
    var t = tabs.filter(function (x) { return x.getAttribute("aria-controls") === id && !x.hidden; })[0];
    if (t) { if (t !== openTab) showTab(t); return; }
    if (!n) return;
    hideSheet();  /* a step named in the address bar: put any open tab away to show it */
    if (n !== pinned) pin(n);
    var r = wrap.getBoundingClientRect();  /* followed from further down the page: bring the tree back into view */
    if (r.top < 0 || r.bottom > window.innerHeight) reveal(treeSec);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();


  /* ── current design ── */
  var vars = [];
  S.forEach(function (e) { if (vars.indexOf(e.variable) < 0) vars.push(e.variable); });
  var tb = document.getElementById("current-rows");
  vars.forEach(function (v) {
    var es = S.filter(function (e) { return e.variable === v; });
    var kept = es.filter(function (e) { return e.state === "kept"; }).pop();
    var opn = es.filter(function (e) { return e.state === "open"; });
    var tr = el("tr");
    tr.appendChild(el("td", null, v));
    tr.appendChild(el("td", kept ? null : "dropped", kept ? kept.change : opn.length ? "New, under test" : "Dropped"));
    var s = el("td"); if (kept) s.appendChild(link(kept.id)); else s.textContent = "—"; tr.appendChild(s);
    var u = el("td");
    if (opn.length) opn.forEach(function (o, k) { if (k) txt(u, "; "); u.appendChild(link(o.id)); txt(u, " " + o.change); });
    else u.textContent = "—";
    tr.appendChild(u); tb.appendChild(tr);
  });

  /* ── next tests: every open step, by branch, with what its Reflect says to test ── */
  var nb = document.getElementById("next-rows"), opens = S.filter(function (e) { return e.state === "open"; });
  function untested(e) { return /^not tested/i.test(e.observe || ""); }
  document.getElementById("next-lede").textContent = opens.length
    ? opens.length + " of " + S.length + " steps open · " + opens.filter(untested).length + " not tested yet"
    : "No open steps.";
  order.forEach(function (b) {
    var es = opens.filter(function (e) { return e.branch === b.name; });
    if (!es.length) return;
    var g = el("tr", "grp"), gd = el("td"), sw = laneSw(b);
    gd.colSpan = 5; gd.appendChild(sw); txt(gd, b.name); g.appendChild(gd); nb.appendChild(g);
    es.forEach(function (e) {
      var tr = el("tr"), id = el("td"), ch = el("td"), what = el("td"), own = el("td"), evd = el("td");
      id.appendChild(link(e.id));
      ch.appendChild(el("b", null, e.variable)); txt(ch, " " + e.change);
      var plan = (e.reflect || "").replace(/^pending[.;:,]?\s*/i, "");  /* "Pending; test whether…" reads as the test itself */
      plan = plan.replace(/`/g, "");  /* `file names` read as plain text, as in a note */
      if (plan) what.textContent = plan.charAt(0).toUpperCase() + plan.slice(1); else what.appendChild(el("span", "faint", "Not planned yet"));
      txt(evd, e.evidence || "none"); if (untested(e)) evd.appendChild(el("span", "faint", " · not tested"));
      own.className = "nx-own"; own.dataset.step = e.id; ownerIn(own, e);
      [id, ch, what, own, evd].forEach(function (c) { tr.appendChild(c); }); nb.appendChild(tr);
    });
  });
  if (!opens.length) hideSection("next");

  /* ── notes: every note and foundational document, the notes not assigned to a step yet first. Each opens its note. ── */
  var nrows = document.getElementById("note-rows"), all = Object.keys(NOTES);
  var notes = all.filter(function (k) { return NOTES[k].type !== "foundation"; }), loose = notes.filter(function (k) { return !NOTES[k].steps.length; });
  document.getElementById("notes-lede").textContent = notes.length + " note" + (notes.length === 1 ? "" : "s") + (loose.length ? " · " + loose.length + " not assigned yet" : "");
  [["Not assigned yet", loose], ["Assigned to steps", notes.filter(function (k) { return NOTES[k].steps.length; })],
   ["Foundational", all.filter(function (k) { return NOTES[k].type === "foundation"; })]].forEach(function (grp) {
    if (!grp[1].length) return;
    var g = el("tr", "grp"), gd = el("td", null, grp[0] + " · " + grp[1].length);
    gd.colSpan = 4; g.appendChild(gd); nrows.appendChild(g);
    grp[1].forEach(function (k) {
      var o = NOTES[k], tr = el("tr"), t = el("td"), pl = el("td", "faint"), st = el("td", "n-steps"), ss = el("td", "faint"), b = el("button", "ln", o.title);
      b.type = "button"; b.dataset.tip = k; b.addEventListener("click", function () { showNote(o, k, b); });
      var nt = el("span", "nt"); nt.appendChild(el("span", "n-ic glyph", ICON.note)); nt.appendChild(b); t.appendChild(nt);
      var pn = o.pillars.map(pillarNo).filter(Boolean).sort(function (a, b) { return a - b; });
      pl.textContent = pn.length ? pn.map(function (x) { return "P" + x; }).join(" ") : "—";
      if (pn.length) pl.dataset.tip = pn.map(function (x) { return x + ". " + PILLARS[x - 1].name; }).join(" · ");
      o.steps.forEach(function (id) { var sp = el("span", "n-step"); sp.dataset.step = id; sp.appendChild(link(id)); st.appendChild(sp); });
      if (!o.steps.length) st.appendChild(el("span", "faint", "Not assigned"));
      ss.textContent = o.status;
      [t, pl, st, ss].forEach(function (c) { tr.appendChild(c); }); nrows.appendChild(tr);
    });
  });
  if (!all.length) hideSection("notes");

  /* ── settings: the owners from Settings.md, each with the steps they own (the editor makes the rows editable) ── */
  var orows = document.getElementById("owner-rows");
  function ownedRows() {  /* each owner's row with the steps that name them, and the lede; run again, in place, when a step's owner changes */
    var heads = S.filter(function (e) { return e.lead === e.id; });  /* a branch's major step: its owner owns the branch */
    var owned = heads.filter(function (e) { return e.own; });
    document.getElementById("owners-lede").textContent = OWNERS.length
      ? OWNERS.length + " owner" + (OWNERS.length === 1 ? "" : "s") + " · " + owned.length + " of " + heads.length + " branches owned"
      : "No owners yet. Add them to the table in " + (FILES.settings || "Changelog/Settings.md") + ", or here while the editor runs; then any step can be given one.";
    OWNERS.forEach(function (o) {
      var tr = Array.prototype.filter.call(orows.children, function (r) { return r.dataset.owner === o.name; })[0], st;
      if (!tr) {
        tr = el("tr"); st = el("td", "n-steps"); tr.dataset.owner = o.name;
        tr.appendChild(el("td", "o-name", o.name)); tr.appendChild(el("td", "o-role" + (o.role ? "" : " faint"), o.role || "—"));
        var cc = el("td", "o-col"), sw = el("span", "lane-sw");  /* their colour: their branches' lines and points */
        sw.style.background = ownerColour(o.name) || UNOWNED; cc.appendChild(sw); txt(cc, o.colour || "none");
        tr.appendChild(cc); tr.appendChild(st); orows.appendChild(tr);
      } else {
        st = tr.querySelector(".n-steps");
        Array.prototype.slice.call(st.children).forEach(function (c) { if (!c.classList.contains("n-x")) c.remove(); });  /* the editor's × stays */
      }
      var x = st.querySelector(".n-x"), mine = S.filter(function (e) { return e.own === o.name; });  /* a major step with its branch's name */
      mine.forEach(function (e) { var sp = el("span", "n-step"); sp.appendChild(link(e.id)); if (e.lead === e.id) txt(sp, " " + e.branch); st.insertBefore(sp, x); });
      if (!mine.length) st.insertBefore(el("span", "faint", "None yet"), x);
    });
    orows.querySelectorAll(".o-stray").forEach(function (r) { r.remove(); });
    var stray = [];  /* names on a step but not in the table, each with its steps: the build warns too */
    S.forEach(function (e) {
      if (!e.own || ownerOf(e.own)) return;
      var r = stray.filter(function (x) { return x.name === e.own; })[0];
      if (!r) stray.push(r = { name: e.own, steps: [] });
      r.steps.push(e.id);
    });
    if (stray.length) {
      var og = el("tr", "grp o-stray"), ogd = el("td", null, "Not in the table · " + stray.length + " name" + (stray.length === 1 ? "" : "s"));
      ogd.colSpan = 4; og.appendChild(ogd); orows.appendChild(og);
      stray.forEach(function (r) {
        var tr = el("tr", "o-stray"), st = el("td", "n-steps");
        r.steps.forEach(function (id) { var sp = el("span", "n-step"); sp.appendChild(link(id)); st.appendChild(sp); });
        tr.appendChild(el("td", null, r.name)); tr.appendChild(el("td", "faint", "—")); tr.appendChild(el("td", "faint", "—")); tr.appendChild(st); orows.appendChild(tr);
      });
    }
  }
  ownedRows();

  /* ── legend: a popover that opens under the [ i ] ── */
  var info = document.getElementById("info"), pop = document.getElementById("legend");
  pop.addEventListener("beforetoggle", function (e) { if (e.newState === "open") pop.style.top = info.getBoundingClientRect().bottom + 12 + "px"; });
  function swatch(n) { var s = sv("svg", { width: 18, height: 18, viewBox: "0 0 18 18", "aria-hidden": "true" }); s.appendChild(mark(n, 9, 9)); return s; }
  var ls = document.getElementById("legend-status");
  STATES.forEach(function (s) {
    var li = el("li"); li.appendChild(swatch({ kind: "step", scale: "major", state: s }));
    li.appendChild(el("span", "label", STATUS[s][0])); li.appendChild(el("span", "faint", STATUS[s][1])); ls.appendChild(li);
  });
  var lsc = document.getElementById("legend-scale");
  [[{ kind: "step", scale: "major", state: "kept", start: true }, "Start", "sunburst: the first step, where the tree begins"],
   [{ kind: "step", scale: "major", state: "kept" }, "Major", "scalloped: " + (data.major || "a core change; opens a branch")],
   [{ kind: "step", scale: "minor", state: "kept" }, "Minor", "soft square: " + (data.minor || "any other change; stays on its branch")],
   [{ kind: "merge" }, "Merge", "puffy diamond: a settled branch rejoins its base, or joins another branch that carries on"],
   ["branch", "Branch", "its line in its major step's owner's colour, each point in its own step's owner's (purple: nobody's); folded to its major step, its name and number of steps after it; click either to show every step"],
   ["img", "Images", "the number of images on a step"],
   ["note", "Notes", "the number of notes assigned to a step"]].forEach(function (x) {
    var li = el("li"), ic;
    if (x[0] === "branch") { ic = el("span", "lane-sw"); ic.style.background = artColour(1); }
    else if (typeof x[0] === "string") { ic = el("span", "glyph", ICON[x[0]]); ic.setAttribute("aria-hidden", "true"); }
    li.appendChild(ic || swatch(x[0]));
    li.appendChild(el("span", "label", x[1])); li.appendChild(el("span", "faint", x[2])); lsc.appendChild(li);
  });

  var le = document.getElementById("legend-evidence");
  EVID.forEach(function (x, i) {
    var n = { kind: "step", scale: "major", state: "kept", evidence: x[0] }, li = el("li"), s = swatch(n);
    li.appendChild(s); li.appendChild(el("span", "label", x[0])); li.appendChild(el("span", "faint", x[1])); le.appendChild(li);
  });

  /* ── the Guide tab: Changelog/Guide.md, laid out from its headings ── */
  (function () {
    /* each level drawn with what the tree draws: its lines (.edge), point shapes (mark) and note column (.att) */
    function art(lines, marks, extra) {
      var a = sv("svg", { "class": "guide-art", viewBox: "0 0 160 64", "aria-hidden": "true" });
      lines.forEach(function (l) { var p = sv("path", { "class": "edge", d: l[1] }); p.style.setProperty("--c", artColour(l[0])); a.appendChild(p); });
      marks.forEach(function (m) { a.appendChild(mark(m[0], m[1], m[2], artColour(m[3]))); });
      if (extra) extra(a);
      return a;
    }
    var kept = function (scale, more) { return Object.assign({ kind: "step", scale: scale, state: "kept" }, more); };
    var ART = {
      1: function () {  /* a branch forks off the trunk with a major step, and merges back */
        return art([[0, "M12 46 L148 46"], [1, "M40 46 C52 46 50 18 64 18 L100 18 C114 18 112 46 124 46"]],
          [[kept("major", { start: true }), 12, 46, 0], [kept("minor"), 40, 46, 0], [kept("major"), 70, 18, 1], [kept("minor"), 100, 18, 1],
           [{ kind: "merge" }, 124, 46, 0], [{ kind: "step", scale: "minor", state: "open" }, 148, 46, 0]]);
      },
      2: function () {  /* a step kept on its evidence, then the next one, open and under test */
        return art([[1, "M16 46 L144 46"]], [[kept("major", { evidence: "playtest" }), 52, 46, 1], [{ kind: "step", scale: "minor", state: "open" }, 108, 46, 1]]);
      },
      3: function () {  /* a step with its column of notes above it */
        return art([[1, "M16 46 L144 46"]], [[kept("minor"), 80, 46, 1]], function (a) {
          var g = sv("g", { "class": "att" });
          g.appendChild(sv("line", { "class": "att-line", x1: 80, x2: 80, y1: 37, y2: 31 }));
          [0, 1].forEach(function (k) {
            var i = sv("g", { "class": "att-i", transform: "translate(75 " + (31 - (k + 1) * SLOT + 3) + ")" }), t = sv("text", { "class": "g", x: 5, y: 9.5 });
            t.textContent = ICON.note; i.appendChild(t); g.appendChild(i);
          });
          a.appendChild(g);
        });
      }
    };
    var g = document.getElementById("guide");
    if (data.guide && window.marked) g.innerHTML = marked.parse(data.guide); else g.textContent = data.guide || "";
    g.querySelectorAll("a").forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });
    g.querySelectorAll(":not(pre) > code").forEach(function (c) {  /* a file or folder of the repo, e.g. `Notes/` or `Changelog/Guide.md` */
      if (/^[A-Z][\w .-]*\/([\w .-]+\/)*([\w .-]+\.md)?$/.test(c.textContent)) c.after(opener(c.textContent));
    });
    // The intro, with its ### parts (files, folders, ways to edit) as boxes. Then a card per ## section: "1. …" sections
    // are the log's levels, side by side, each drawn with the tree's own marks; sections after a *** line are troubleshooting.
    var intro = el("div", "guide-intro"), card = intro, box = null, apart = false, levels = null;
    Array.prototype.slice.call(g.children).forEach(function (c, i) {
      if (!i) g.insertBefore(intro, c);
      if (c.tagName === "HR") { apart = true; c.remove(); return; }
      if (c.tagName === "H2") {
        var lvl = /^(\d+)\.\s*/.exec(c.textContent);
        if (lvl && !apart) {
          levels = levels || g.appendChild(el("div", "guide-levels"));
          card = levels.appendChild(el("section", "guide-card guide-level"));
          if (ART[lvl[1]]) card.appendChild(ART[lvl[1]]());
          c.firstChild.textContent = c.firstChild.textContent.replace(lvl[0], "");
          c.insertBefore(el("span", "p-n guide-no", lvl[1]), c.firstChild);
          card.appendChild(c);
          card = card.appendChild(el("div", "guide-text"));
          box = card.parentNode.appendChild(el("aside", "guide-eg"));
          return;
        }
        card = g.appendChild(el("section", "guide-card" + (apart ? " guide-trouble" : "")));
        box = null;
      }
      if (card === intro && c.tagName === "H3") box = intro.appendChild(el("div", "guide-box guide-box-" + intro.querySelectorAll(".guide-box").length));
      if (card.className === "guide-text" && (c.tagName === "PRE" || (c.tagName === "P" && /:$/.test(c.textContent) && c.nextElementSibling && c.nextElementSibling.tagName === "PRE"))) box.appendChild(c);
      else (card === intro ? box || card : card).appendChild(c);
    });
  })();

  /* ── the game as it stands (optional, escaped HTML made by build.py) ── */
  if (data.description) {
    document.getElementById("t-desc").hidden = false;
    var dm = document.getElementById("desc-meta");
    txt(dm, "Rewritten with every step · as of ");
    dm.appendChild(link(data.description.as_of));
    if (data.description.updated) txt(dm, " · " + data.description.updated);
    document.getElementById("desc").innerHTML = data.description.html;
  }

  /* ── the accordion: number the visible bars and sections for the sticky stacking, and unfold the ones reached ── */
  var secs = Array.prototype.filter.call(document.querySelectorAll("main section"), function (sec) { return !sec.hidden; });
  secs.forEach(function (sec, i) { sec.style.setProperty("--i", i); document.getElementById(sec.getAttribute("aria-labelledby")).style.setProperty("--i", i); });
  document.documentElement.style.setProperty("--n", secs.length);
  var pages = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.classList.toggle("on", e.isIntersecting || (e.rootBounds && e.boundingClientRect.top < e.rootBounds.top));
      if (e.isIntersecting && e.target === treeSec) place();
    });
  }, { rootMargin: "-85% 0px -14% 0px" });  /* unfolds as its top scrolls into the bottom 15% of the screen */
  var here = new IntersectionObserver(function (es) {  /* the bar of the section across the middle of the screen is the dark one */
    es.forEach(function (e) {
      document.getElementById(e.target.getAttribute("aria-labelledby")).classList.toggle("cur", e.isIntersecting);
      if (e.target !== treeSec) return;
      if (treeHere && !e.isIntersecting) {  /* left the tree (up to the title or on to another section): no step or guide stays open */
        if (current) close();
        if (pop.matches(":popover-open")) pop.hidePopover();
      }
      treeHere = e.isIntersecting;
    });
  }, { rootMargin: "-50% 0px -49% 0px" });
  secs.forEach(function (sec) { pages.observe(sec); here.observe(sec); });

  /* ── the tree has two sizes ──
     Compact: in the first frame, under the title, its lanes about half as tall, or tighter where the title and the tree need it to fit on one screen.
     Wide: in its own frame, its lanes as tall as leave room for a step card (tighter on a short screen).
     It goes wide once its top passes the middle of the screen, panning across to the newest step, and compact again above that (wideCheck). */
  var treeHere = false, laneWide = LANE_FULL, laneSmall = 16, colSmall = COL_FULL, colWide = COL_FULL, wide = null, raf = 0;
  var wv = 0, free = 0;  /* the tree's width and the height free for it, in its units (screen sizes are divided by K) */
  function fill(p, short) {  /* the column width that spreads plan p's points over the width, each branch's label still in view after its last point */
    var c = (wv - 2 * PX) / Math.max(1, p.cols - 1);
    order.forEach(function (b) { var k = p.gone[b.name] ? 0 : p.col[lastOwn(b)]; if (k > 0) c = Math.min(c, (wv - PX - (short ? 30 + String(b.steps).length * 7.5 : b.labelW)) / k); });
    return Math.max(12, c);
  }
  function laneFor(p) { return Math.max(26, Math.min(LANE_FULL, (free - PY_FULL - AXIS_FULL - 6) / Math.max(1, p.rows - 1))); }
  function wideSizes() {  /* open, for the plan it is going to: lanes as tall as leave room for a step card, columns at least COL_FULL */
    laneWide = laneFor(goal);
    colWide = Math.max(COL_FULL, fill(goal));  /* with few points it fills the width too */
  }
  function sizes() {  /* both sizes, from the screen: only on a resize, since the title's height changes with the compact tree's */
    measureK();
    var barH = document.getElementById("h-tree").offsetHeight;
    wv = wrap.clientWidth / K;
    free = (window.innerHeight - topBar.offsetHeight - barH) / K - 300 - 72;  /* 300: room for the step panel, notes and all */
    var hero = document.querySelector(".hero"), rows = Math.max(1, flat.rows - 1);
    hero.style.minHeight = "";
    var under = (window.innerHeight - topBar.offsetHeight - hero.offsetHeight - barH) / K - 32;  /* left under the title at its natural height */
    laneSmall = Math.max(10, Math.min(laneFor(flat) * 0.55, (under - PY_SMALL - AXIS_SMALL - 6) / rows));  /* always clearly compact, so opening it shows */
    var compactH = 16 + PY_SMALL + rows * laneSmall + AXIS_SMALL + 6 + 16;  /* the compact tree with its padding: always folded, so the title never moves */
    hero.style.minHeight = window.innerHeight - topBar.offsetHeight - barH - compactH * K + "px";  /* the title takes the rest, so the tree sits at the bottom */
    colSmall = fill(flat, true);  /* compact, the points spread over exactly the width (the numbers are hidden, so it can get tight) */
    labels();
    wideSizes();
  }
  function fitTree() {
    cancelAnimationFrame(raf); from = goal; mixT = 1;
    sizes();
    lay(wide ? laneWide : laneSmall, wide ? colWide : colSmall, wide ? AXIS_FULL : AXIS_SMALL, wide ? PY_FULL : PY_SMALL);
    if (current) place();
  }
  function showPoints() {  /* the points the plan hides fade as they fold into the point before them, and leave the tab order */
    N.forEach(function (n, i) {
      var a = nodeEls[n.id], off = !goal.vis[i];
      a.classList.toggle("hid", off);
      if (off) { a.setAttribute("tabindex", "-1"); a.setAttribute("aria-hidden", "true"); } else { a.removeAttribute("tabindex"); a.removeAttribute("aria-hidden"); }
      if (parts[i].att) parts[i].att.g.classList.toggle("hid", off);
    });
    order.forEach(function (b, i) { edges[i].line.classList.toggle("gone", !!goal.gone[b.name]); edges[i].label.classList.toggle("gone", !!goal.gone[b.name]); });
    stubs.forEach(function (st) {  /* a stub stands for its branch while it is folded away, on the open tree, and not inside another folded one */
      var on = !!goal.stubbed[st.b.name];
      st.a.classList.toggle("hid", !on);
      if (on) st.a.removeAttribute("tabindex"); else st.a.setAttribute("tabindex", "-1");
    });
    order.forEach(function (b) {  /* a folded branch's major says what clicking it does */
      var a = nodeEls[N[b.rows[0]].id], base = a.dataset.label || (a.dataset.label = a.getAttribute("aria-label"));
      a.setAttribute("aria-label", base + (b.steps > 1 && goal.open !== b.name ? "; opens " + b.name + ", " + b.count : ""));
    });
  }
  /* the tree goes to its size (wide or compact) and its points to the plan for the open branch, in one 0.8s move.
     pan: where it scrolls meanwhile when no step is pinned ("end", "start" or nowhere) */
  function goTo(first, pan) {
    var next = plan(wide ? expanded : null, !!wide);
    if (first) from = next;
    else {  /* from wherever it is now, even mid-move */
      var now = { col: N.map(function (n, i) { return C(i); }), row: {}, rows: rowsNow() };
      order.forEach(function (b) { now.row[b.name] = R(b.name); });
      discarded.forEach(function (d) { now.row["~" + d.name] = R("~" + d.name); });
      from = now;
    }
    goal = next; mixT = 0;
    showPoints(); wideSizes(); labels();
    var t0 = performance.now(), lF = LANE, lT = wide ? laneWide : laneSmall, cF = COL, cT = wide ? colWide : colSmall,
      aF = AXIS, aT = wide ? AXIS_FULL : AXIS_SMALL, pF = PY, pT = wide ? PY_FULL : PY_SMALL;
    cancelAnimationFrame(raf);
    (function step(now) {
      var k = first || reduced ? 1 : Math.min(1, (now - t0) / 800), e = 1 - Math.pow(1 - k, 3);
      mixT = e;
      lay(lF + (lT - lF) * e, cF + (cT - cF) * e, aF + (aT - aF) * e, pF + (pT - pF) * e);
      if (pinned) keepInView(pinned.id, true);
      else if (pan === "end") wrap.scrollLeft = wrap.scrollWidth;  /* opening grows to the left, so the newest step (the current one) stays in view */
      else if (pan === "start") wrap.scrollLeft = 0;
      if (current) place();
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  function setWide(on) {
    if (on === wide) return;
    var first = wide === null;
    wide = on;
    treeSec.classList.toggle("compact", !on);
    if (!on) hideTip();
    goTo(first, on ? (first ? null : "end") : "start");  /* compact, the tree is always folded */
  }
  function setOpen(name) {  /* the one branch shown step by step; null folds them all */
    if (name === expanded) return;
    expanded = name;
    if (wide) goTo(false);
  }
  window.addEventListener("resize", fitTree);
  var wrapW = 0;
  new ResizeObserver(function () { if (wrap.clientWidth !== wrapW) { wrapW = wrap.clientWidth; fitTree(); } }).observe(wrap);  /* width only, e.g. the page scrollbar appearing after the first layout; its height follows the tree */
  fitTree();
  function wideCheck() {  /* opens once its top passes 45% of the screen, closes below 65%: the gap stops it flicking at the line */
    var top = treeSec.getBoundingClientRect().top / window.innerHeight;
    if (wide === null) setWide(top < .5); else if (!wide && top < .45) setWide(true); else if (wide && top > .65) setWide(false);
  }
  window.addEventListener("scroll", wideCheck, { passive: true });
  window.addEventListener("resize", wideCheck);
  wideCheck();

  /* ── search: one box for the whole log (steps, branches, notes), opened with / or Ctrl+K. While it is open the tree dims
     every point that doesn't match. Each tab has its own box that filters its rows. ── */
  function hay(parts) { return parts.filter(Boolean).join(" \n ").toLowerCase(); }
  function hits(h, q) { return q.split(/\s+/).filter(Boolean).every(function (t) { return h.indexOf(t) >= 0; }); }
  function stepHay(n) { return hay([n.id, n.variable, n.change, n.branch, n.state, n.evidence, n.owner, n.plan, n.act, n.observe, n.reflect].concat((n.notes || []).map(function (k) { return NOTES[k].title; }))); }
  var FIND = S.map(function (n) {
    return { kind: "step", n: n, head: hay([n.id, n.variable, n.change]), h: stepHay(n) };
  }).concat(order.map(function (b) { return { kind: "branch", b: b, head: b.name.toLowerCase(), h: hay([b.name, b.base, "branch"]) }; }),
    Object.keys(NOTES).map(function (k) { var o = NOTES[k]; return { kind: "note", k: k, o: o, head: o.title.toLowerCase(), h: hay([o.title, k, o.type, o.status, o.body]) }; }));
  var finder = el("div", "finder"), fq = el("input", "find-q"), flist = el("ul", "find-list"), fopen = el("button", "top-find", "Search"), fAt = -1, fShown = [];
  finder.hidden = true; finder.setAttribute("role", "dialog"); finder.setAttribute("aria-label", "Search the log");
  fq.type = "search"; fq.placeholder = "Search steps, branches and notes"; fq.setAttribute("aria-label", "Search the log"); fq.setAttribute("autocomplete", "off");
  flist.setAttribute("role", "listbox"); flist.id = "find-list"; fq.setAttribute("aria-controls", "find-list");
  finder.appendChild(fq); finder.appendChild(flist);
  document.body.appendChild(finder);
  fopen.type = "button"; fopen.dataset.tip = "Search the log · /"; fopen.setAttribute("aria-label", "Search the log");
  fopen.textContent = ""; fopen.appendChild(el("span", "tf-ic", "\u2315")); fopen.appendChild(el("span", "tf-t", "Search"));  /* ⌕, Allo's own */
  document.querySelector(".top").insertBefore(fopen, document.querySelector(".top .tabs"));
  fopen.addEventListener("click", function () { if (finder.hidden) openFind(); else closeFind(); });
  function snippet(it, q) {  /* where the first word matched, if not in the title */
    var t = q.split(/\s+/)[0], n = it.n;
    if (!t || it.head.indexOf(t) >= 0) return it.kind === "step" ? n.change : it.kind === "note" ? it.k : "branch · " + it.b.rows.filter(function (i) { return N[i].kind === "step" && N[i].branch === it.b.name; }).length + " steps";
    var src = it.kind === "step" ? PAOR.map(function (p) { return n[p[0]] || ""; }).concat([n.branch, n.evidence]).join(" · ") : it.kind === "note" ? it.o.body.replace(/[#*`>\[\]]/g, "") : it.b.name;
    var i = src.toLowerCase().indexOf(t);
    return i < 0 ? "" : (i > 30 ? "…" : "") + src.slice(Math.max(0, i - 30), i + 60).replace(/\s+/g, " ") + "…";
  }
  function findRender() {
    var q = fq.value.trim().toLowerCase();
    fShown = q ? FIND.filter(function (it) { return hits(it.h, q); }).sort(function (a, b) { return hits(b.head, q) - hits(a.head, q); }).slice(0, 40) : [];
    flist.innerHTML = "";
    fShown.forEach(function (it, i) {
      var li = el("li", "find-i"), ic, main;
      li.id = "fi-" + i; li.setAttribute("role", "option");
      if (it.kind === "step") { ic = point(it.n); main = el("span"); main.appendChild(el("b", null, it.n.id + " " + it.n.variable)); }
      else if (it.kind === "branch") { ic = laneSw(it.b); main = el("b", null, it.b.name); }
      else { ic = el("span", "glyph", ICON.note); main = el("b", null, it.o.title); }
      li.appendChild(ic); li.appendChild(main); li.appendChild(el("span", "faint", snippet(it, q)));
      li.addEventListener("pointermove", function () { findMove(i); });
      li.addEventListener("pointerdown", function (e) { e.preventDefault(); });
      li.addEventListener("click", function () { findGo(it); });
      flist.appendChild(li);
    });
    if (q && !fShown.length) flist.appendChild(el("li", "find-none faint", "Nothing matches “" + fq.value.trim() + "”."));
    findMove(fShown.length ? 0 : -1);
    Object.keys(nodeEls).forEach(function (id) {  /* the tree shows where the matches are */
      var n = N[at[id]], on = !q || (n.kind === "step" ? hits(FIND[S.indexOf(n)].h, q) : hits(hay([n.from, n.into, n.change, "merge"]), q));
      nodeEls[id].classList.toggle("dim", !on);
    });
  }
  function findMove(i) {
    var old = flist.querySelector(".act"); if (old) old.classList.remove("act");
    fAt = i; var li = flist.children[i];
    if (li && fShown[i]) { li.classList.add("act"); li.scrollIntoView({ block: "nearest" }); fq.setAttribute("aria-activedescendant", li.id); }
    else fq.removeAttribute("aria-activedescendant");
  }
  function findGo(it) {
    closeFind();
    if (it.kind === "note") return showNote(it.o, it.k, fopen);
    hideSheet();
    pin(it.kind === "step" ? it.n : N[it.b.rows.filter(function (r) { return N[r].kind === "step" && N[r].branch === it.b.name; })[0]] || N[it.b.rows[0]]);
  }
  function openFind() { finder.hidden = false; fopen.setAttribute("aria-expanded", "true"); fq.focus(); fq.select(); findRender(); }
  function closeFind() {
    if (finder.hidden) return;
    finder.hidden = true; fopen.setAttribute("aria-expanded", "false");
    Object.keys(nodeEls).forEach(function (id) { nodeEls[id].classList.remove("dim"); });
  }
  fq.addEventListener("input", findRender);
  fq.addEventListener("keydown", function (e) {
    var n = fShown.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (n) findMove((fAt + (e.key === "ArrowDown" ? 1 : n - 1)) % n); }
    else if (e.key === "Enter") { e.preventDefault(); if (fShown[fAt]) findGo(fShown[fAt]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeFind(); fopen.focus({ preventScroll: true }); }
  });
  document.addEventListener("pointerdown", function (e) { if (!finder.hidden && !finder.contains(e.target) && e.target !== fopen) closeFind(); });

  /* each tab's own search: it keeps the rows (or the Guide's sections) that match, and their group headings */
  Array.prototype.forEach.call(document.querySelectorAll(".sheet-page"), function (page) {
    var head = page.querySelector(".sheet-head"); if (!head) return;
    var q = el("input", "find-in"), none = el("p", "find-none faint"), name = head.querySelector("h2").textContent;
    q.type = "search"; q.placeholder = "Search " + name + "  /"; q.setAttribute("aria-label", "Search " + name); q.setAttribute("autocomplete", "off");
    none.hidden = true;
    head.insertBefore(q, head.querySelector("[data-close]"));
    head.parentNode.insertBefore(none, head.nextSibling);
    function filter() {
      var v = q.value.trim().toLowerCase(), shown = 0;
      var units = page.querySelectorAll(".guide-box, .guide-card, tbody tr:not(.grp)");
      Array.prototype.forEach.call(units, function (u) { var on = !v || hits(u.textContent.toLowerCase(), v); u.hidden = !on; if (on) shown++; });
      Array.prototype.forEach.call(page.querySelectorAll("tbody tr.grp"), function (g) {  /* a group heading stays while any of its rows do */
        var r = g.nextElementSibling, any = false;
        while (r && !r.classList.contains("grp")) { any = any || !r.hidden; r = r.nextElementSibling; }
        g.hidden = !any;
      });
      none.textContent = "Nothing in " + name + " matches “" + q.value.trim() + "”."; none.hidden = !v || shown > 0;
    }
    q.addEventListener("input", filter);
    q.addEventListener("keydown", function (e) { if (e.key === "Escape" && q.value) { e.preventDefault(); e.stopPropagation(); q.value = ""; filter(); } });  /* Esc empties it first, then closes the tab */
  });

  /* ── keys: every action has one, named in its tooltip; ? lists them. Keys named on a button in the step panel (data-key) press it. ── */
  var KEYS = [
    ["Anywhere", "/", "Search: the open tab, or the whole log"], ["Anywhere", "Ctrl K", "Search the whole log"], ["Anywhere", "1 – 5", "Current design, Next tests, Notes, Guide, Settings"],
    ["Anywhere", "H", "Back to the title"], ["Anywhere", "T", "Go to the tree"], ["Anywhere", "?", "This list"],
    ["Anywhere", "Esc", "Close the top-most thing: a menu, the search, a tab, the step"],
    ["Tree", "← →", "Previous or next step"], ["Tree", "Home  End", "First or last step"], ["Tree", "C", "Copy a link to the open step"],
    ["Menus and search", "↑ ↓  Enter", "Choose"], ["Menus and search", "Type", "Filter a long menu"]
  ];
  function showKeys() {
    var d = el("dialog", "ask keys"), t = el("table"), tb = el("tbody"), grp = null;
    d.setAttribute("aria-label", "Keys"); d.appendChild(el("h2", "label", "Keys"));
    KEYS.forEach(function (k) {
      if (k[0] !== grp) { grp = k[0]; var g = el("tr", "grp"), gd = el("td", null, grp); gd.colSpan = 2; g.appendChild(gd); tb.appendChild(g); }
      var tr = el("tr"); tr.appendChild(el("td", "kbd", k[1])); tr.appendChild(el("td", null, k[2])); tb.appendChild(tr);
    });
    t.appendChild(tb); d.appendChild(t);
    var row = el("div", "ask-row"), shut = el("button", "bk", "Close"); shut.type = "button"; shut.addEventListener("click", function () { d.close(); });
    row.appendChild(shut); d.appendChild(row);
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); shut.focus();
  }
  var TABKEY = { "1": "current", "2": "next", "3": "notes", "4": "guide-panel", "5": "settings-panel" };
  document.addEventListener("keydown", function (e) {
    var k = e.key, mod = e.ctrlKey || e.metaKey;
    if (mod && !e.altKey && !e.shiftKey && k.toLowerCase() === "k") { e.preventDefault(); openFind(); return; }
    if (mod || e.altKey || e.defaultPrevented) return;
    if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
    if (document.querySelector("dialog[open], .menu:popover-open") || !lb.hidden || !finder.hidden) return;
    if (k === "/") { e.preventDefault(); var tq = openTab && document.getElementById(openTab.getAttribute("aria-controls")).querySelector(".find-in"); if (tq) tq.focus(); else openFind(); return; }
    if (k === "?") { e.preventDefault(); showKeys(); return; }
    if (TABKEY[k]) { var t = tabs.filter(function (x) { return x.getAttribute("aria-controls") === TABKEY[k] && !x.hidden; })[0]; if (t) { e.preventDefault(); showTab(t); } return; }
    if (openTab) return;
    if (k === "h" || k === "H") { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); return; }
    if (k === "t" || k === "T") { e.preventDefault(); reveal(treeSec); return; }
    if (!current || e.target.closest && e.target.closest("[aria-haspopup]")) return;
    var b = box.querySelector('[data-key="' + k.toLowerCase() + '"]');  /* the step panel's own keys: C copy, and the editor's */
    if (b && !b.disabled) { e.preventDefault(); b.focus({ preventScroll: true }); if (!/^(INPUT|TEXTAREA)$/.test(b.tagName)) b.click(); }
  });

  /* the files behind the tabs and the tree, opened from their heads */
  var HEADS = { current: FILES.changelog, next: FILES.changelog, notes: FILES.notes && FILES.notes + "/", "guide-panel": FILES.guide, "settings-panel": FILES.settings };
  Object.keys(HEADS).forEach(function (id) { var h = document.querySelector("#" + id + " .sheet-head"); if (HEADS[id] && h) h.insertBefore(opener(HEADS[id]), h.querySelector("[data-close]")); });
  if (FILES.changelog) document.getElementById("h-tree").insertBefore(opener(FILES.changelog), document.getElementById("info"));
  if (discarded.length) {  /* Show discarded: every discarded branch as a lane of its own again; remembered in this browser */
    var gt = el("button", "bk gone-t"), gtSay = function () {
      gt.textContent = (showGone ? "Hide" : "Show") + " discarded";
      gt.setAttribute("aria-pressed", String(showGone));
      gt.dataset.tip = (showGone ? "Fold the " : "Show the ") + discarded.length + " discarded branch" + (discarded.length > 1 ? "es" : "") + (showGone ? " into their ✕ stubs" : " as lanes");
    };
    gt.type = "button"; gtSay();
    gt.addEventListener("click", function () {
      showGone = !showGone; gtSay();
      try { localStorage.setItem(GONE_KEY, showGone ? "1" : "0"); } catch (e) {}
      flat = plan(null, false); sizes(); goTo(false);
    });
    document.getElementById("h-tree").insertBefore(gt, document.getElementById("info"));
  }

  function paint() {  /* every line, stub, point and swatch in its owner's colour again, once a step's owner changes */
    order.forEach(function (b, i) { edges[i].line.style.setProperty("--c", branchColour(b)); edges[i].label.style.setProperty("--c", branchColour(b)); });
    stubs.forEach(function (st) { st.a.style.setProperty("--c", branchColour(st.b)); });
    N.forEach(function (n, r) { parts[r].g.style.setProperty("--c", stepColour(n)); });
    document.querySelectorAll(".lane-sw[data-branch]").forEach(function (sw) { sw.style.background = branchColour(B[sw.dataset.branch]); });
    document.querySelectorAll(".pt").forEach(function (sp) {  /* the points beside step IDs, in panels and lists */
      var a = sp.closest("[href^='#']"), n = a && N[at[a.getAttribute("href").slice(1)]], g = sp.querySelector("g");
      if (n && n.branch && g) g.style.setProperty("--c", stepColour(n));
    });
  }

  /* what the editor (changelog-edit.js) builds on: the data, the panel, and the hooks it fills in */
  window.ChangelogPage = {
    data: data, N: N, S: S, B: B, at: at, OWNERS: OWNERS, COLOURS: COLOURS, STATUS: STATUS, STATES: STATES, EVID: EVID, PAOR: PAOR, ext: ext, box: box, treeSec: treeSec,
    el: el, lastOwn: lastOwn, open: open, pin: pin, close: close, reopen: reopen, blurPanel: blurPanel, swapIn: swapIn, point: point, link: link, keys: KEYS,
    showNote: showNote, hideNote: hideImage, lbNote: lbNote, lbTools: lbTools, lbCap: lbCap, opener: opener,
    current: function () { return current; }, pinned: function () { return pinned; },
    ownerChanged: function (id, name) {  /* a step's owner was saved: show it everywhere without a reload, and on the minor steps that take it */
      N[at[id]].own = name;
      S.forEach(function (s) { s.owner = s.own || (N[at[s.lead]] || {}).own || ""; });
      document.querySelectorAll("#next-rows .nx-own").forEach(function (td) { var s = N[at[td.dataset.step]]; if (s) { td.textContent = ""; ownerIn(td, s); } });
      ownedRows();
      FIND.forEach(function (f) { if (f.kind === "step") f.h = stepHay(f.n); });
      paint();
    }
  };
})();
