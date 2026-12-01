---
name: changelog
description: Log game design changes for VOPUS in Changelog/Game Design Changelog.md and rebuild the shareable HTML page. Breaks a change into one-variable Action Research steps (Plan, Act, Observe, Reflect), picks major/minor, opens and merges branches, and closes or supersedes earlier steps. Use whenever the user describes a design change, playtest result, feedback or decision to record, or says "log this", "add a step", "update the changelog", "close AR-xx", or "rebuild the changelog page".
---

# Updating the design changelog

The changelog is an Action Research log. Every step changes **one variable** and is told as one cycle: Plan → Act → Observe → Reflect. The markdown note is the source of truth. `build.py` makes the tree and the Current design table (in `Overview.md`) and the HTML page from it. **`Changelog/Guide.md` is the rulebook** for every file the page reads (where it goes, its format); the page shows it in its Guide tab. Follow it, and if you change a rule, change it there.

Files, all in `Changelog/`:
- `Game Design Changelog.md` holds the steps and merges, and nothing generated.
- `Guide.md`: where every note goes and the format it takes (see above).
- `Overview.md` is written by `build.py` (the tree and the Current design table). Never edit it.
- `build.py` writes `Overview.md` and the `<script id="data">` block in `game-design-changelog.html`, including the pillars (key, name and text) it reads from `Game Design Pillars.md`, the notes, the guide, and a record of what it read, skipped and warned about (the Guide tab lists it). It also holds the note edits the page's editor makes (`edit_step`, `add_step`, `add_merge`, `delete_step`), so the step format lives in this one file.
- `game-design-changelog.html` is only markup and that data block. The page's look and code live in `assets/`: `changelog.css`, `changelog.js` (the read-only viewer), `changelog-edit.js` (the page editor, which builds on the viewer's `window.ChangelogPage` and sends its edits to `serve.py`).
- `test_build.py` is the self-check for the branch and merge rules. `test_edit.py` and `test_serve.py` check the note edits and `serve.py`; both run on `test_fixture.md`, not the real note.
- `assets/` also holds step images.

