---
title: The idea in a few words
steps: []
pillars: []
status: open
source:
---

# The idea in a few words

Copy this file into `Ideas/`, name it after the idea, and fill in the frontmatter (the Guide, `Changelog/Guide.md`, has every rule):

- `title`: the idea in a few words. Without it, the file name is used.
- `steps`: the tree points it feeds, e.g. `[AR-06, AR-15]`. Leave it `[]` until it feeds one: the page's Ideas tab still lists it, as "not linked yet".
- `pillars`: the keys of the pillars it touches, e.g. `[chaos, teamwork]`. The keys are the `Key:` lines in `Game Design Pillars/Game Design Pillars.md`.
- `status`: free text, e.g. `open`, `tried`, `parked`.
- `source` (optional): where it came from, e.g. `"[[VOPUS mini-game ideas]] #3"` (quote a [[link]]).

Every file in `Ideas/` is an idea, so `type:` isn't needed. Write the idea itself below in plain markdown. Images go in `Ideas/assets/` and are linked relative to the note, e.g. `![A sketch](assets/sketch.png)`. Files starting with `_`, like this one, never show.
