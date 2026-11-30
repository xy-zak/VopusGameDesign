---
title: Game Design Changelog
project: VOPUS
heading: "GAME DESIGN LOG : VOPUS : Design Changelog"
intro: log of the game design, one variable per step, one branch per major change
html: game-design-changelog.html
major: changes how a design pillar shows up in play; opens a branch
minor: any other change; stays on its branch
---

# Game Design Changelog

Every change to the game design is one step that changes **one variable**, told as a loop: **Plan** (what to change and why), **Act** (what was changed), **Observe** (what the evidence showed), **Reflect** (what it means for the design). Every step stays in the log, whether it was kept, replaced or rejected.

Each step is **major** or **minor**. A major step changes how one of the game's design pillars (see `Game Design Pillars`) shows up in play. A minor step changes anything else: numbers, layout, art, controls, pacing. A major step opens a branch, and the minor steps that follow it stay on that branch. Once a branch's design is confirmed (no open steps left), it merges back into the branch it came from: either with a merge entry (`### Merge · branch · what it brings`), or by itself when the next major step builds on its last step. A merged branch takes no more steps. A branch whose major step was rejected is abandoned, and a branch with open steps can't merge yet, so any later major step nests inside it.

**Scale:** `major` opens a branch · `minor` stays on it.
**Status:** `kept` part of the current design · `open` under test · `superseded` kept for a while, then replaced · `discarded` tried and rejected.
**Evidence:** `desk analysis` (reasoning, paper tests) · `feedback` (design review) · `prototype` · `playtest`.

The shareable page with the full tree is `game-design-changelog.html`, built from this note by running `python3 build.py` in this folder. The tree and the table below are generated; edit the steps, not these blocks.

Notes and ideas anywhere in the repo (one per file in `Ideas/`) show in a step's card when their frontmatter lists it, e.g. `steps: [AR-06, AR-15]`. Every idea also shows in the page's Ideas list, linked or not. Pushing to GitHub rebuilds and republishes the page. To edit on the page itself, run `python3 serve.py` in this folder: it opens the page with an [ Edit ] button in the tree's bar, and each save writes this note, runs `build.py` and reloads the page. Commit and push the changed files as usual.

## Tree

<!-- BEGIN TREE (generated) -->
```mermaid
%%{init: {'gitGraph': {'mainBranchName': 'main', 'showCommitLabel': true}} }%%
gitGraph TB:
  commit id: "AR-00 Base game" type: HIGHLIGHT tag: "MAJOR"
  commit id: "AR-01 Design pillars" type: HIGHLIGHT
  commit id: "AR-02 Platform architecture" type: HIGHLIGHT
  commit id: "AR-03 Target devices" type: HIGHLIGHT
  branch crew-night
  commit id: "AR-04 Core premise" type: NORMAL tag: "MAJOR · open"
  commit id: "AR-05 Team size" type: NORMAL tag: "open"
  commit id: "AR-06 Crew jobs" type: NORMAL tag: "open"
  branch core-verbs
  checkout crew-night
  branch pit-orchestra
  checkout crew-night
  commit id: "AR-07 Run timing" type: NORMAL tag: "open"
  branch performance-enemy
  checkout crew-night
  commit id: "AR-08 Run timing" type: NORMAL tag: "open"
  branch noise-cover
  checkout crew-night
  commit id: "AR-09 Crew communication" type: NORMAL tag: "open"
  commit id: "AR-10 Physics toolbox" type: NORMAL tag: "open"
  commit id: "AR-11 House generation" type: NORMAL tag: "open"
  commit id: "AR-12 Run keepsake" type: NORMAL tag: "open"
  commit id: "AR-13 Radio item" type: NORMAL tag: "open"
  checkout noise-cover
  commit id: "AR-14 Noise cover" type: NORMAL tag: "MAJOR · open"
  checkout core-verbs
  commit id: "AR-15 Core verbs" type: NORMAL tag: "MAJOR · open"
  checkout performance-enemy
  commit id: "AR-16 Opposition" type: NORMAL tag: "MAJOR · open"
  commit id: "AR-17 Stage access" type: NORMAL tag: "open"
  checkout pit-orchestra
  commit id: "AR-18 Pit instruments" type: NORMAL tag: "MAJOR · open"
  commit id: "AR-19 Pit sheet music" type: NORMAL tag: "open"
  commit id: "AR-20 Pit collisions" type: NORMAL tag: "open"
  commit id: "AR-21 Pit cues" type: NORMAL tag: "open"
```
<!-- END TREE -->

