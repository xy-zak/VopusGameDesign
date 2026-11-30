/* Edits the page's editor makes to the changelog note: markdown text in, markdown text out.
   They write exactly the format build.py parses (see the note's ## Steps template); test_edit.js checks them against it. */
(function () {
  "use strict";
  var FIELDS = ["Plan", "Act", "Observe", "Reflect"];

  function comments(md) {
    var r = [], re = /<!--[\s\S]*?-->/g, m;
    while ((m = re.exec(md))) r.push([m.index, m.index + m[0].length]);
    return r;
  }
  function outside(md, re) {  /* matches of a global regex that are not inside a comment (the copy-me template is one) */
    var cs = comments(md), out = [], m;
    re.lastIndex = 0;
    while ((m = re.exec(md))) {
      var at = m.index;
      if (!cs.some(function (c) { return at >= c[0] && at < c[1]; })) out.push(m);
    }
    return out;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function line(s) { return String(s == null ? "" : s).replace(/\s*\n\s*/g, " ").trim(); }  /* the parser reads one line per field */
  function today() { var d = new Date(), p = function (x) { return String(x).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }

  function chunk(md, id) {  /* where step id's block starts and ends */
    var hit = outside(md, new RegExp("^### " + esc(id) + " · .*$", "gm"))[0];
    if (!hit) throw new Error(id + " is not in the note.");
    var next = md.indexOf("\n### ", hit.index + 1);
    return { start: hit.index, end: next < 0 ? md.length : next };
  }
  function meta(l) { return l.slice(1).split(" · ").map(function (p) { var i = p.indexOf(":"); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; }); }
  function metaLine(pairs) { return "> " + pairs.map(function (p) { return p[0] + ": " + p[1]; }).join(" · "); }
  function stepIds(md) { return outside(md, /^### (AR-\d+) · /gm).map(function (m) { return m[1]; }); }
  function branchOf(md, id) {
    var text = md.slice(chunk(md, id).start), m = /^> branch: ([^·\n]+?) ·/m.exec(text);
    if (!m) throw new Error(id + " has no branch.");
    return m[1].trim();
  }
  function nextId(md) {
    var n = stepIds(md).reduce(function (m, id) { return Math.max(m, +id.slice(3)); }, -1) + 1;
    return "AR-" + String(n).padStart(2, "0");
  }
  function check(f) {
    if (f.variable !== undefined) {
      if (!line(f.variable)) throw new Error("Name the variable.");
      if (f.variable.indexOf("·") >= 0) throw new Error("The variable can't contain ·.");
    }
    if (f.change !== undefined && !line(f.change)) throw new Error("Say what changes.");
  }

  function editStep(md, id, f) {  /* f: any of variable, change, status, evidence, plan, act, observe, reflect; the rest stays */
    check(f);
    var c = chunk(md, id), lines = md.slice(c.start, c.end).split("\n");
    var head = lines[0].slice(4).split(" · ");
    var variable = f.variable !== undefined ? line(f.variable) : head[1], change = f.change !== undefined ? line(f.change) : head.slice(2).join(" · ");
    lines[0] = "### " + id + " · " + variable + " · " + change;
    var mi = lines.findIndex(function (l) { return l.charAt(0) === ">"; });
    if (mi < 0) throw new Error(id + " has no meta line.");
    var pairs = meta(lines[mi]);
    ["evidence", "status"].forEach(function (k) {
      if (f[k] === undefined) return;
      var p = pairs.find(function (x) { return x[0] === k; });
      if (p) p[1] = line(f[k]); else pairs.push([k, line(f[k])]);
    });
    lines[mi] = metaLine(pairs);
    FIELDS.forEach(function (k) {
      var v = f[k.toLowerCase()];
      if (v === undefined) return;
      var i = lines.findIndex(function (l) { return l.indexOf("- **" + k + ":**") === 0; });
      if (i < 0) throw new Error(id + " has no " + k + " line; edit it in the note.");
      lines[i] = "- **" + k + ":** " + line(v);
    });
    return md.slice(0, c.start) + lines.join("\n") + md.slice(c.end);
  }

  function append(md, block) { return md.replace(/\s*$/, "") + "\n\n" + block + "\n"; }

  function addStep(md, s) {  /* s: parent, scale, branch (major only), variable, change, evidence, status, plan, act, observe, reflect, date */
    check(s);
    if (stepIds(md).indexOf(s.parent) < 0) throw new Error("Parent " + s.parent + " is not in the note.");
    var branch = s.branch;
    if (s.scale === "minor") branch = branchOf(md, s.parent);
    else {
      branch = line(branch);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(branch)) throw new Error("Name the new branch in lowercase words joined by hyphens, e.g. rope-verbs.");
      var used = outside(md, /^> branch: ([^·\n]+?) ·/gm).map(function (m) { return m[1].trim(); });
      if (used.indexOf(branch) >= 0) throw new Error("Branch " + branch + " already exists; a major step opens a new one.");
    }
    var id = nextId(md);
    var text = "### " + id + " · " + line(s.variable) + " · " + line(s.change) + "\n" +
      metaLine([["branch", branch], ["scale", s.scale], ["parents", s.parent], ["date", s.date || today()], ["evidence", line(s.evidence)], ["status", line(s.status)]]) + "\n\n" +
      FIELDS.map(function (k) { return "- **" + k + ":** " + line(s[k.toLowerCase()]); }).join("\n");
    return { md: append(md, text), id: id, branch: branch };
  }

  function addMerge(md, branch, what, date) {
    if (outside(md, new RegExp("^### Merge · " + esc(branch) + "( · .*)?$", "gm")).length) throw new Error(branch + " is already merged.");
    return append(md, "### Merge · " + branch + (line(what) ? " · " + line(what) : "") + "\n> date: " + (date || today()));
  }

  var api = { editStep: editStep, addStep: addStep, addMerge: addMerge, nextId: nextId, today: today };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else window.ChangelogMD = api;
})();
