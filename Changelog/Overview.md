---
title: Design overview
generated: by build.py from the changelog; edit the steps there, not this file
---

# Design overview

Written by `build.py` from [[Game Design Changelog]] on every build, so any edit here is lost. Where everything lives: [Guide](Guide.md).

## Tree

```mermaid
%%{init: {'gitGraph': {'mainBranchName': 'main', 'showCommitLabel': true}} }%%
gitGraph TB:
  commit id: "AR-00 Base game" type: HIGHLIGHT tag: "MAJOR"
  commit id: "AR-01 Design pillars" type: HIGHLIGHT
  commit id: "AR-02 Platform architecture" type: HIGHLIGHT
  commit id: "AR-03 Target devices" type: HIGHLIGHT
  branch crew-night
  commit id: "AR-04 Core premise" type: HIGHLIGHT tag: "MAJOR"
  commit id: "AR-05 Team size" type: HIGHLIGHT
  commit id: "AR-06 Crew jobs" type: HIGHLIGHT
  branch core-verbs
  checkout crew-night
  branch pit-orchestra
  checkout crew-night
  commit id: "AR-07 Run timing" type: HIGHLIGHT
  branch performance-enemy
  checkout crew-night
  commit id: "AR-08 Run timing" type: HIGHLIGHT
  branch noise-cover
  checkout crew-night
  commit id: "AR-09 Crew communication" type: HIGHLIGHT
  commit id: "AR-10 Physics toolbox" type: HIGHLIGHT
  commit id: "AR-11 House generation" type: HIGHLIGHT
  branch generative-theatres
  checkout crew-night
  commit id: "AR-12 Run keepsake" type: HIGHLIGHT
  branch keepsakes
  checkout crew-night
  commit id: "AR-13 Radio item" type: HIGHLIGHT
  checkout noise-cover
  commit id: "AR-14 Noise cover" type: REVERSE tag: "MAJOR"
  checkout core-verbs
  commit id: "AR-15 Core verbs" type: HIGHLIGHT tag: "MAJOR"
  checkout performance-enemy
  commit id: "AR-16 Opposition" type: REVERSE tag: "MAJOR"
  commit id: "AR-17 Stage access" type: REVERSE
  checkout pit-orchestra
  commit id: "AR-18 Pit instruments" type: HIGHLIGHT tag: "MAJOR"
  commit id: "AR-19 Pit sheet music" type: HIGHLIGHT
  commit id: "AR-20 Pit collisions" type: HIGHLIGHT
  commit id: "AR-21 Pit cues" type: HIGHLIGHT
  commit id: "AR-24 Pit setup" type: HIGHLIGHT
  commit id: "AR-25 Pit setup hint" type: HIGHLIGHT
  commit id: "AR-26 Pit playing indicator" type: HIGHLIGHT
  commit id: "AR-27 Pit out-of-tune cue" type: NORMAL tag: "open"
  checkout main
  merge crew-night id: "merge-crew-night"
  checkout generative-theatres
  commit id: "AR-22 House generation" type: NORMAL tag: "MAJOR · open"
  checkout keepsakes
  commit id: "AR-23 Run keepsake" type: NORMAL tag: "MAJOR · open"
```

## Current design