The page also has a local editor: `python3 serve.py` (in `Changelog/`), or one of the `Edit Changelog` launchers in the repo folder (Windows `.bat`, Mac `.command`, Linux `.sh`), serves the repo on 127.0.0.1 only and opens the page; starting it again while it runs just opens the page. There, a step's fields (title, status, evidence, Plan/Act/Observe/Reflect) are typed into directly and save when the field is left; the step's panel offers `+ Step`, `+ Branch`, `Merge into <base>` (merging marks the branch's open steps kept) and `Delete` (it asks first, and refuses while another step builds on the step, names it as its replacement, or a note's `steps:` line links it). Each save is made by `serve.py` to the note as it is on disk, then `build.py` runs (a save it rejects is undone); the page reloads when the tree changes. Loading the page rebuilds it, so edits you make straight in the markdown show on the next reload without running `build.py` by hand (still run it when `serve.py` isn't running). It never touches git, so the changed note and page still need a commit and push. `test_serve.py` checks the save calls. The editor doesn't show on GitHub Pages or when the file is opened directly.

Notes go in exactly three folders, and the folder sets their type (the Guide has the details):
- `Ideas/`: one idea per file (copy `Ideas/_template.md`). Always listed in the **Ideas** tab; `steps: []` reads "not linked yet".
- `Notes/`: research, sketches and other notes (`type: note | research | sketch`, copy `Notes/_template.md`). They show only in the cards of the steps their `steps:` lists.
- `Game Design Pillars/`: the pillars note and foundation documents (`type: foundation`), linked to the steps that wrote them.

Nothing else is read. `pillars:` lists pillar **keys** (the `Key:` line under each pillar heading, e.g. `[chaos, teamwork]`), never numbers. Lists may be `[a, b]` or indented `- a` lines. The **Next tests** tab lists open steps from their Reflect line, so write it as the test to run ("Pending; test whether …"). `build.py` stops on an unknown step, pillar or type, and prints warnings (missing image, `[[link]]` to no note, a note without steps): fix those too. When a new step grows out of an idea, add the new step's ID to that idea's `steps:` line.

The page is published to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`. It runs `test_build.py` and `build.py` there, so a push is enough to update the shared URL.

Also read `Game Design Pillars/Game Design Pillars.md`. Whether a step is major or minor depends on the pillars.

## 1. Read before writing

Read `Guide.md`, the **Current design** table in `Overview.md` (it lists the variable names already in use) and every step in the note. Note the highest `AR-` number, every branch name, and which branches still have `open` steps.

## 2. Split the change into one-variable steps

What the user describes is usually several changes at once. Break it up until each step changes one variable.

- **Test:** could one part be kept while another part is reverted? Then they are separate steps.
- **One variable** means one design element that can be named: a rule, a number, a mechanic, a tool, a layout, a role. "Rework the stage crew" is not one variable. "Number of crew roles", "Rope-pull verb" and "Cue timing window" are.
- **Reuse variable names.** If the variable is already in the Current design table, use the exact same name so its history stays in one row. Only make a new name for a new design element.
- **Order the steps by dependency.** A step that only makes sense after another one comes after it and uses it as its parent.
- **Keep one cycle per step.** If one piece of evidence covers several steps, write each step's Observe and Reflect about its own variable.

Before you write anything, show the user the proposed split in one short list (ID, variable, change, major/minor, branch). Ask only when the split or the facts really are unclear. Otherwise go ahead.

## 3. Major or minor

- **major**: changes how one of the five design pillars shows up in play. Name the pillar in the Plan, e.g. "Pillar 2 (simple, embodied interactions): …". A major step always opens a **new** branch.
- **minor**: anything else (numbers, layout, art, controls, pacing). A minor step stays on its parent's branch.

If you can't tie the change to a pillar, it's minor.

## 4. Pick the parent and branch (this decides the tree)

`parents:` lists one step ID. `build.py` uses that parent to work out forks and merges, so pick it carefully:

| Step | parent | branch | Result in the tree |
| --- | --- | --- | --- |
| minor | the latest step on the branch it refines (`main` if it refines no open idea) | same as the parent | continues that branch |
| major, building on a **settled** branch (no `open` steps, and its major step not `discarded`) | the **last** step of that branch | new name | build adds `merge-<branch>` into that branch's base, then forks the new branch off the merge |
| merge entry `### Merge · <branch> · …` | — | — | build adds `merge-<branch>` into that branch's base; a later major step on the branch's last step forks off the merge |
| major, building on a branch that still has `open` steps | a step on that branch | new name | nests inside the open branch, no merge yet |
| major, building on a trunk step or an abandoned branch | that step | new name | forks off that step |
| major, starting fresh | the latest step on `main` | new name | forks off main |

Rules:
- To **merge** a branch, settle it first (close every open step on it, see step 5). Then either:
  - add a **merge entry** below its last step, when the user confirms the branch's design is integrated (no new step needed):
    ```markdown
    ### Merge · pit-orchestra · The pit mini-game joins the crew night
    > date: 2026-11-30
    ```
    `build.py` merges it into the branch it forked from (its `base`). It stops if the branch is the trunk, still has open steps, its major step was discarded, or it was already merged.
  - or make the next major step's parent the branch's **last** step, and the merge happens by itself. Pick any earlier step and it nests instead of merging.
- A merged branch takes no more steps: further work on that design is a new major step built on its last step (which then forks off the merge).
- Branch names are short, lowercase and hyphenated, and say the idea: `rope-verbs`, `shared-cue-board`. Never reuse a name, even one from an abandoned branch.
- Steps are written in file order and a parent must come above its child. Append new steps below the last step.

## 5. Statuses and closing earlier steps

- A new step is `open` unless the user already has evidence that settles it.
- Every step stays in the log. Don't delete a step unless the user asks; close it instead:
  - `kept`: the evidence supports it and it is part of the current design.
  - `discarded`: it was tried and rejected. If it was a major step, its branch is now abandoned.
  - `superseded by AR-xx`: it was kept, then a later step changed the **same variable** again. When you add that later step, update the old step's status in the same edit.
- When the user reports results for an open step, fill in that step's **Observe** and **Reflect**, set its `evidence:` and `status:`, and add no new step. Only add a step if the results lead to a new change.
- Never make up observations. With no evidence yet, write `- **Observe:** Not tested yet.` and `- **Reflect:** Pending; test whether …` (the test that would settle it) and keep the step `open`.

## 6. Write the step

Copy the template from the comment under `## Steps`:

```markdown
### AR-07 · Rope-pull verb · Pull replaces click for all rope tasks
> branch: rope-verbs · scale: major · parents: AR-04 · date: 2026-11-30 · evidence: prototype · status: open

- **Plan:** Pillar 2 (simple, embodied interactions): …why, and what we expect to see.
- **Act:** …what exactly was changed.
- **Observe:** …what the evidence showed (or "Not tested yet.").
- **Reflect:** …what it means for the design and what to try next.

![Rope pull in the greybox](assets/ar-07-rope-pull.png)
```

Format rules (the parser is strict):
- Heading: `### ID · Variable · Change`, separated by ` · `. The variable may not contain `·`.
- ID: the next number after the highest one, zero-padded (`AR-07`, `AR-10`).
- Meta line: one line starting with `>`, fields separated by ` · `. Field values may not contain ` · `.
- `date:` today, as `YYYY-MM-DD`. `evidence:` one of `desk analysis`, `feedback`, `prototype`, `playtest`. `status:` `kept`, `open`, `discarded` or `superseded by AR-xx`.
- **Each of Plan, Act, Observe and Reflect must fit on one line.** The parser only reads the line the label is on. Write it as one dense line, with no sub-bullets.
- Put images in `Changelog/assets/` named `ar-NN-<slug>.<ext>` and list them under the step as `![caption](assets/file)`.
- Don't edit `Overview.md` or the HTML page's data block: `build.py` writes both.

## 7. Rebuild and check

Run this in `Changelog/`:

```bash
python3 build.py
```

It prints `N steps, M branches, K notes, W warnings → …`, with each warning on its own line. If it exits with an error, fix what it names and run it again; fix the warnings too. Then check the tree in `Overview.md`:
- Each new step sits on the branch you intended.
- A `merge-<branch>` node appears where you meant to merge, and nowhere else.
- The Current design table shows the expected current design and the open tests for each variable you touched.

If you changed `build.py` itself, also run `python3 test_build.py` (it prints `ok`). If you changed the step format or the editing functions in `build.py`, also run `python3 test_edit.py` (it prints `edit ok`) and `python3 test_serve.py` (`serve ok`).

## 8. Report

Tell the user, briefly: the steps added or closed (ID, variable, status), any branch opened, merged or abandoned, and that the page was rebuilt. Link the note and `game-design-changelog.html`. Flag any step you left `open` for lack of evidence.