## Current design

<!-- BEGIN CURRENT (generated) -->
| Variable | Current design | Step | Under test |
| --- | --- | --- | --- |
| Base game | Starting concept | [[#AR-00 · Base game · Starting concept\|AR-00]] | — |
| Design pillars | Five pillars, in order of importance | [[#AR-01 · Design pillars · Five pillars, in order of importance\|AR-01]] | — |
| Platform architecture | Game sits between the Lobby and Live | [[#AR-02 · Platform architecture · Game sits between the Lobby and Live\|AR-02]] | — |
| Target devices | Desktop, phone, phone AR and VR from one Unity build | [[#AR-03 · Target devices · Desktop, phone, phone AR and VR from one Unity build\|AR-03]] | — |
| Core premise | *(new, under test)* | — | [[#AR-04 · Core premise · Players run an opera night after the crew calls in sick\|AR-04]] Players run an opera night after the crew calls in sick |
| Team size | *(new, under test)* | — | [[#AR-05 · Team size · Five players per room\|AR-05]] Five players per room |
| Crew jobs | *(new, under test)* | — | [[#AR-06 · Crew jobs · Seat, pit, light, sets and actor\|AR-06]] Seat, pit, light, sets and actor |
| Run timing | *(new, under test)* | — | [[#AR-07 · Run timing · About 10 minutes, the arias are the timer\|AR-07]] About 10 minutes, the arias are the timer; [[#AR-08 · Run timing · 20 minutes, 10 of organisation then a 10-minute aria\|AR-08]] 20 minutes, 10 of organisation then a 10-minute aria |
| Crew communication | *(new, under test)* | — | [[#AR-09 · Crew communication · Proximity voice plus a crew walkie-talkie channel\|AR-09]] Proximity voice plus a crew walkie-talkie channel |
| Physics toolbox | *(new, under test)* | — | [[#AR-10 · Physics toolbox · Momentum, weight and collision, creative and destructive\|AR-10]] Momentum, weight and collision, creative and destructive |
| House generation | *(new, under test)* | — | [[#AR-11 · House generation · House regenerates every run by real theatre types\|AR-11]] House regenerates every run by real theatre types |
| Run keepsake | *(new, under test)* | — | [[#AR-12 · Run keepsake · Keep a 10–15 s clip and place it in the Main Hall\|AR-12]] Keep a 10–15 s clip and place it in the Main Hall |
| Radio item | *(new, under test)* | — | [[#AR-13 · Radio item · Walkie-talkie is a droppable object with static\|AR-13]] Walkie-talkie is a droppable object with static |
| Noise cover | *(new, under test)* | — | [[#AR-14 · Noise cover · Loud work only safe from 4:00 to 10:00\|AR-14]] Loud work only safe from 4:00 to 10:00 |
| Core verbs | *(new, under test)* | — | [[#AR-15 · Core verbs · Grab, place, use, push, throw and jump\|AR-15]] Grab, place, use, push, throw and jump |
| Opposition | *(new, under test)* | — | [[#AR-16 · Opposition · The performance itself is the enemy\|AR-16]] The performance itself is the enemy |
| Stage access | *(new, under test)* | — | [[#AR-17 · Stage access · Nobody on stage during the show\|AR-17]] Nobody on stage during the show |
| Pit instruments | *(new, under test)* | — | [[#AR-18 · Pit instruments · Musicians stop playing without the right instrument, players deliver from a rack\|AR-18]] Musicians stop playing without the right instrument, players deliver from a rack |
| Pit sheet music | *(new, under test)* | — | [[#AR-19 · Pit sheet music · Players turn each musician's pages on time\|AR-19]] Players turn each musician's pages on time |
| Pit collisions | *(new, under test)* | — | [[#AR-20 · Pit collisions · Bumping musicians drops instruments, bumping stands drops sheets\|AR-20]] Bumping musicians drops instruments, bumping stands drops sheets |
| Pit cues | *(new, under test)* | — | [[#AR-21 · Pit cues · Musicians signal when they need a page turn or an instrument\|AR-21]] Musicians signal when they need a page turn or an instrument |
<!-- END CURRENT -->

## Steps

<!-- To add a step, copy this block below the last step, fill it in, then run `python3 build.py`.
     ID: next number. Variable: the one thing that changes (reuse the same name for later changes to it).
     branch: a minor step uses its parent's branch; a major step names a new branch.
     parents: the step it follows (usually the one above). status: kept | open | superseded by AR-xx | discarded.
     Images go in assets/ and are listed under the step as ![caption](assets/file.png).

### AR-01 · Variable · The change in a few words
> branch: main · scale: minor · parents: AR-00 · date: 2026-11-29 · evidence: desk analysis · status: open

- **Plan:** What to change and why.
- **Act:** What was changed.
- **Observe:** What the evidence showed.
- **Reflect:** What it means for the design.

     To merge a settled branch back into the branch it came from, add a merge entry below its last step:

### Merge · branch-name · What the confirmed design brings back
> date: 2026-11-30
-->

### AR-00 · Base game · Starting concept
> branch: main · scale: major · parents: — · date: 2026-11-29 · evidence: desk analysis · status: kept

- **Plan:** Write down the game as it stands before any change is logged, so every later step has something to change.
- **Act:** The brief: a co-op game inside the VOPUS Platform (Horizon Europe, 2026–2029) that a group enters together from a room in the Lobby; it should be fun, put communication between players first, and quietly teach what goes into making an opera.
- **Observe:** No build or playtest yet; everything known so far comes from desk work (the brief, the EU project pages and the co-op research breakdown of 23 Nov 2026).
- **Reflect:** The first steps are ideation: set the foundations (pillars, platform, devices), then log the first concept proposals as open branches to test.

### AR-01 · Design pillars · Five pillars, in order of importance
> branch: main · scale: minor · parents: AR-00 · date: 2026-11-30 · evidence: desk analysis · status: kept

- **Plan:** Set the design pillars first, since they decide what counts as a major step and give every later idea something to be judged against.
- **Act:** Wrote `Game Design Pillars/Game Design Pillars.md`: 1 Order the chaos, 2 Simple embodied interactions, 3 Teach what opera crew does not how, 4 Teamwork is key, 5 Replayability and progress through learning and creativity.
- **Observe:** The co-op research breakdown (`Sketches/`, 23 Nov 2026) finds the same levers in Overcooked! 2, Moving Out, Unrailed!, PlateUp! and Lovers: visible overload (P1), jobs readable in seconds (P2) and work spread so no one player directs everyone (P4).
- **Reflect:** The pillars match what works in the genre; P3 (the breadth of opera roles) and the single-player wish in P4 have no genre precedent and need their own testing.

![The chaos loop from the co-op research breakdown](assets/ar-01-chaos-loop.svg)

### AR-02 · Platform architecture · Game sits between the Lobby and Live
> branch: main · scale: minor · parents: AR-01 · date: 2026-11-30 · evidence: desk analysis · status: kept

- **Plan:** Place the game in the wider VOPUS Platform so its design knows where players come from and where they go after a run.
- **Act:** Wrote `Game Design Pillars/Game High-Level Architecture.md`: the Lobby (digital opera museum, rooms, real-opera info), the Game (group runs entered from a Lobby room) and Live (live digitised opera, not yet defined), with SSH research across all three.
- **Observe:** Rooms are the link from the Lobby to the Game; the EU materials (CORDIS, vopus.eu) call the shared world Operaland and plan three pilots, growing from one opera house to a networked premiere.
- **Reflect:** The game must fit the platform's rooms and accounts and build in research logging from the start; the overlap between the Game and Live is still undefined.

### AR-03 · Target devices · Desktop, phone, phone AR and VR from one Unity build
> branch: main · scale: minor · parents: AR-02 · date: 2026-11-30 · evidence: desk analysis · status: kept

- **Plan:** Fix the device targets early, since they limit processing, input, movement and UI for every later idea.
- **Act:** Wrote `Game Design Pillars/Game Design Limitations.md`: desktop browser, phone browser, phone browser AR and VR headsets, 3D in Unity, UI that works at every size, plus limits on networking, voice, accessibility, research data and rights.
- **Observe:** Desk research (Nov 2026): Unity has WebGPU web builds but no official WebXR export, and iOS Safari has no WebXR, so browser AR on phones is Android-only for now.
- **Reflect:** Design for a mid-range phone with one verb set mapped to every device; open questions remain on browser or native VR and on the scale of the world in AR.

### AR-04 · Core premise · Players run an opera night after the crew calls in sick
> branch: crew-night · scale: major · parents: AR-03 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pillar 3 (teach what opera crew does) and Pillar 4 (teamwork is key): give the game a premise that puts players in many crew roles at once and makes them need each other.
- **Act:** Thibaud's concept board (`Sketches/VOPUS game concepts by Thibaud.md`): the whole crew called in sick, the guests are already arriving, and the players have to run the entire night between them.
- **Observe:** Not tested yet.
- **Reflect:** Pending.

![Game start: the guests arrive](assets/ar-04-premise.jpg)

### AR-05 · Team size · Five players per room
> branch: crew-night · scale: minor · parents: AR-04 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Set how many players share a run, since team size decides how many jobs each player holds and how much they have to talk.
- **Act:** The concept board teams up five players in the Main Hall, who then step through the portal together into a run.
- **Observe:** Desk note: the co-op research breakdown targets four-player sessions, and the pillars also ask for single player, so five is untested against both.
- **Reflect:** Pending; test whether five fits the five crew jobs, or whether runs need to scale from one to five players.

![Meeting other players in the Main Hall](assets/ar-05-main-hall.jpg)

### AR-06 · Crew jobs · Seat, pit, light, sets and actor
> branch: crew-night · scale: minor · parents: AR-05 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pick a small set of crew jobs that shows the breadth of a performance without going deep into any one of them.
- **Act:** Concept board jobs: seat the guests, set the orchestra in the pit, rig and aim the lighting and bring in the scenography, plus an actor role in the roles diagram.
- **Observe:** Not tested yet.
- **Reflect:** Pending; `Sketches/VOPUS mini-game ideas.md` holds first designs for these jobs, plus wardrobe and cable patching.

![Five roles around the crew of five](assets/ar-06-five-roles.svg)

### AR-07 · Run timing · About 10 minutes, the arias are the timer
> branch: crew-night · scale: minor · parents: AR-06 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pace the run so the pressure builds by itself instead of through extra rules.
- **Act:** Concept board: a run lasts about 10 minutes, the length of the arias, and each aria sets off a new disaster, building up to the finale.
- **Observe:** Not tested yet.
- **Reflect:** Pending.

![Chaos rising across the arias](assets/ar-07-arias.svg)

### AR-08 · Run timing · 20 minutes, 10 of organisation then a 10-minute aria
> branch: crew-night · scale: minor · parents: AR-07 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Try a run that also shows the work before the curtain goes up, while the house fills.
- **Act:** Thibaud's timing sketch (`Sketches/VOPUS game timing by Thibaud.md`): Organisation from 0 to 10 min with the doors opening at 4:00, then the Aria from 10 to 20 min with the house seated and dark.
- **Observe:** Desk note: this contradicts the 10-minute run in AR-07, and 20 minutes is long for phone battery and VR comfort (AR-03).
- **Reflect:** Pending; test both lengths and keep one.

### AR-09 · Crew communication · Proximity voice plus a crew walkie-talkie channel
> branch: crew-night · scale: minor · parents: AR-08 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Let the team coordinate with simple, limited means, which is also what the communication research needs to observe.
- **Act:** The concept board compares directed taps (who, where, do) with just talking, and leans towards proximity voice up close plus a walkie-talkie channel for the crew.
- **Observe:** Desk note: the limitations doc requires the game to stay playable without voice, and the co-op research names strangers without a microphone as the genre's least solved problem.
- **Reflect:** Pending; voice needs a non-verbal fallback such as pings or quick commands.

![Two crew members on the walkie-talkie](assets/ar-09-walkie-talkie.svg)

### AR-10 · Physics toolbox · Momentum, weight and collision, creative and destructive
> branch: crew-night · scale: minor · parents: AR-09 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Let players solve a room in more than one way without adding more controls.
- **Act:** Concept board: players can't stretch their body to cheat, but can use momentum, weight and collision, and the same physics can send a priceless instrument crashing to the floor.
- **Observe:** Desk note: physics that matters for gameplay is the hardest thing to keep in sync between five players on mobile networks (AR-03).
- **Reflect:** Pending; keep few gameplay physics objects and make the rest cosmetic.

![A broken instrument: physics gone wrong](assets/ar-10-broken-instrument.jpg)

### AR-11 · House generation · House regenerates every run by real theatre types
> branch: crew-night · scale: minor · parents: AR-10 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Make every run different while keeping it grounded in real stages.
- **Act:** Concept board: the house regenerates each run following the typologies of real performance spaces (courtyard, threshold, temple, circle, longhouse, round, horseshoe).
- **Observe:** Not tested yet.
- **Reflect:** Pending; Pillar 5 also wants players to gain from knowing an aria, so test how much of the house may change between runs.

![Floor plans of the theatre typologies](assets/ar-11-typologies.svg)

### AR-12 · Run keepsake · Keep a 10–15 s clip and place it in the Main Hall
> branch: crew-night · scale: minor · parents: AR-11 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Give players something that lasts beyond one run, so a community can grow across runs.
- **Act:** Concept board: at the end of a run players scrub back, pick the best 10–15 seconds and place the clip in the world, so the Main Hall grows outward.
- **Observe:** Desk note: clips record other players too, so they need consent and moderation (AR-03).
- **Reflect:** Pending; this also lives on the Lobby side of the platform (AR-02).

![Scrubbing back to pick the clip](assets/ar-12-clip-scrub.jpg)

### AR-13 · Radio item · Walkie-talkie is a droppable object with static
> branch: crew-night · scale: minor · parents: AR-12 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Turn communication itself into part of the chaos.
- **Act:** Mini-game ideas: the walkie-talkie is a physical item players can drop or hand over, and some disasters cause static or cut the channel for a while.
- **Observe:** Not tested yet.
- **Reflect:** Pending; radio trouble must never lock out players who use the non-verbal fallback (AR-09).

### AR-14 · Noise cover · Loud work only safe from 4:00 to 10:00
> branch: noise-cover · scale: major · parents: AR-08 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pillar 1 (order the chaos): add pressure from the room itself, so the team works around the audience instead of planning.
- **Act:** Timing sketch: audience chatter covers the crew's noise only from doors open (4:00) to curtain up (10:00); before that the room is quiet, and during the aria every step is heard.
- **Observe:** Not tested yet.
- **Reflect:** Pending; watch that saving loud jobs for the window doesn't turn into the planning that Pillar 1 warns against.

### AR-15 · Core verbs · Grab, place, use, push, throw and jump
> branch: core-verbs · scale: major · parents: AR-06 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pillar 2 (simple, embodied interactions): build every job from one small set of verbs that works on every device.
- **Act:** Mini-game ideas: all ten ideas come down to grab or carry, place, use a tool, push, throw and jump or climb, each mapped to a tap, a click or a controller.
- **Observe:** Desk note: every idea fits the six verbs, and the limitations doc requires each verb to work on phone, desktop, AR and VR.
- **Reflect:** Pending; prototype the verbs on a phone first, since a verb that fails there leaves the game.

### AR-16 · Opposition · The performance itself is the enemy
> branch: performance-enemy · scale: major · parents: AR-07 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pillar 1 (order the chaos) and Pillar 4 (teamwork is key): decide what works against the crew without setting players against each other.
- **Act:** Mini-game ideas: the enemy is the clock, fragile things and the audience, building aria by aria; a secret saboteur stays only an optional advanced mode with capped power.
- **Observe:** Desk note: a saboteur breaks Pillar 4 (no one player should undermine the team), while the other enemies fit Pillar 1.
- **Reflect:** Pending.

### AR-17 · Stage access · Nobody on stage during the show
> branch: performance-enemy · scale: minor · parents: AR-16 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Keep the crew out of sight once the curtain is up, so props have to reach the stage by indirect routes.
- **Act:** Mini-game ideas: a crew member seen on stage is booed and pelted with tomatoes and the team loses score; props reach the stage by throwing, flying panels or trolleys.
- **Observe:** Not tested yet.
- **Reflect:** Pending; this teaches a basic crew rule (Pillar 3) and pairs with noise cover (AR-14).

### AR-18 · Pit instruments · Musicians stop playing without the right instrument, players deliver from a rack
> branch: pit-orchestra · scale: major · parents: AR-06 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pillar 1 (order the chaos): turn the pit job into a live loop where the opera never waits and the crew keeps the orchestra whole, growing out of the idea `Ideas/The pit - broken instruments, missing instruments, wandering musicians.md`.
- **Act:** Core design note `Ideas/The pit - core design.md`: an opera piece plays throughout, the musicians are NPCs who each need one specific instrument, and players give or throw the right one from a rack when it is needed; with a wrong instrument or none, a musician stops playing.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether a silent section is enough for players to spot which musician lacks an instrument.

### AR-19 · Pit sheet music · Players turn each musician's pages on time
> branch: pit-orchestra · scale: minor · parents: AR-18 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Add a second, timed need per musician so the pit asks for attention all through the piece, not only when an instrument is missing.
- **Act:** Each musician has a music stand with their sheet music; players turn the page at the right moment, and a page turned too early, too late or not at all makes that musician play out of tune.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether players can hear the difference between out of tune (wrong page) and silent (wrong instrument).

### AR-20 · Pit collisions · Bumping musicians drops instruments, bumping stands drops sheets
> branch: pit-orchestra · scale: minor · parents: AR-19 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Make the crowded pit itself a hazard, so careless movement creates new problems and the team has to plan routes and split the work (AR-10).
- **Act:** Bumping into a musician makes them drop their instrument and stop playing; bumping into a music stand makes the sheets fall and the musician play out of tune until the right page is back.
- **Observe:** Desk note: dropped instruments and fallen sheets are gameplay physics, which AR-10 says to keep few of for network sync.
- **Reflect:** Pending; test whether collisions feel fair or whether players need a clear way to see the pit's no-bump zones.

### AR-21 · Pit cues · Musicians signal when they need a page turn or an instrument
> branch: pit-orchestra · scale: minor · parents: AR-20 · date: 2026-11-30 · evidence: desk analysis · status: open

- **Plan:** Pillar 2 asks for readable signals on every device, so the players know ahead of time what each musician will need.
- **Act:** Musicians notify the players before they need something, with one signal for a page turn and another for an instrument.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test how early the cue should come, since that lead time is the main difficulty setting of the pit.
