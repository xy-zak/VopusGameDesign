/* The page editor's note editor (changelog-edit.js loads it while serve.py runs): CodeMirror, with the markdown formatted
   as it is typed. Headings, bold, italics, links, lists, quotes, code, rules, tables and images look as they do on the
   page; their marks (#, **, -, >, |) show only on the line being typed in. The text itself is never rewritten: what is
   typed is what is saved. An image pasted or dropped in is added to the note's folder and linked. Rebuild after a change: npm install && npm run build (writes ../assets/note-editor.js). */
import { EditorView, Decoration, WidgetType, keymap, drawSelection } from "@codemirror/view";
import { EditorState, StateField } from "@codemirror/state";
import { markdownLanguage, markdownKeymap } from "@codemirror/lang-markdown";
import { syntaxTree, syntaxHighlighting, HighlightStyle, LanguageSupport } from "@codemirror/language";
import { history, defaultKeymap, historyKeymap } from "@codemirror/commands";
import { tags as t } from "@lezer/highlight";

const style = HighlightStyle.define([
  { tag: t.strong, class: "md-strong" }, { tag: t.emphasis, class: "md-em" }, { tag: t.strikethrough, class: "md-s" },
  { tag: t.link, class: "md-link" }, { tag: t.url, class: "md-url" }, { tag: t.monospace, class: "md-code" },
  { tag: [t.processingInstruction, t.labelName, t.string, t.contentSeparator], class: "md-mark" }, { tag: t.comment, class: "md-mark" },
]);

const hide = Decoration.replace({});
const line = (cls) => Decoration.line({ class: cls });
const mark = (cls) => Decoration.mark({ class: cls });
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function inline(s) { return window.marked ? window.marked.parseInline(s) : s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]); }

