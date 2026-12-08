---
title: Guide
---

# How the design log works

The log is rapid Action Research: each step changes one thing, tests it, records what happened and decides what's next. It has three levels: **branches** hold **steps**, and **notes** are assigned to steps.

### The main files

There's one of each, and the page depends on them.

| File | What it is | Where it shows |
| --- | --- | --- |
| `Changelog/Game Design Changelog.md` | every branch, step and merge, oldest first | the tree, Current design, Next tests |
| `Foundational/Game Design Pillars.md` | the pillars, most important first | beside the title |
| `Changelog/Guide.md` | this guide | the Guide tab |
| `Changelog/Settings.md` | the owners who can own a step, each with their role and colour | the Settings tab |
| `Changelog/Overview.md` | the tree and current design, written by the build: don't edit | the repo only |

### The folders

These hold any number of smaller notes, one per file. Templates start with `_`.

| Folder | What goes in it | Where it shows |
| --- | --- | --- |
| `Foundational/` | foundation documents: architecture, limitations | the Notes tab, and on the steps they list |
| `Notes/` | ideas, research, sketches, anything else | the Notes tab, and on the steps they're assigned to |

### Ways to edit

- **On the page:** double-click the `Edit Changelog` launcher for your system in the repo folder (it needs Python 3). Type into a step; it saves when you leave the field. What grows from a step (`+ Step`, `+ Branch`, `Merge`) is at the foot of its panel, with `− Delete step` at the far right. Notes are made and assigned from a step's panel or the note itself, and save as you type. Ctrl+Z undoes. **Open file** and **Open folder** open what you're looking at on your computer, and **Show in folder**, under a note or an image, opens its folder in your file manager.
- **From another of your devices** (over Tailscale): run `python3 Changelog/serve.py 8123 --host <machine>.ts.net` and `tailscale serve --bg --https=8123 http://127.0.0.1:8123`, then open `https://<machine>.ts.net:8123/Changelog/game-design-changelog.html`. Everything edits as on the computer itself, except **Open file** and **Show in folder**.
- **In the markdown:** edit the files by hand or in Obsidian, then run `python3 Changelog/build.py`, or reload the page while the editor runs.
- **With an AI:** ask Claude Code to "log this" or "close AR-xx". Its `changelog` skill follows this guide.
- **To publish:** commit and push to `main`, and GitHub rebuilds the public page. Nothing on the page touches git.

### Search and keys

- **The tree** shows each branch folded to its major step, with its name and number of steps after it. Click the point (or the name) to unfold that branch and see every step; `Esc` or **Close** folds it again. The title page always shows it folded. An abandoned branch (its major step discarded) folds away further, into a dashed stub that curves *back* from the point it grew from, against the way the tree grows: a hollow copy of its branch icon with a **×** in it, and its name; click it to open the branch, or use **Show discarded** above the tree to see them all as lanes (the page remembers your choice).
- **Search** the whole log with `/` or the Search button: steps, branches and notes, with the tree fading what doesn't match. In an open tab, `/` searches that tab. In a long menu, just type.
- **Keys:** `?` lists them all. `1`–`5` open the tabs, `←` `→` step through the tree, `Esc` closes the top-most thing. In the editor: `S` + Step, `B` + Branch, `M` Merge, `A` assign a note, `G` assign an image, `Delete` deletes (it asks first), `Ctrl Enter` saves a form. A note saves as you type.
- **Colours:** a step's point is drawn in its owner's colour, and a branch's line in its major step's owner's. Nobody's, `main` included, is purple. Teal `+` puts something into the log, red `−` and `×` take it out. A step is shown everywhere by its point from the tree, a branch by its line.

## 1. Branches: split and merge

A branch is one design direction; `main` is the trunk.

- **Split:** a **major** step opens a new branch. A step is major when it changes how one of the pillars (beside the title) shows up in play. Anything else is **minor** and stays on its parent's branch.
- **Nest:** a major step built on a branch that still has open steps sits inside that branch.
- **Merge:** once none of a branch's steps are open, it merges back into the branch it came from. Either add a merge entry under its last step, or build the next major step on that last step.
- **Join:** two branches that become one design: merge the settled one into the other with `· into: <branch>` on the merge's date line. The other branch carries on from the merge with its next steps. (By hand only; the page's Merge button merges back into the base.)
- **End:** a merged branch takes no more steps. A branch whose major step is discarded is abandoned.
- **Name** it in short lowercase words joined by hyphens, e.g. `pit-orchestra`, and never reuse a name.

A merge entry, under the branch's last step:

```
### Merge · pit-orchestra · The pit joins the crew night
> date: 2026-12-01
```

Into another branch, which carries on:

```
### Merge · ladder-balance · The light and ladder games become one game
> date: 2026-12-08 · into: light-hanging
```

## 2. Steps: add, close and change

A step changes **one variable**: one design element you can name, like a rule, a number or a role. If one part could be kept while another is reverted, they are two steps.

