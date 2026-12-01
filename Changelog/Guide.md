---
title: Guide
---

# How the design log works

The page is built from markdown files in this repo, and only from the folders below. Write in them by hand, in Obsidian or with an AI, or edit steps straight on the page. Beside this guide, the page's Guide tab lists what the last build read, what it left out and any problems it found.

## Where everything goes

| Put it in | What it is | Where the page shows it |
| --- | --- | --- |
| `Changelog/Game Design Changelog.md` | the steps and merges, oldest first | the tree, each step's panel, Current design, Next tests |
| `Game Design Pillars/Game Design Pillars.md` | the pillars, most important first | beside the title, and the Pillars column of Ideas |
| `Game Design Pillars/` (any other file) | foundation documents: architecture, limitations | in the panels of the steps it lists |
| `Ideas/` | one idea per file | the Ideas tab, and the panels of the steps it lists |
| `Notes/` | everything else: research, sketches, brainstorms | in the panels of the steps it lists |
| `Changelog/Guide.md` | this guide | the Guide tab |

- `Changelog/Overview.md` is written by the build (the tree and the current design, for reading in the repo). Never edit it.
- Nothing else is read: not other folders, not files whose name starts with `_` (the templates).
- Images go in an `assets/` folder next to their note and are linked relative to it, e.g. `![The rack](assets/rack.png)`. A step's images go in `Changelog/assets/`.

## Editing

- **On the page:** double-click the `Edit Changelog` launcher for your system in the repo folder (Windows `.bat`, Mac `.command`, Linux `.sh`). It needs Python 3. Type into a step's fields; they save when you leave them. The step's panel has `+ Step`, `+ Branch`, `Merge into …` and `Delete` (it asks first). Ctrl+Z undoes a save and Ctrl+Shift+Z redoes it.
- **In the markdown:** edit the files, then run `python3 Changelog/build.py`. While the editor is open, reloading the page rebuilds it.
- **Publishing:** commit and push to `main`. GitHub rebuilds the public page. Nothing on the page touches git.

## A step

Steps go under `## Steps` in the changelog, each below the one before:

```
### AR-21 · Pit cues · Musicians signal when they need something
> branch: pit-orchestra · scale: minor · parents: AR-20 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** What to change and why, in one line.
- **Act:** What was changed.
- **Observe:** What the evidence showed.
- **Reflect:** What it means for the design.
![A caption](assets/ar-21-cues.png)
```

- **ID:** `AR-` and the number after the highest one in the log, two digits at least.
- **Variable:** the one thing the step changes. Reuse the exact name when a later step changes it again, so the Current design keeps its history in one row.
- **Change:** what it becomes, in a few words. Neither the variable nor the change may contain ` · `.
- **One line per field.** Plan, Act, Observe and Reflect are one line each; a new Observe replaces the old text.
- **Images:** any number of `![caption](path)` lines in the step, linked relative to `Changelog/`.

The meta line, in this order:

| Key | Value |
| --- | --- |
| `branch` | the branch it sits on: lowercase words joined by hyphens, e.g. `pit-orchestra` |
| `scale` | `major`: it changes how a design pillar shows up in play, and opens a new branch. `minor`: anything else (numbers, layout, art, controls, pacing); it stays on its parent's branch |
| `parents` | the step it follows; `—` only for the very first step |
| `date` | `YYYY-MM-DD` |
| `evidence` | `desk analysis` (reasoning, paper tests), `feedback` (a design review), `prototype` or `playtest`; the strongest it rests on |
| `status` | `open` (under test), `kept` (part of the design), `superseded by AR-xx` (kept for a while, then replaced) or `discarded` (tried and rejected) |

**Open steps** are listed in Next tests from their Reflect line, so write it as the test to run: `Pending; test whether …`.

## Branches and merges

- A major step opens a branch; the minor steps after it stay on that branch.
- Once a branch is confirmed (none of its steps open), it merges back into the branch it came from. Either add a merge entry under its last step, or let it merge by itself when the next major step builds on that last step.
- A merged branch takes no more steps: build on it with a major step.
- A branch whose major step was discarded is abandoned. A branch with open steps can't merge yet, so a major step after it nests inside it.

```
### Merge · pit-orchestra · What the confirmed design brings back
> date: 2026-12-01
```

## An idea

One file per idea in `Ideas/`, named after it. Copy `Ideas/_template.md`:

```
---
title: Patch the rig
steps: [AR-06, AR-15]
pillars: [chaos, embodied]
status: open
source: "[[VOPUS mini-game ideas]] #3"
---
```

- `steps`: the steps it feeds; `[]` until it feeds one (the Ideas tab then says "not linked yet").
- `pillars`: the keys of the pillars it touches (below).
- `status`: free text, e.g. `open`, `tried`, `parked`. `source` (optional): where it came from.
- Every file in `Ideas/` is an idea; a `type:` line may say `idea`, nothing else.

## A note

Anything that isn't an idea goes in `Notes/`. Copy `Notes/_template.md`:

```
---
title: VOPUS game timing by Thibaud
type: sketch
steps: [AR-08, AR-14]
status: sketch (not a final design)
---
```

- `type`: `note` (the default), `research` or `sketch`.
- `steps`: the steps whose panels show it. A note without steps shows nowhere.
- Optional: `status`, `source`, `author`, `project`.

Foundation documents in `Game Design Pillars/` take the same frontmatter, with `type: foundation` (the default there) and the steps that wrote them, e.g. `steps: [AR-02]`.

## The pillars

In `Game Design Pillars/Game Design Pillars.md`, most important first. Each pillar is a numbered heading, a key line, then its text:

```
## 1. Order the chaos

Key: `chaos`

The difficulty should come from …
```

- The **key** is what ideas' `pillars:` lines use: short, lowercase, hyphens for spaces. Reorder or rename the pillars freely; keep the keys.
- Number the headings 1, 2, 3… in order.

## Frontmatter

The block between `---` lines at the top of a note. Lists may be written either way; Obsidian's Properties panel writes the second:

```
steps: [AR-06, AR-15]
```

```
steps:
  - AR-06
  - AR-15
```

Quote a value that starts with `[[`, e.g. `source: "[[VOPUS mini-game ideas]]"`. On the page, `[[links]]` read as plain text.

## What the build checks

- **It stops**, and says why, on: a step that breaks the rules above (a bad status or scale, an unknown parent, a minor step on another branch, a merge of an open branch), a note's `steps:` naming a step that doesn't exist, `pillars:` naming no pillar, a `type:` that doesn't fit the note's folder, or a pillar without a key. On the page, an edit it rejects is undone.
- **It warns**, in the Guide tab, about: an image or link to a file that isn't there, a `[[link]]` to no note, and a note in `Notes/` or `Game Design Pillars/` without steps (it shows nowhere).
- A step can't be deleted while another step builds on it, names it as its replacement, or a note's `steps:` lists it.