| Variable | Current design | Step | Under test |
| --- | --- | --- | --- |
| Base game | Starting concept | [[Game Design Changelog#AR-00 · Base game · Starting concept\|AR-00]] | — |
| Design pillars | Five pillars, in order of importance | [[Game Design Changelog#AR-01 · Design pillars · Five pillars, in order of importance\|AR-01]] | — |
| Platform architecture | Game sits between the Lobby and Live | [[Game Design Changelog#AR-02 · Platform architecture · Game sits between the Lobby and Live\|AR-02]] | — |
| Target devices | Desktop, phone, phone AR and VR from one Unity build | [[Game Design Changelog#AR-03 · Target devices · Desktop, phone, phone AR and VR from one Unity build\|AR-03]] | — |
| Core premise | Players run an opera night after the crew calls in sick | [[Game Design Changelog#AR-04 · Core premise · Players run an opera night after the crew calls in sick\|AR-04]] | — |
| Team size | Five players per room | [[Game Design Changelog#AR-05 · Team size · Five players per room\|AR-05]] | — |
| Crew jobs | Seat, pit, light, sets and actor | [[Game Design Changelog#AR-06 · Crew jobs · Seat, pit, light, sets and actor\|AR-06]] | — |
| Run timing | 20 minutes, 10 of organisation then a 10-minute aria | [[Game Design Changelog#AR-08 · Run timing · 20 minutes, 10 of organisation then a 10-minute aria\|AR-08]] | — |
| Crew communication | Proximity voice plus a crew walkie-talkie channel | [[Game Design Changelog#AR-09 · Crew communication · Proximity voice plus a crew walkie-talkie channel\|AR-09]] | — |
| Physics toolbox | Momentum, weight and collision, creative and destructive | [[Game Design Changelog#AR-10 · Physics toolbox · Momentum, weight and collision, creative and destructive\|AR-10]] | — |
| House generation | House regenerates every run by real theatre types | [[Game Design Changelog#AR-11 · House generation · House regenerates every run by real theatre types\|AR-11]] | [[Game Design Changelog#AR-22 · House generation · Theatres generated at random, with random tasks and goal locations\|AR-22]] Theatres generated at random, with random tasks and goal locations |
| Run keepsake | Keep a 10–15 s clip and place it in the Main Hall | [[Game Design Changelog#AR-12 · Run keepsake · Keep a 10–15 s clip and place it in the Main Hall\|AR-12]] | [[Game Design Changelog#AR-23 · Run keepsake · Keepsakes as a virtual item or a replay animation\|AR-23]] Keepsakes as a virtual item or a replay animation |
| Radio item | Walkie-talkie is a droppable object with static | [[Game Design Changelog#AR-13 · Radio item · Walkie-talkie is a droppable object with static\|AR-13]] | — |
| Noise cover | *(dropped)* | — | — |
| Core verbs | Grab, place, use, push, throw and jump | [[Game Design Changelog#AR-15 · Core verbs · Grab, place, use, push, throw and jump\|AR-15]] | — |
| Opposition | *(dropped)* | — | — |
| Stage access | *(dropped)* | — | — |
| Pit instruments | Musicians stop playing without an instrument of the type they ask for | [[Game Design Changelog#AR-18 · Pit instruments · Musicians stop playing without an instrument of the type they ask for\|AR-18]] | — |
| Pit sheet music | Musicians ask for a page turn about every two minutes | [[Game Design Changelog#AR-19 · Pit sheet music · Musicians ask for a page turn about every two minutes\|AR-19]] | — |
| Pit collisions | Stands can be knocked over and must be stood back up | [[Game Design Changelog#AR-20 · Pit collisions · Stands can be knocked over and must be stood back up\|AR-20]] | — |
| Pit cues | A thought bubble shows the instrument each musician wants | [[Game Design Changelog#AR-21 · Pit cues · A thought bubble shows the instrument each musician wants\|AR-21]] | — |
| Pit setup | Before the opera, players fetch music stands from the back rooms | [[Game Design Changelog#AR-24 · Pit setup · Before the opera, players fetch music stands from the back rooms\|AR-24]] | — |
| Pit setup hint | Ghost stands in the pit show where the music stands go | [[Game Design Changelog#AR-25 · Pit setup hint · Ghost stands in the pit show where the music stands go\|AR-25]] | — |
| Pit playing indicator | Music notes float above a musician while they play | [[Game Design Changelog#AR-26 · Pit playing indicator · Music notes float above a musician while they play\|AR-26]] | — |
| Pit out-of-tune cue | *(new, under test)* | — | [[Game Design Changelog#AR-27 · Pit out-of-tune cue · A late page or fallen stand makes the music and its notes go wrong\|AR-27]] A late page or fallen stand makes the music and its notes go wrong |