- **Add** it below the last step, with the next ID. `parents` is the step it follows: for a minor step, the latest step on its branch; for a major step, the step it builds on.
- **While it's open**, Observe reads `Not tested yet.` and Reflect is the test to run, `Pending; test whether …`. The Next tests tab lists it.
- **Close** it when evidence comes in: fill in Observe and Reflect, then set `evidence` and set `status` to `kept` or `discarded`.
- **Change it again** with a new step under the same variable name, and set the old step to `superseded by AR-xx`.
- **Keep** every step that was tried, even a failed one: close it instead. Delete only a mistake.

A new step:

```
### AR-28 · Pit cues · Musicians wave when they need something
> branch: pit-orchestra · scale: minor · parents: AR-27 · date: 2026-12-08 · evidence: desk analysis · status: open

- **Plan:** What to change, why, and what you expect to see.
- **Act:** What was changed.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether the crew notices a wave mid-aria.
![A caption](images/cues.png)
```

- Each field is **one line**. Neither the variable nor the change may contain ` · `.
- `evidence` is the strongest the step rests on: `desk analysis` (reasoning, paper tests), `feedback`, `prototype` or `playtest`.
- `status` is `open`, `kept`, `discarded` or `superseded by AR-xx`.
- `owner` (optional, last on the line, e.g. `· owner: Zak`) is who looks after a step: **one** per step. A major step's owner owns its branch, and a minor step without one takes its major step's; give a minor step its own to hand that change to someone else. It must be one of the owners in the **Settings** tab (a name can't contain a comma): add them there first (**+ Owner**), with their role. Each owner has their own colour, one of ten: a new owner gets the first that's free, and the **Colour** menu changes it. On the page, a step's **Owner** menu picks one: a minor step's shows its major step's owner until you pick someone else, and picking that owner again sets it back to following its major step; renaming an owner in Settings renames them on their steps too, and an owner can be removed once no step names them.
- **Images:** in the editor, **+ Assign image** on a step picks one already in `Changelog/images/`, or **+ New image** (first in that menu, or a file dropped on the step) copies one in from your computer, made smaller if it's a big photo and named after its caption. **×** takes one off the step (the file stays, and the build warns until it's used or deleted), and the caption is typed in the enlarged image. By hand: put the file in `Changelog/images/`, named after what it shows, and add its `![caption](images/file)` line under the step. (`Changelog/assets/` is the page's own code: no images there.)

## 3. Notes: add and assign

A note is any markdown about the design: an idea, research, a sketch, a brainstorm. Every file in `Notes/` and `Foundational/` shows in the Notes tab; assigned to steps, it also shows in their panels.

- **Add** a note with **+ Note** in the Notes tab or **+ New note** (first in a step's **+ Assign note** menu), or by putting its file in `Notes/` (copy `_template.md`). Until it's assigned, the Notes tab lists it under "Not assigned yet".
- **Its title is its file name.** Change the title at the top of the open note and the file is renamed, with every `[[link]]` to it. Don't start the text with a `# Title`: the page shows the title above it.
- **Edit** it on the page: open it and type. It saves a moment after you stop, and when you close it. The text formats itself as you type (the `#`, `**` and `-` show only on the line you're in), and `Ctrl Z` undoes typing. Once it's closed, `Ctrl Z` undoes the whole edit.
- **Images:** paste or drop one into the text. It's copied into the note's `assets/` folder (made smaller if it's a big photo) and linked where it landed.
- **Assign** it from a step's panel (**+ Assign note**, then pick it), or from the note's own **Steps** (**+ Assign**). **×** beside a step unassigns it. By hand, its `steps:` line lists the step IDs.
- **Pillars and status are worked out for you.** Its pillars are the ones its text names (`P1`, `Pillar 2`) and its steps' Plans name. Its status follows its steps: **in use** on a kept step, **under test** on open ones, **dropped** if they were all discarded or superseded, and an **idea** until it's assigned.
- **Where it came from** goes in the text, like any link: `From [[VOPUS mini-game ideas]], idea 8.`

A note's whole header:

```
---
steps: [AR-06, AR-15]
---
```

***

## Troubleshooting

When the build stops, it says why in the terminal. On the page, the edit is undone and the error shows.

- **It stops** on:
  - a bad status or scale;
  - an unknown parent;
  - a minor step on a different branch from its parent;
  - a major step reusing a branch name;
  - a step added to a merged branch;
  - a merge of a branch with open steps;
  - a note naming a step that doesn't exist.
- **A pillar needs a key:** each `## 1. Name` heading in `Game Design Pillars.md` needs a `` Key: `name` `` line under it. Rename or reorder the pillars freely, but keep the keys.
- **It warns** about missing images or files, a step whose owner isn't in `Settings.md`, an owner with no colour (or a colour someone else has), a step with more than one owner, `[[links]]` to no note, and images in `Changelog/images/` or a folder's `assets/` that no step or note shows.
- **Delete is refused** while another step builds on the step or names it as its replacement, or while a note is assigned to it. Change or unassign those first.
- **The editor won't start:** it needs Python 3. If another program holds its port, run `python3 Changelog/serve.py 8124`.
