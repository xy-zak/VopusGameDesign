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
  branch light-hanging
  checkout crew-night
  branch ladder-balance
  checkout crew-night
  branch cable-run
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
  branch two-channel-info
  checkout generative-theatres
  commit id: "AR-22 House generation" type: NORMAL tag: "MAJOR · open"
  checkout keepsakes
  commit id: "AR-23 Run keepsake" type: NORMAL tag: "MAJOR · open"
  checkout light-hanging
  commit id: "AR-28 Light aiming" type: NORMAL tag: "MAJOR"
  commit id: "AR-29 Light breakage" type: REVERSE
  checkout ladder-balance
  commit id: "AR-30 Ladder balance" type: NORMAL tag: "MAJOR"
  commit id: "AR-31 Ladder carry" type: HIGHLIGHT
  checkout cable-run
  commit id: "AR-32 Cable trip" type: HIGHLIGHT tag: "MAJOR"
  commit id: "AR-33 Cable tidy" type: REVERSE
  checkout two-channel-info
  commit id: "AR-34 Information channels" type: NORMAL tag: "MAJOR · open"
  commit id: "AR-35 Onboarding" type: NORMAL tag: "open"
  checkout generative-theatres
  commit id: "AR-36 House zones" type: NORMAL tag: "open"
  checkout light-hanging
  merge ladder-balance id: "merge-ladder-balance"
  commit id: "AR-37 Light hanging" type: NORMAL tag: "open"
  commit id: "AR-38 Ladder balance" type: NORMAL tag: "open"
  checkout cable-run
  commit id: "AR-39 Cable physics" type: NORMAL tag: "open"
  commit id: "AR-40 Socket layout" type: NORMAL tag: "open"
  checkout light-hanging
  commit id: "AR-41 Ladder count" type: NORMAL tag: "open"
  checkout main
  merge core-verbs id: "merge-core-verbs"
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
| Light aiming | *(dropped)* | — | — |
| Light breakage | *(dropped)* | — | — |
| Ladder balance | *(new, under test)* | — | [[Game Design Changelog#AR-38 · Ladder balance · The hanging aim wobbles with the ladder and must be held in a gauge's green sliver\|AR-38]] The hanging aim wobbles with the ladder and must be held in a gauge's green sliver |
| Ladder carry | A ladder is easy to carry with two players and swings wildly with one | [[Game Design Changelog#AR-31 · Ladder carry · A ladder is easy to carry with two players and swings wildly with one\|AR-31]] | — |
| Cable trip | A plugged-in cable becomes a trip wire that unplugs its device | [[Game Design Changelog#AR-32 · Cable trip · A plugged-in cable becomes a trip wire that unplugs its device\|AR-32]] | — |
| Cable tidy | *(dropped)* | — | — |
| Information channels | *(new, under test)* | — | [[Game Design Changelog#AR-34 · Information channels · Every game cue comes two ways, in words and as an icon or sound placed in the world\|AR-34]] Every game cue comes two ways, in words and as an icon or sound placed in the world |
| Onboarding | *(new, under test)* | — | [[Game Design Changelog#AR-35 · Onboarding · Teaches the crew's values, in text, pictures and sound\|AR-35]] Teaches the crew's values, in text, pictures and sound |
| House zones | *(new, under test)* | — | [[Game Design Changelog#AR-36 · House zones · Every generated house keeps a front and a back of house\|AR-36]] Every generated house keeps a front and a back of house |
| Light hanging | *(new, under test)* | — | [[Game Design Changelog#AR-37 · Light hanging · One game: place a ladder, carry a light up and hang it on the truss\|AR-37]] One game: place a ladder, carry a light up and hang it on the truss |
| Cable physics | *(new, under test)* | — | [[Game Design Changelog#AR-39 · Cable physics · Power cables are rope-physics lines pulled from rolls on the ground\|AR-39]] Power cables are rope-physics lines pulled from rolls on the ground |
| Socket layout | *(new, under test)* | — | [[Game Design Changelog#AR-40 · Socket layout · Sockets near the stage fill up, so later cables have to run further\|AR-40]] Sockets near the stage fill up, so later cables have to run further |
| Ladder count | *(new, under test)* | — | [[Game Design Changelog#AR-41 · Ladder count · One ladder for the whole crew, moved around the stage to each mission\|AR-41]] One ladder for the whole crew, moved around the stage to each mission |
