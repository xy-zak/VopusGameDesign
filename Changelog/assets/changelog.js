/* The changelog page: reads the data block build.py writes into the page, and draws the tree, the step panel and the tables.
   Read-only; assets/changelog-edit.js adds editing when the page is served by serve.py. */
(function () {
  "use strict";
  var data = JSON.parse(document.getElementById("data").textContent);
  var NOTES = data.notes || {}, PILLARS = data.pillars || [];  /* pillars: { key, name, body }, most important first, from the pillars note */
  function pillarNo(key) { for (var i = 0; i < PILLARS.length; i++) if (PILLARS[i].key === key) return i + 1; return 0; }  /* notes name pillars by key */
  var N = data.nodes || [];
  var S = N.filter(function (n) { return n.kind === "step"; });
  S.forEach(function (n) { n.start = !n.parents.length; });
  var ext = { form: function () { return null; }, decorate: function () {} };  /* the editor's hooks (changelog-edit.js): an open form, and the step panel's fields */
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
  function link(id) { var a = el("a", null, id); a.href = "#" + id; return a; }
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
  var lanesEnd = [];
  order.slice().sort(function (a, b) {
    return (a.base == null ? -1 : 0) - (b.base == null ? -1 : 0) || a.start - b.start || a.rows[0] - b.rows[0];
  }).forEach(function (b) {
    var l = 0;
    while (lanesEnd[l] != null && lanesEnd[l] >= b.start) l++;
    b.lane = l; lanesEnd[l] = b.base == null ? Infinity : b.end;
  });
  var nLanes = Math.max(1, lanesEnd.length);
  function laneColour(l) { return "var(--lane-" + (l === 0 ? 0 : 1 + (l - 1) % 5) + ")"; }  /* the trunk keeps lane 0; branches cycle through the other five */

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

  var counts = {}, majors = 0;
  STATES.forEach(function (s) { counts[s] = 0; });
  S.forEach(function (e) { counts[e.state]++; if (e.scale === "major") majors++; });
  var last = S.reduce(function (m, e) { return e.date > m ? e.date : m; }, "");
  var stats = document.getElementById("stats");
  function stat(value, label, state) {
    var li = el("li");
    if (state) li.appendChild(el("span", "dot d-" + state));
    li.appendChild(el("b", null, String(value))); txt(li, " " + label); stats.appendChild(li);
  }
  stat(S.length, S.length === 1 ? "step" : "steps"); stat(majors, "major"); stat(S.length - majors, "minor");
  stat(order.length, order.length === 1 ? "branch" : "branches"); stat(N.length - S.length, N.length - S.length === 1 ? "merge" : "merges");
  STATES.forEach(function (s) { stat(counts[s], STATUS[s][0].toLowerCase(), s); });
  stats = document.getElementById("evidence");  /* the second line: what the steps rest on, so it is plain how much has been tested */
  stats.appendChild(el("li", "faint", "Evidence"));
  EVID.forEach(function (x, i) { stat(S.filter(function (e) { return evidenceRank(e) === i; }).length, x[0]); });
  if (last) stats.appendChild(el("li", "faint", "Updated " + last));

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
    g.style.setProperty("--c", c || "var(--lane-0)");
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
  function X(r) { return PX + r * COL; }
  function Y(l) { return PY + l * LANE; }
  var W = X(N.length - 1) + PX;
  var svg = sv("svg", { width: W, role: "img", "aria-label": "Design tree, oldest step on the left" });
  var dur = Math.min(1.6, 0.03 * N.length);  /* the whole tree draws in under ~1.6s */
  function delayAt(r) { return (0.15 + dur * r / Math.max(1, N.length - 1)).toFixed(2) + "s"; }

  function lastOwn(b) { return b.rows.filter(function (i) { return N[i].branch === b.name; }).pop(); }
  function edgePath(b) {
    var y = Y(b.lane), k = COL * 0.7, d;
    if (b.fork != null) {
      var fx = X(b.fork), fy = Y(B[N[b.fork].branch].lane);
      d = "M" + fx + " " + fy + " C" + (fx + k * 0.6) + " " + fy + " " + (fx + k * 0.4) + " " + y + " " + (fx + k) + " " + y;
    } else d = "M" + X(b.rows[0]) + " " + y;
    d += " L" + X(lastOwn(b)) + " " + y;
    b.outs.forEach(function (m) {
      var mx = X(m), my = Y(B[N[m].into].lane);
      d += " L" + (mx - k) + " " + y + " C" + (mx - k * 0.4) + " " + y + " " + (mx - k * 0.6) + " " + my + " " + mx + " " + my;
    });
    return d;
  }
  var edges = order.map(function (b) {  /* each branch: its line, and its name after its last step */
    var e = { line: sv("path", { "class": "edge", pathLength: 1 }), label: sv("text", { "class": "blabel" }) };
    e.label.textContent = b.name;
    [e.line, e.label].forEach(function (p) { p.style.setProperty("--c", laneColour(b.lane)); p.style.setProperty("--d", delayAt(b.start)); svg.appendChild(p); });
    return e;
  });

  var nodeEls = {}, parts = [];
  N.forEach(function (n, r) {
    var a = sv("a", { "class": "nd", href: "#" + n.id, "aria-label": n.kind === "merge" ? "Merge " + n.from + " into " + n.into : n.id + " " + n.variable + ": " + n.change + count(n.images, "image") + count(n.notes, "note") });
    a.style.setProperty("--d", delayAt(r));
    var q = {  /* the point and its number are the only hit areas: the space between is "empty" */
      stem: sv("line", { "class": "stem" }), hit: sv("rect", { "class": "hit", width: 40, height: 40 }),
      hitNum: sv("rect", { "class": "hit", width: 40, height: 26 }), g: mark(n, 0, 0, laneColour(B[n.branch].lane))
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
    parts[r].att = { line: line, slots: slots };
  });
  function showTip(text, a) {  /* the title beside its icon, flipped to the left near the right edge */
    var x = +a.dataset.x, y = +a.dataset.y;
    tip.textContent = text; tip.classList.add("on");
    var left = (x + 12) * K;
    if (left + tip.offsetWidth > (W - 8) * K) left = (x - 2) * K - tip.offsetWidth;
    tip.style.left = left + "px"; tip.style.top = (y - 4) * K + "px";
  }
  function hideTip() { tip.classList.remove("on"); }

  function lay(lane, col, axis, py) {
    LANE = lane; COL = col || COL; AXIS = axis || AXIS; PY = py || PY; W = X(N.length - 1) + PX;
    order.forEach(function (b) { W = Math.max(W, X(lastOwn(b)) + 30 + b.name.length * 7.5); });  /* room for a branch name past the last column */
    axisY = Y(nLanes - 1) + AXIS; H = axisY + 6;
    svg.setAttribute("width", W * K); svg.setAttribute("height", H * K); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    canvas.style.width = W * K + "px";
    order.forEach(function (b, i) {
      var d = edgePath(b), end = lastOwn(b), up = false, down = false;
      order.forEach(function (o) { if (o.fork === end) { up = up || o.lane < b.lane; down = down || o.lane > b.lane; } });  /* forks leaving its last step */
      b.outs.forEach(function (m) { var l = B[N[m].into].lane; up = up || l < b.lane; down = down || l > b.lane; });  /* and its merges */
      edges[i].line.setAttribute("d", d);
      edges[i].label.setAttribute("x", X(end) + 14); edges[i].label.setAttribute("y", Y(b.lane) + (down ? -9 : up ? 15 : 4));  /* its name after its last step: in line, or on the side no curve leaves by */
    });
    N.forEach(function (n, r) {
      var x = X(r), y = Y(B[n.branch].lane), q = parts[r];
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
  wrap.addEventListener("click", function (e) { if (!wide) reveal(treeSec); });  /* compact: a click anywhere on the tree opens it */
  wrap.addEventListener("click", function (e) {  /* a click on empty tree space releases the pin (the card keeps it) */
    var inside = e.composedPath().some(function (t) { return t === box || (t.classList && (t.classList.contains("nd") || t.classList.contains("att-i"))); });  /* the path, not e.target: Prev / Next rebuild the card, so the clicked button is already detached */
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
    var x = X(at[id]) * K, left = wrap.scrollLeft, w = wrap.clientWidth;
    if (x >= left + 40 && x <= left + w - 40) return;
    wrap.scrollTo({ left: x - w / 2, behavior: now ? "auto" : "smooth" });
  }
  function pin(n) {
    if (!n) return;
    var f = ext.form();
    if (f) { if (f.pick) f.pick(n); return; }  /* a form is open: a click on a point picks it (a new step's parent), nothing else */
    if (!wide) reveal(treeSec);  /* a link to a step from elsewhere: open the tree */
    pinned = n;
    markNodes("pin", n.id);
    history.replaceState(null, "", "#" + n.id);
    open(n); keepInView(n.id);
  }
  function close() {
    if (ext.form()) return;  /* a form stays until it is saved or cancelled */
    blurPanel();
    current = null; pinned = null;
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
      head.appendChild(el("span", "s-id label", "Merge"));
      titleEl.appendChild(el("b", null, n.from)); txt(titleEl, " ");
      titleEl.appendChild(el("span", null, "rejoins " + n.into + (n.change ? ": " + n.change : "")));
    } else {
      head.appendChild(el("span", "s-id", n.id));
      titleEl.classList.add(n.state);
      titleEl.appendChild(el("b", null, n.variable)); txt(titleEl, " ");
      titleEl.appendChild(el("span", null, n.change));
    }
    head.appendChild(titleEl);

    var nav = el("span", "s-nav label");
    var prev = el("button", "bk", "← Prev"), next = el("button", "bk", "Next →"), shut = el("button", "bk", "Close"), share = el("button", "bk", "Copy link");
    [prev, next, shut, share].forEach(function (b) { b.type = "button"; });
    share.dataset.tip = "Copy a link that opens this step";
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
    nav.appendChild(prev);
    nav.appendChild(el("span", "s-pos faint", n.kind === "step" ? num(n.id) + " / " + num(S[S.length - 1].id) : "merge"));
    nav.appendChild(next); if (n.kind === "step") nav.appendChild(share);
    nav.appendChild(shut);
    head.appendChild(nav);
    box.appendChild(head);

    var meta = el("div", "meta label faint");
    if (n.kind === "merge") {
      var c = el("span"); txt(c, "Carries "); c.appendChild(link(n.first));
      if (n.last !== n.first) { txt(c, "–"); c.appendChild(link(n.last)); }
      meta.appendChild(c);
      if (n.trigger) { var tr = el("span"); tr.appendChild(link(n.trigger)); txt(tr, " builds on it"); meta.appendChild(tr); }
      else meta.appendChild(el("span", null, "Confirmed and merged"));
      meta.appendChild(el("span", null, n.date));
      box.appendChild(meta);
    } else {
      var st = el("span", "s-st"); st.appendChild(el("span", "dot d-" + n.state)); txt(st, STATUS[n.state][0]); meta.appendChild(st);
      meta.appendChild(el("span", null, n.scale));
      var br = el("span"), sw = el("span", "lane-sw"); sw.style.background = laneColour(B[n.branch].lane);
      br.appendChild(sw); txt(br, n.branch); meta.appendChild(br);
      meta.appendChild(el("span", null, n.date));
      meta.appendChild(el("span", "s-ev", "Evidence: " + (n.evidence || "none")));
      if (n.parents.length) { var ps = el("span"); txt(ps, n.scale === "major" ? "Branches from " : "After "); ps.appendChild(link(n.parents[0])); meta.appendChild(ps); }
      else meta.appendChild(el("span", null, "Start"));
      if (n.by) { var sb = el("span", "s-by"); txt(sb, "Replaced by "); sb.appendChild(link(n.by)); meta.appendChild(sb); }
      box.appendChild(meta);

      var dl = el("dl", "paor");
      PAOR.forEach(function (p) {
        var g = el("div"); g.appendChild(el("dt", "label faint", p[1])); g.appendChild(el("dd", null, n[p[0]])); dl.appendChild(g);
      });
      var row = el("div", "s-row"), side = el("div", "s-side"); row.appendChild(dl); box.appendChild(row);
      if ((n.images || []).length) {
        var ims = el("div"), th = el("div", "thumbs");
        ims.appendChild(el("div", "label faint", "Images"));
        n.images.forEach(function (im) {  /* a small thumbnail, its caption as its tooltip; click opens the full image with the caption */
          var a = el("a"), img = el("img");
          a.href = im.src; a.target = "_blank"; a.rel = "noopener"; a.dataset.tip = im.caption;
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
        ns.appendChild(el("div", "label faint", "Notes & ideas"));
        n.notes.forEach(function (k) {
          var o = NOTES[k], li = el("li"), b = el("button");
          b.type = "button"; b.dataset.tip = k;
          b.appendChild(el("span", "n-type label faint", o.type)); b.appendChild(el("b", null, o.title));
          if (o.status) b.appendChild(el("span", "faint", o.status));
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
  var lb = el("div", "lightbox"), lbImg = el("img"), lbNote = el("div", "lb-note"), lbCap = el("span"), lbShut = el("button", "bk", "Close"), lbFrom = null, lbT;
  (function () {
    var f = el("figure", "lb-fig"), frame = el("div", "lb-frame"), cap = el("figcaption", "label faint");
    lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Enlarged image");
    lbShut.type = "button";
    frame.appendChild(lbImg); frame.appendChild(lbNote); cap.appendChild(lbCap); cap.appendChild(lbShut);
    f.appendChild(frame); f.appendChild(cap); lb.appendChild(f); document.body.appendChild(lb);
    lb.addEventListener("click", function (e) { if (!e.target.closest(".lb-note")) hideImage(); });  /* anywhere, the image included; a note's text stays clickable */
    function still(e) { if (!e.target.closest(".lb-note")) e.preventDefault(); }  /* the page under it stays put; a note scrolls */
    lb.addEventListener("wheel", still, { passive: false });
    lb.addEventListener("touchmove", still, { passive: false });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) hideImage(); });
    document.addEventListener("keydown", function (e) {  /* with a step card open: ← → step through, Esc closes it */
      if (!current || !lb.hidden || openTab || e.altKey || e.ctrlKey || e.metaKey || document.querySelector(":popover-open, dialog[open]")) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable], [aria-haspopup]")) return;  /* the editor's dropdowns use the arrows */
      if (e.key === "Escape") { close(); return; }
      var to = e.key === "ArrowLeft" ? neighbour(current, -1) : e.key === "ArrowRight" ? neighbour(current, 1) : undefined;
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
    lbImg.hidden = false; lbNote.hidden = true;
    showBox("Enlarged image", from);
  }
  function showNote(o, path, from) {
    var md = o.body.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (m, a, b) { return b || a; });  /* [[wikilinks]] read as plain text */
    /* shortcut: note HTML is not sanitised, since only people with push access write notes; add DOMPurify if notes ever come from outside */
    if (window.marked) lbNote.innerHTML = marked.parse(md); else lbNote.textContent = md;
    lbNote.querySelectorAll("a").forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });
    lbCap.textContent = path;
    lbImg.hidden = true; lbNote.hidden = false; lbNote.scrollTop = 0;
    showBox(o.title, from);
  }
  function hideImage() {
    lb.classList.remove("on");
    lbT = setTimeout(function () { lb.hidden = true; }, reduced ? 0 : 260);
    if (lbFrom) lbFrom.focus({ preventScroll: true });
  }

  /* the card sits under its point (kept inside the canvas); the dotted line runs from the point's number down to it */
  function place() {
    if (!current) return;
    var x = X(at[current.id]) * K, top = (axisY + 8) * K;  /* from the point's number down to the panel's top rule, across the tree's bottom padding */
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

  /* ── the title. Allo is variable in weight (wght 100–900) and roundness (ROND 0–100), and each letter moves on both:
     it arrives thin and sharp, swells heavy and round in a wave from left to right as the page scrolls on to the tree,
     and bulges where the pointer passes over it. The top bar's name rounds off as the title leaves. ── */
  (function () {
    var h = document.getElementById("title"), hero = document.querySelector(".hero"), brand = document.getElementById("brand");
    var REST = [300, 30], INTRO = [100, 0], FULL = [900, 100], t0 = performance.now(), px = null, py = 0, raf = 0;
    var bw = 400, br = 30, brandHot = false;  /* the top bar's name: weight and roundness, rounded right off while hovered */
    h.textContent = "";
    var L = Array.from(title).map(function (ch) { var s = el("span", "ch", ch); h.appendChild(s); return { el: s, w: INTRO[0], r: INTRO[1] }; });
    function set(node, w, r, opsz) { node.style.fontVariationSettings = '"wght" ' + w.toFixed(1) + ', "ROND" ' + r.toFixed(1) + (opsz ? ', "opsz" ' + opsz : ""); }
    function clamp(x) { return Math.max(0, Math.min(1, x)); }
    function ease(x) { return x * x * (3 - 2 * x); }
    if (reduced) { L.forEach(function (l) { set(l.el, REST[0], REST[1], 32); }); return; }
    function frame(now) {
      var p = clamp(window.scrollY / (hero.offsetHeight * 0.55)), n = L.length, moving = false;
      L.forEach(function (l, i) {
        var k = ease(clamp((now - t0 - 120 * i) / 900)), w = INTRO[0] + (REST[0] - INTRO[0]) * k, r = INTRO[1] + (REST[1] - INTRO[1]) * k;  /* arriving */
        if (k < 1) moving = true;
        var wave = ease(clamp((p - 0.4 * i / Math.max(1, n - 1)) / 0.6));  /* scrolled: each letter a little after the one before */
        w += (FULL[0] - w) * wave; r += (FULL[1] - r) * wave;
        if (px != null) {  /* the pointer: a bump centred on it, about a letter wide */
          var b = l.el.getBoundingClientRect(), dx = (px - b.left - b.width / 2) / b.width, dy = (py - b.top - b.height / 2) / b.height;
          var bump = Math.exp(-dx * dx * 1.4 - dy * dy * 0.8);
          w += (FULL[0] - w) * 0.75 * bump; r += (FULL[1] - r) * bump;
        }
        l.w += (w - l.w) * 0.2; l.r += (r - l.r) * 0.2;  /* follow, never jump */
        if (Math.abs(w - l.w) > 0.5 || Math.abs(r - l.r) > 0.3) moving = true;
        set(l.el, l.w, l.r, 32);
      });
      var tw = 400 + 250 * p, tr = brandHot ? 100 : 30 + 70 * p;
      bw += (tw - bw) * 0.2; br += (tr - br) * 0.2;
      if (Math.abs(tw - bw) > 0.5 || Math.abs(tr - br) > 0.3) moving = true;
      set(brand, bw, br);
      raf = moving ? requestAnimationFrame(frame) : 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    window.addEventListener("scroll", kick, { passive: true });
    hero.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; kick(); });
    hero.addEventListener("pointerleave", function () { px = null; kick(); });
    var home = brand.parentNode;
    ["pointerenter", "focus"].forEach(function (t) { home.addEventListener(t, function () { brandHot = true; kick(); }); });
    ["pointerleave", "blur"].forEach(function (t) { home.addEventListener(t, function () { brandHot = false; kick(); }); });
    document.fonts.ready.then(function () { t0 = performance.now(); kick(); });  /* arrive once the font is in, not before */
  })();

  /* ── the design pillars, beside the title: each opens its text from the pillars note ── */
  if (PILLARS.length) {
    var pList = document.getElementById("pillar-list");
    PILLARS.forEach(function (p, i) {
      var li = el("li"), b = el("button");
      b.type = "button";
      b.appendChild(el("span", "p-n", String(i + 1))); b.appendChild(el("span", "p-name", p.name));
      if (p.body) b.addEventListener("click", function () { showNote({ title: p.name, body: "# " + (i + 1) + ". " + p.name + "\n\n" + p.body }, "Game Design Pillars", b); });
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

  /* ── the overviews (Current design, Next tests, Ideas): tabs in the top bar, each dropping its panel down under it, over the page.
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

  /* a link to a step (#AR-04, from a point, a meta link or the address bar) opens it; #current, #next or #ideas opens that tab */
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1)), n = N[at[id]];
    var t = tabs.filter(function (x) { return x.getAttribute("aria-controls") === id && !x.hidden; })[0];
    if (t) { if (t !== openTab) showTab(t); return; }
    if (!n) return;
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
    ? opens.length + " of " + S.length + " steps are open; " + opens.filter(untested).length + " have no evidence yet beyond the idea itself. Each needs an Observe and a Reflect before it can be kept or dropped."
    : "No open steps: every change so far has been kept, replaced or dropped.";
  order.forEach(function (b) {
    var es = opens.filter(function (e) { return e.branch === b.name; });
    if (!es.length) return;
    var g = el("tr", "grp"), gd = el("td"), sw = el("span", "lane-sw");
    gd.colSpan = 4; sw.style.background = laneColour(b.lane); gd.appendChild(sw); txt(gd, b.name); g.appendChild(gd); nb.appendChild(g);
    es.forEach(function (e) {
      var tr = el("tr"), id = el("td"), ch = el("td"), what = el("td"), evd = el("td");
      id.appendChild(link(e.id));
      ch.appendChild(el("b", null, e.variable)); txt(ch, " " + e.change);
      var plan = (e.reflect || "").replace(/^pending[.;:,]?\s*/i, "");  /* "Pending; test whether…" reads as the test itself */
      plan = plan.replace(/`/g, "");  /* `file names` read as plain text, as in a note */
      if (plan) what.textContent = plan.charAt(0).toUpperCase() + plan.slice(1); else what.appendChild(el("span", "faint", "Not planned yet"));
      txt(evd, e.evidence || "none"); if (untested(e)) evd.appendChild(el("span", "faint", " · not tested"));
      [id, ch, what, evd].forEach(function (c) { tr.appendChild(c); }); nb.appendChild(tr);
    });
  });
  if (!opens.length) hideSection("next");

  /* ── ideas: every file of type idea, linked to steps or not yet ── */
  var ib = document.getElementById("idea-rows"), ideas = Object.keys(NOTES).filter(function (k) { return NOTES[k].type === "idea"; });
  var loose = ideas.filter(function (k) { return !NOTES[k].steps.length; }).length;
  document.getElementById("ideas-lede").textContent = ideas.length + " idea" + (ideas.length === 1 ? "" : "s") + ", one file each in Ideas/" +
    (loose ? "; " + loose + " not linked to a step yet." : ", each linked to the steps it could feed.");
  ideas.forEach(function (k) {
    var o = NOTES[k], tr = el("tr"), t = el("td"), pl = el("td", "faint"), st = el("td"), ss = el("td", "faint"), b = el("button", null, o.title);
    b.type = "button"; b.dataset.tip = k; b.addEventListener("click", function () { showNote(o, k, b); }); t.appendChild(b);
    var pn = o.pillars.map(pillarNo).filter(Boolean).sort(function (a, b) { return a - b; });
    pl.textContent = pn.length ? pn.map(function (x) { return "P" + x; }).join(" ") : "—";
    if (pn.length) pl.dataset.tip = pn.map(function (x) { return x + ". " + PILLARS[x - 1].name; }).join(" · ");
    if (o.steps.length) o.steps.forEach(function (id, i) { if (i) txt(st, ", "); st.appendChild(link(id)); });
    else st.appendChild(el("span", "faint", "Not linked yet"));
    ss.textContent = o.status || "—";
    [t, pl, st, ss].forEach(function (c) { tr.appendChild(c); }); ib.appendChild(tr);
  });
  if (!ideas.length) hideSection("ideas");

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
   [{ kind: "merge" }, "Merge", "puffy diamond: a settled branch rejoins its base when the next major step builds on it"],
   ["img", "Images", "the number of images on a step"],
   ["note", "Notes", "the number of notes and ideas linked to a step"]].forEach(function (x) {
    var li = el("li"), ic;
    if (typeof x[0] === "string") { ic = el("span", "glyph", ICON[x[0]]); ic.setAttribute("aria-hidden", "true"); }
    li.appendChild(ic || swatch(x[0]));
    li.appendChild(el("span", "label", x[1])); li.appendChild(el("span", "faint", x[2])); lsc.appendChild(li);
  });

  var le = document.getElementById("legend-evidence");
  EVID.forEach(function (x, i) {
    var n = { kind: "step", scale: "major", state: "kept", evidence: x[0] }, li = el("li"), s = swatch(n);
    li.appendChild(s); li.appendChild(el("span", "label", x[0])); li.appendChild(el("span", "faint", x[1])); le.appendChild(li);
  });

  /* ── the Guide tab: Changelog/Guide.md, then what the last build read, skipped and warned about ── */
  (function () {
    var inv = data.inventory || { read: [], skipped: [], warnings: [] }, g = document.getElementById("guide");
    if (data.guide && window.marked) g.innerHTML = marked.parse(data.guide); else g.textContent = data.guide || "";
    g.querySelectorAll("a").forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });
    var box = document.getElementById("guide-read");
    function table(rows, head, cells) {
      var t = el("table"), th = el("thead", "label"), tr = el("tr"), tb = el("tbody");
      head.forEach(function (h) { tr.appendChild(el("th", null, h)); }); th.appendChild(tr); t.appendChild(th);
      rows.forEach(function (r) { var row = el("tr"); cells(r).forEach(function (c, i) { row.appendChild(el("td", i ? "faint" : null, c)); }); tb.appendChild(row); });
      t.appendChild(tb); return t;
    }
    box.appendChild(el("h2", null, "What the page read"));
    box.appendChild(el("p", "lede", "From the last build: every markdown file it used, every one it left out and why, and anything to fix."));
    var w = inv.warnings;
    box.appendChild(el("h3", "label faint", w.length ? w.length + " to fix" : "Nothing to fix"));
    if (w.length) { var ul = el("ul", "warn"); w.forEach(function (x) { ul.appendChild(el("li", null, x)); }); box.appendChild(ul); }
    box.appendChild(el("h3", "label faint", "Read · " + inv.read.length));
    box.appendChild(table(inv.read, ["File", "As"], function (r) { return [r.path, r.as]; }));
    if (inv.skipped.length) {
      box.appendChild(el("h3", "label faint", "Left out · " + inv.skipped.length));
      box.appendChild(table(inv.skipped, ["File", "Why"], function (r) { return [r.path, r.why]; }));
    }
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
     It goes wide once its top passes the middle of the screen, panning across to the newest step, and compact again above that. */
  var treeHere = false, laneWide = LANE_FULL, laneSmall = 16, colSmall = COL_FULL, colWide = COL_FULL, wide = null, raf = 0;
  function fitTree() {  /* in the tree's units: screen sizes are divided by K */
    measureK();
    var barH = document.getElementById("h-tree").offsetHeight, rows = Math.max(1, nLanes - 1);
    var free = (window.innerHeight - topBar.offsetHeight - barH) / K - 300 - 72;  /* 300: room for the step panel, notes and all */
    laneWide = Math.max(26, Math.min(LANE_FULL, (free - PY_FULL - AXIS_FULL - 6) / rows));
    var hero = document.querySelector(".hero");
    hero.style.minHeight = "";
    var under = (window.innerHeight - topBar.offsetHeight - hero.offsetHeight - barH) / K - 32;  /* left under the title at its natural height */
    laneSmall = Math.max(10, Math.min(laneWide * 0.55, (under - PY_SMALL - AXIS_SMALL - 6) / rows));  /* always clearly compact, so opening it shows */
    var compactH = 16 + PY_SMALL + rows * laneSmall + AXIS_SMALL + 6 + 16;  /* the compact tree with its padding */
    hero.style.minHeight = window.innerHeight - topBar.offsetHeight - barH - compactH * K + "px";  /* the title takes the rest, so the tree sits at the bottom */
    colSmall = (wrap.clientWidth / K - 2 * PX) / Math.max(1, N.length - 1);  /* compact, the points spread over exactly the width (the numbers are hidden, so it can get tight) */
    colWide = Math.max(COL_FULL, colSmall);  /* open, at least as wide: on a big screen it fills the width too */
    lay(wide ? laneWide : laneSmall, wide ? colWide : colSmall, wide ? AXIS_FULL : AXIS_SMALL, wide ? PY_FULL : PY_SMALL);
    if (current) place();
  }
  function setWide(on) {
    if (on === wide) return;
    var first = wide === null, from = LANE, to = on ? laneWide : laneSmall, cFrom = COL, cTo = on ? colWide : colSmall, aFrom = AXIS, aTo = on ? AXIS_FULL : AXIS_SMALL, pFrom = PY, pTo = on ? PY_FULL : PY_SMALL, t0 = performance.now();
    wide = on;
    treeSec.classList.toggle("compact", !on);
    if (!on) hideTip();
    cancelAnimationFrame(raf);
    (function step(now) {
      var k = first || reduced ? 1 : Math.min(1, (now - t0) / 800), e = 1 - Math.pow(1 - k, 3);
      lay(from + (to - from) * e, cFrom + (cTo - cFrom) * e, aFrom + (aTo - aFrom) * e, pFrom + (pTo - pFrom) * e);
      if (pinned) keepInView(pinned.id, true);
      else if (on && !first) wrap.scrollLeft = wrap.scrollWidth;  /* opening grows to the left, so the newest step (the current one) stays in view */
      else if (!on) wrap.scrollLeft = 0;
      if (current) place();
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  window.addEventListener("resize", fitTree);
  var wrapW = 0;
  new ResizeObserver(function () { if (wrap.clientWidth !== wrapW) { wrapW = wrap.clientWidth; fitTree(); } }).observe(wrap);  /* width only, e.g. the page scrollbar appearing after the first layout; its height follows the tree */
  fitTree();
  new IntersectionObserver(function (es) {
    var e = es[es.length - 1];
    setWide(e.boundingClientRect.top < e.rootBounds.bottom);
  }, { rootMargin: "0px 0px -50% 0px" }).observe(treeSec);

  /* what the editor (changelog-edit.js) builds on: the data, the panel, and the hooks it fills in */
  window.ChangelogPage = {
    data: data, N: N, S: S, B: B, at: at, STATUS: STATUS, STATES: STATES, EVID: EVID, PAOR: PAOR, ext: ext, box: box, treeSec: treeSec,
    el: el, lastOwn: lastOwn, open: open, pin: pin, close: close, reopen: reopen, blurPanel: blurPanel, swapIn: swapIn,
    current: function () { return current; }, pinned: function () { return pinned; }
  };
})();