class Text extends WidgetType {  /* a mark drawn as what it means: • for a list's -, a rule for --- */
  constructor(cls, text) { super(); this.cls = cls; this.text = text; }
  eq(o) { return o.cls === this.cls && o.text === this.text; }
  toDOM() { return el("span", this.cls, this.text); }
}
class Image extends WidgetType {
  constructor(src, alt) { super(); this.src = src; this.alt = alt; }
  eq(o) { return o.src === this.src && o.alt === this.alt; }
  toDOM() { const i = el("img", "md-img"); i.src = this.src; i.alt = this.alt; return i; }
}
class Table extends WidgetType {  /* a table drawn as one, until it is clicked into */
  constructor(src) { super(); this.src = src; }
  eq(o) { return o.src === this.src; }
  toDOM(view) {
    const rows = this.src.split("\n").map((r) => r.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim()));
    const align = (rows[1] || []).map((c) => (/^:.*:$/.test(c) ? "center" : /:$/.test(c) ? "right" : ""));
    const w = el("div", "md-table"), tb = el("table");
    rows.forEach((r, i) => {
      if (i === 1) return;
      const tr = el("tr");
      r.forEach((c, j) => { const td = el(i ? "td" : "th"); td.innerHTML = inline(c); if (align[j]) td.style.textAlign = align[j]; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    w.appendChild(tb);
    w.addEventListener("mousedown", (e) => { e.preventDefault(); view.dispatch({ selection: { anchor: view.posAtDOM(w) } }); view.focus(); });
    return w;
  }
}

function decorate(state, base) {
  const doc = state.doc, out = [], on = new Set(), skip = [];
  for (const r of state.selection.ranges) for (let n = doc.lineAt(r.from).number; n <= doc.lineAt(r.to).number; n++) on.add(n);
  const live = (from, to) => { for (let n = doc.lineAt(from).number; n <= doc.lineAt(to).number; n++) if (on.has(n)) return true; return false; };
  const lines = (from, to, cls) => { for (let n = doc.lineAt(from).number; n <= doc.lineAt(to).number; n++) out.push(line(cls).range(doc.line(n).from)); };
  const gap = (to) => (doc.sliceString(to, to + 1) === " " ? to + 1 : to);  /* a mark takes the space after it with it */
  syntaxTree(state).iterate({
    enter(n) {
      const name = n.name, typing = live(n.from, n.to);
      let h = /^(?:ATX|Setext)Heading(\d)$/.exec(name);
      if (h) { lines(n.from, n.to, "md-h md-h" + h[1]); return; }
      switch (name) {
        case "HeaderMark": if (!typing) out.push(hide.range(n.from, gap(n.to))); return;
        case "EmphasisMark": case "StrikethroughMark": if (!typing) out.push(hide.range(n.from, n.to)); return;
        case "InlineCode": skip.push([n.from, n.to]);
          if (!typing) n.node.getChildren("CodeMark").forEach((m) => out.push(hide.range(m.from, m.to)));
          return false;
        case "FencedCode": case "CodeBlock": skip.push([n.from, n.to]);
          lines(n.from, n.to, "md-pre"); if (name === "FencedCode") { out.push(line("md-fence").range(n.from)); out.push(line("md-fence").range(doc.lineAt(n.to).from)); }
          return false;
        case "Blockquote": lines(n.from, n.to, "md-quote"); return;
        case "QuoteMark": if (!typing) out.push(hide.range(n.from, gap(n.to))); return;
        case "ListMark": {
          const bullet = n.node.parent && n.node.parent.parent && n.node.parent.parent.name === "BulletList";
          if (bullet && !typing) out.push(Decoration.replace({ widget: new Text("md-bullet", "•") }).range(n.from, n.to));
          else out.push(mark("md-num").range(n.from, n.to));
          return;
        }
        case "HorizontalRule": if (!typing) out.push(Decoration.replace({ widget: new Text("md-hr", "") }).range(n.from, n.to)); return;
        case "Link": {
          const url = n.node.getChild("URL");
          if (!url || typing) return;  /* [text](url) reads as its text; a bare [label] is left as typed */
          n.node.getChildren("LinkMark").forEach((m) => out.push(hide.range(m.from, m.to)));
          const end = n.node.getChildren("LinkMark").pop();
          if (end && end.from > url.from) out.push(hide.range(url.from, end.from));
          return false;
        }
        case "Image": {
          const url = n.node.getChild("URL");
          if (!url || typing) return false;
          let src = doc.sliceString(url.from, url.to);
          if (!/^([a-z]+:|\/)/i.test(src)) src = base + src;  /* relative to the note, like the page's own note view */
          const alt = doc.sliceString(n.from + 2, n.node.getChildren("LinkMark")[1] ? n.node.getChildren("LinkMark")[1].from : n.from + 2);
          skip.push([n.from, n.to]);
          out.push(Decoration.replace({ widget: new Image(src, alt) }).range(n.from, n.to));
          return false;
        }
        case "Table":
          if (typing) return false;
          skip.push([n.from, n.to]);
          out.push(Decoration.replace({ widget: new Table(doc.sliceString(n.from, n.to)), block: true }).range(n.from, n.to));
          return false;
      }
    },
  });
  /* [[wikilinks]], as the page shows them: their name */
  const text = doc.toString(), re = /\[\[([^\]\n]+)\]\]/g;
  for (let m; (m = re.exec(text));) {
    const a = m.index, b = a + m[0].length;
    if (skip.some((r) => a < r[1] && b > r[0])) continue;
    out.push(mark("md-wiki").range(a, b));
    if (!live(a, b)) { out.push(hide.range(a, a + 2)); out.push(hide.range(b - 2, b)); }
  }
  return Decoration.set(out, true);
}

function liveMarkdown(base) {
  return StateField.define({
    create: (s) => decorate(s, base),
    update: (v, tr) => (tr.docChanged || tr.selection || syntaxTree(tr.state) !== syntaxTree(tr.startState) ? decorate(tr.state, base) : v),
    provide: (f) => EditorView.decorations.from(f),
  });
}

/* An image pasted or dropped in: image(file) puts it in the note's folder and gives back its link (or null), which goes in
   on a line of its own where it landed. */
function imagesIn(image) {
  const files = (list) => Array.from((list && list.files) || []).filter((f) => /^image\//.test(f.type));
  const put = (view, list, at) => {
    let pos = at;
    list.reduce((done, f) => done.then(() => image(f)).then((src) => {
      if (!src) return;
      const line = view.state.doc.lineAt(Math.min(pos, view.state.doc.length));
      const text = (pos > line.from ? "\n\n" : "") + `![](${src})\n`;  /* the cursor goes past it, so it shows as the image */
      view.dispatch({ changes: { from: pos, insert: text }, selection: { anchor: pos + text.length } });
      pos += text.length;
    }), Promise.resolve());
  };
  return EditorView.domEventHandlers({
    paste(e, view) {
      const list = files(e.clipboardData);
      if (!list.length) return false;
      e.preventDefault(); put(view, list, view.state.selection.main.head); return true;
    },
    drop(e, view) {
      const list = files(e.dataTransfer);
      if (!list.length) return false;
      e.preventDefault(); put(view, list, view.posAtCoords({ x: e.clientX, y: e.clientY }) ?? view.state.selection.main.head); return true;
    },
  });
}

/* NoteEditor(parent, text, { base: the note's folder from the page, label, change(), save(), image(file) }): a CodeMirror view.
   Its text: view.state.doc.toString(). */
window.NoteEditor = function (parent, doc, o) {
  const save = () => { o.save(); return true; };
  return new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        history(), drawSelection(), EditorView.lineWrapping,
        new LanguageSupport(markdownLanguage), syntaxHighlighting(style), liveMarkdown(o.base || ""),
        keymap.of([{ key: "Mod-s", run: save }, ...markdownKeymap, ...defaultKeymap, ...historyKeymap]),
        o.image ? imagesIn(o.image) : [],
        EditorView.updateListener.of((u) => { if (u.docChanged) o.change(); }),
        EditorView.contentAttributes.of({ "aria-label": o.label || "Note", spellcheck: "true" }),
      ],
    }),
  });
};
