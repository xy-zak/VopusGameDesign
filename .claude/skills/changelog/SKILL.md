---
name: changelog
description: Log game design changes for VOPUS in Changelog/Game Design Changelog.md and rebuild the shareable HTML page. Breaks a change into one-variable Action Research steps (Plan, Act, Observe, Reflect), picks major/minor, opens and merges branches, and closes or supersedes earlier steps. Use whenever the user describes a design change, playtest result, feedback or decision to record, or says "log this", "add a step", "update the changelog", "close AR-xx", or "rebuild the changelog page".
---

# Updating the design changelog

The changelog is a rapid Action Research log. Each step is one short cycle on **one variable**:
- **Plan** says what changes, why, and what we expect to see.
- **Act** says what was done.
- **Observe** records the evidence.
- **Reflect** gives the decision and the next test.

Cycles stay small and quick, and the cheapest evidence that can settle a step is enough. Nothing is rewritten: a step is closed, superseded or discarded, never erased.

`Changelog/Guide.md` holds the rules for the user, and the page shows it in its Guide tab. This skill follows it. If you change a rule, change it in both files, and keep the Guide short.

## 1. Read only what the change needs

Don't read the whole changelog: most of it has nothing to do with one change. Instead:

```bash
cd Changelog
sed -n '/^## Current design/,$p' Overview.md                    # every variable, its current design, open tests
grep -nA1 '^### ' "Game Design Changelog.md" | grep -v '^--$'  # every step and merge: heading + meta line
grep -n '^## \|^Key:' "../Foundational/Game Design Pillars.md"  # pillar names and keys
sed -n '/^## Owners/,$p' Settings.md                           # who can own a branch
```

- The step index gives you the highest `AR-` number, each step's branch, scale, parent and status, and the merges. Skip the two template headings inside the `<!-- -->` comment at the top.
- Then read in full only the steps you will close, supersede or build on, using `sed -n '<line>,+8p'` from the index.
- Open `Overview.md`'s tree only if the branch layout is unclear from the index.
- Read the pillar text only when deciding major or minor is close.
- To find the notes assigned to a step: `grep -ln 'AR-xx' ../Notes/*.md ../Foundational/*.md`. Notes not assigned yet: `grep -l '^steps: \[\]' ../Notes/*.md`.

## 2. Split the change into one-variable steps

- **Test:** could one part be kept while another is reverted? Then they are separate steps.
- A variable is one nameable design element: a rule, a number, a mechanic, a tool, a layout, a role. "Rework the stage crew" is not one variable. "Number of crew roles" is.
- **Reuse names:** if the variable is in the Current design table, use its exact name, so its history stays in one row.
- Order the steps by dependency. A parent comes above its child, and new steps go below the last step.
- One piece of evidence can cover several steps. Each step still gets its own Observe and Reflect about its own variable.

Show the user the split in one short list: ID, variable, change, major/minor, branch, parent. Ask only when the facts are unclear. Otherwise go ahead.

## 3. Major or minor, parent and branch

- **major**: it changes how a pillar shows up in play. Name the pillar in the Plan, e.g. "Pillar 2 (simple, embodied interactions): …". A major step always opens a **new** branch.
- **minor**: anything else (numbers, layout, art, controls, pacing). It stays on its parent's branch. If you can't tie the change to a pillar, it's minor.

`parents:` is one step ID, and `build.py` draws forks and merges from it:

| Step | parent | Result |
| --- | --- | --- |
| minor | the latest step on the branch it refines (`main` if none) | continues that branch |
| major, on a **settled** branch (no `open` steps, its major step not `discarded`) | that branch's **last** step | build merges the branch into its base, then forks the new branch off the merge |
| major, on a branch with `open` steps | a step on that branch | nests inside it, no merge |
| major, on a trunk step or an abandoned branch | that step | forks off it |
| major, fresh | the latest step on `main` | forks off main |

- **Merging:** when the user confirms a settled branch is integrated, add a merge entry below its last step. The build stops if the branch still has open steps, was abandoned, or is already merged.
  ```markdown
  ### Merge · pit-orchestra · The pit joins the crew night
  > date: 2026-12-01
  ```
- **Joining two branches:** when two branches become one design, merge the settled one into the other by adding `· into: <branch>` to the merge's date line (`> date: 2026-12-08 · into: light-hanging`). The target must be another branch that is still going; it carries on from the merge with minor steps, so no new branch is opened. Only the build checks this; the page's Merge button merges back into the base.
- A merged branch takes no more steps. Further work on it is a major step on its last step.
- **Discarding:** setting a branch's major step to `discarded` abandons the branch. Don't merge it: the page folds it into a stub that curves back from its fork point (its steps stay reachable), and further work is a new major step.
- **Branch names:** short, lowercase, hyphenated, and they name the idea. Never reuse one.

## 4. Write or close the step

The format is in the Guide's "2. Steps" section. The parser is strict:
- The heading is `### AR-NN · Variable · Change`.
- The meta line goes in this order: `branch · scale · parents · date (today) · evidence · status`, then `· owner: Name` on a step that has an owner. One owner per step, never two. A minor step without `owner:` takes its major step's.
- Plan, Act, Observe and Reflect take **one line each**, with no sub-bullets.
- Neither the variable nor any field may contain ` · `.

Statuses:
- **New step:** `open`, unless the user already has evidence that settles it. With no evidence, write `Observe: Not tested yet.` and `Reflect: Pending; test whether …` (the Next tests tab lists that line). Never invent observations.
- **Results for an open step:** fill in its Observe and Reflect, and set `evidence:` and `status:` to `kept` or `discarded`. Add a step only if the results lead to a new change.
- **A later step changes a kept variable again:** set the old step to `superseded by AR-xx` in the same edit.
- **Owner:** one per step, and only when the user says who looks after it. A major step's owner owns its branch; leave `owner:` off a minor step unless the user names someone other than its major step's owner. Use a name from `Settings.md`'s Owners table; if the user asks for a new owner, add them to the `| Name | Role | Colour |` table first (a name can't contain a comma), with the first colour in `build.py`'s `COLOURS` that no owner has yet. A step's point is drawn in its owner's colour and its branch's line in its major step's owner's. Never guess one. Renaming an owner means changing the table and every `owner:` that names them.
- **Don't delete steps** unless the user asks.
- **Notes:** everything that isn't a step is a note in `Notes/` (ideas included; there is no Ideas folder). When a step grows out of a note, assign it: add the step's ID to that note's `steps:` line, kept in step order (the page's editor does the same). `steps:` is a note's only header line: its title is its file name (no `# heading` repeating it), its pillars come from its text (`P1`, `Pillar 2`) and its steps' Plans, its status from its steps, and where it came from is a line in its text (`From [[…]]`). Renaming a note means updating every `[[link]]` to it.
- **Images:** a step's go in `Changelog/images/`, named after what they show (`main-hall.jpg`, not after a step), listed under the step as `![caption](images/file)`. A note's go in its folder's `assets/`. Never put images in `Changelog/assets/` (the page's code). Scale big photos to about 2000px first. The build warns about images nothing shows.
- Never edit `Overview.md` or the HTML data block: `build.py` writes both.

## 5. Rebuild and check

```bash
cd Changelog && python3 build.py
```

- It prints `N steps, M branches, K notes, W warnings`. Fix any error it stops on, and any warning.
- Check the result with the step index from step 1 and the Current design table in `Overview.md`: each new step is on the intended branch, any `merge-<branch>` is where you meant it, and the current design and open tests are right.
- If you changed `build.py`, also run `python3 test_build.py`, `python3 test_edit.py` and `python3 test_serve.py`.

The page is published by pushing to `main`, through `.github/workflows/pages.yml`. Commit and push only when the user asks.

## 6. Report

Report briefly:
- the steps added or closed (ID, variable, status);
- any branch opened, merged or abandoned;
- that the page was rebuilt.

Flag any step left `open` for lack of evidence.
