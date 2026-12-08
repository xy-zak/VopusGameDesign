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

Every change to the game design, as steps that each change one variable, told as **Plan**, **Act**, **Observe** and **Reflect**. Every step stays, whether it was kept, replaced or rejected.

- How to write a step, and where every other note goes: [Guide](Guide.md) (also the page's Guide tab).
- The tree and the current design, rebuilt from these steps by `build.py`: [Overview](Overview.md).
- The page: `game-design-changelog.html`. To edit on it, double-click the `Edit Changelog` launcher for your system in the repo folder.

## Steps

<!-- To add a step, copy this block below the last step and fill it in (the Guide has every rule), then run `python3 build.py`.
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
- **Act:** Wrote `Foundational/Game Design Pillars.md`: 1 Order the chaos, 2 Simple embodied interactions, 3 Teach what opera crew does not how, 4 Teamwork is key, 5 Replayability and progress through learning and creativity.
- **Observe:** The co-op research breakdown (`Notes/`, 23 Nov 2026) finds the same levers in Overcooked! 2, Moving Out, Unrailed!, PlateUp! and Lovers: visible overload (P1), jobs readable in seconds (P2) and work spread so no one player directs everyone (P4).
- **Reflect:** The pillars match what works in the genre; P3 (the breadth of opera roles) and the single-player wish in P4 have no genre precedent and need their own testing.

![The chaos loop from the co-op research breakdown](images/chaos-loop.svg)

### AR-02 · Platform architecture · Game sits between the Lobby and Live
> branch: main · scale: minor · parents: AR-01 · date: 2026-11-30 · evidence: desk analysis · status: kept

- **Plan:** Place the game in the wider VOPUS Platform so its design knows where players come from and where they go after a run.
- **Act:** Wrote `Foundational/Game High-Level Architecture.md`: the Lobby (digital opera museum, rooms, real-opera info), the Game (group runs entered from a Lobby room) and Live (live digitised opera, not yet defined), with SSH research across all three.
- **Observe:** Rooms are the link from the Lobby to the Game; the EU materials (CORDIS, vopus.eu) call the shared world Operaland and plan three pilots, growing from one opera house to a networked premiere.
- **Reflect:** The game must fit the platform's rooms and accounts and build in research logging from the start; the overlap between the Game and Live is still undefined.

### AR-03 · Target devices · Desktop, phone, phone AR and VR from one Unity build
> branch: main · scale: minor · parents: AR-02 · date: 2026-11-30 · evidence: desk analysis · status: kept

- **Plan:** Fix the device targets early, since they limit processing, input, movement and UI for every later idea.
- **Act:** Wrote `Foundational/Game Design Limitations.md`: desktop browser, phone browser, phone browser AR and VR headsets, 3D in Unity, UI that works at every size, plus limits on networking, voice, accessibility, research data and rights.
- **Observe:** Desk research (Nov 2026): Unity has WebGPU web builds but no official WebXR export, and iOS Safari has no WebXR, so browser AR on phones is Android-only for now.
- **Reflect:** Design for a mid-range phone with one verb set mapped to every device; open questions remain on browser or native VR and on the scale of the world in AR.

### AR-04 · Core premise · Players run an opera night after the crew calls in sick
> branch: crew-night · scale: major · parents: AR-03 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Thibaud

- **Plan:** Pillar 3 (teach what opera crew does) and Pillar 4 (teamwork is key): give the game a premise that puts players in many crew roles at once and makes them need each other.
- **Act:** Thibaud's concept board (`Notes/VOPUS game concepts by Thibaud.md`): the whole crew called in sick, the guests are already arriving, and the players have to run the entire night between them.
- **Observe:** Not tested yet.
- **Reflect:** Pending.

![Game start: the guests arrive](images/premise.jpg)

### AR-05 · Team size · Five players per room
> branch: crew-night · scale: minor · parents: AR-04 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Zak

- **Plan:** Set how many players share a run, since team size decides how many jobs each player holds and how much they have to talk.
- **Act:** The concept board teams up five players in the Main Hall, who then step through the portal together into a run.
- **Observe:** Desk note: the co-op research breakdown targets four-player sessions, and the pillars also ask for single player, so five is untested against both.
- **Reflect:** Pending; test whether five fits the five crew jobs, or whether runs need to scale from one to five players.

![Meeting other players in the Main Hall](images/main-hall.jpg)

### AR-06 · Crew jobs · Seat, pit, light, sets and actor
> branch: crew-night · scale: minor · parents: AR-05 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Lea

- **Plan:** Pick a small set of crew jobs that shows the breadth of a performance without going deep into any one of them.
- **Act:** Concept board jobs: seat the guests, set the orchestra in the pit, rig and aim the lighting and bring in the scenography, plus an actor role in the roles diagram.
- **Observe:** Not tested yet.
- **Reflect:** Pending; `Notes/VOPUS mini-game ideas.md` holds first designs for these jobs, plus wardrobe and cable patching.

![Five roles around the crew of five](images/five-roles.svg)

### AR-07 · Run timing · About 10 minutes, the arias are the timer
> branch: crew-night · scale: minor · parents: AR-06 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Zak

- **Plan:** Pace the run so the pressure builds by itself instead of through extra rules.
- **Act:** Concept board: a run lasts about 10 minutes, the length of the arias, and each aria sets off a new disaster, building up to the finale.
- **Observe:** Not tested yet.
- **Reflect:** Pending.

![Chaos rising across the arias](images/arias.svg)

### AR-08 · Run timing · 20 minutes, 10 of organisation then a 10-minute aria
> branch: crew-night · scale: minor · parents: AR-07 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Zak

- **Plan:** Try a run that also shows the work before the curtain goes up, while the house fills.
- **Act:** Thibaud's timing sketch (`Notes/VOPUS game timing by Thibaud.md`): Organisation from 0 to 10 min with the doors opening at 4:00, then the Aria from 10 to 20 min with the house seated and dark.
- **Observe:** Desk note: this contradicts the 10-minute run in AR-07, and 20 minutes is long for phone battery and VR comfort (AR-03).
- **Reflect:** Pending; test both lengths and keep one.

### AR-09 · Crew communication · Proximity voice plus a crew walkie-talkie channel
> branch: crew-night · scale: minor · parents: AR-08 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Lea

- **Plan:** Let the team coordinate with simple, limited means, which is also what the communication research needs to observe.
- **Act:** The concept board compares directed taps (who, where, do) with just talking, and leans towards proximity voice up close plus a walkie-talkie channel for the crew.
- **Observe:** Desk note: the limitations doc requires the game to stay playable without voice, and the co-op research names strangers without a microphone as the genre's least solved problem.
- **Reflect:** Pending; voice needs a non-verbal fallback such as pings or quick commands.

![Two crew members on the walkie-talkie](images/walkie-talkie.svg)

### AR-10 · Physics toolbox · Momentum, weight and collision, creative and destructive
> branch: crew-night · scale: minor · parents: AR-09 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Anton

- **Plan:** Let players solve a room in more than one way without adding more controls.
- **Act:** Concept board: players can't stretch their body to cheat, but can use momentum, weight and collision, and the same physics can send a priceless instrument crashing to the floor.
- **Observe:** Desk note: physics that matters for gameplay is the hardest thing to keep in sync between five players on mobile networks (AR-03).
- **Reflect:** Pending; keep few gameplay physics objects and make the rest cosmetic.

![A broken instrument: physics gone wrong](images/broken-instrument.jpg)

### AR-11 · House generation · House regenerates every run by real theatre types
> branch: crew-night · scale: minor · parents: AR-10 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Thibaud

- **Plan:** Make every run different while keeping it grounded in real stages.
- **Act:** Concept board: the house regenerates each run following the typologies of real performance spaces (courtyard, threshold, temple, circle, longhouse, round, horseshoe).
- **Observe:** Not tested yet.
- **Reflect:** Pending; Pillar 5 also wants players to gain from knowing an aria, so test how much of the house may change between runs.

![Floor plans of the theatre typologies](images/typologies.svg)

### AR-12 · Run keepsake · Keep a 10–15 s clip and place it in the Main Hall
> branch: crew-night · scale: minor · parents: AR-11 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Lea

- **Plan:** Give players something that lasts beyond one run, so a community can grow across runs.
- **Act:** Concept board: at the end of a run players scrub back, pick the best 10–15 seconds and place the clip in the world, so the Main Hall grows outward.
- **Observe:** Desk note: clips record other players too, so they need consent and moderation (AR-03).
- **Reflect:** Pending; this also lives on the Lobby side of the platform (AR-02).

![Scrubbing back to pick the clip](images/clip-scrub.jpg)

### AR-13 · Radio item · Walkie-talkie is a droppable object with static
> branch: crew-night · scale: minor · parents: AR-12 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Thibaud

- **Plan:** Turn communication itself into part of the chaos.
- **Act:** Mini-game ideas: the walkie-talkie is a physical item players can drop or hand over, and some disasters cause static or cut the channel for a while.
- **Observe:** Not tested yet.
- **Reflect:** Pending; radio trouble must never lock out players who use the non-verbal fallback (AR-09).

### AR-14 · Noise cover · Loud work only safe from 4:00 to 10:00
> branch: noise-cover · scale: major · parents: AR-08 · date: 2026-11-30 · evidence: desk analysis · status: discarded · owner: Thibaud

- **Plan:** Pillar 1 (order the chaos): add pressure from the room itself, so the team works around the audience instead of planning.
- **Act:** Timing sketch: audience chatter covers the crew's noise only from doors open (4:00) to curtain up (10:00); before that the room is quiet, and during the aria every step is heard.
- **Observe:** Not tested yet.
- **Reflect:** Pending; watch that saving loud jobs for the window doesn't turn into the planning that Pillar 1 warns against.

### AR-15 · Core verbs · Grab, place, use, push, throw and jump
> branch: core-verbs · scale: major · parents: AR-06 · date: 2026-11-30 · evidence: desk analysis · status: kept · owner: Anton

- **Plan:** Pillar 2 (simple, embodied interactions): build every job from one small set of verbs that works on every device.
- **Act:** Mini-game ideas: all ten ideas come down to grab or carry, place, use a tool, push, throw and jump or climb, each mapped to a tap, a click or a controller.
- **Observe:** Desk note: every idea fits the six verbs, and the limitations doc requires each verb to work on phone, desktop, AR and VR.
- **Reflect:** Pending; prototype the verbs on a phone first, since a verb that fails there leaves the game.

### AR-16 · Opposition · The performance itself is the enemy
> branch: performance-enemy · scale: major · parents: AR-07 · date: 2026-11-30 · evidence: desk analysis · status: discarded · owner: Thibaud

- **Plan:** Pillar 1 (order the chaos) and Pillar 4 (teamwork is key): decide what works against the crew without setting players against each other.
- **Act:** Mini-game ideas: the enemy is the clock, fragile things and the audience, building aria by aria; a secret saboteur stays only an optional advanced mode with capped power.
- **Observe:** Desk note: a saboteur breaks Pillar 4 (no one player should undermine the team), while the other enemies fit Pillar 1.
- **Reflect:** Pending.

### AR-17 · Stage access · Nobody on stage during the show
> branch: performance-enemy · scale: minor · parents: AR-16 · date: 2026-11-30 · evidence: desk analysis · status: discarded

- **Plan:** Keep the crew out of sight once the curtain is up, so props have to reach the stage by indirect routes.
- **Act:** Mini-game ideas: a crew member seen on stage is booed and pelted with tomatoes and the team loses score; props reach the stage by throwing, flying panels or trolleys.
- **Observe:** Not tested yet.
- **Reflect:** Pending; this teaches a basic crew rule (Pillar 3) and pairs with noise cover (AR-14).

### AR-18 · Pit instruments · Musicians stop playing without an instrument of the type they ask for
> branch: pit-orchestra · scale: major · parents: AR-06 · date: 2026-11-30 · evidence: playtest · status: kept · owner: Zak

- **Plan:** Pillar 1 (order the chaos): turn the pit job into a live loop where the opera never waits and the crew keeps the orchestra whole, growing out of the idea `Notes/The pit - broken instruments, missing instruments, wandering musicians.md`.
- **Act:** Prototype of `Notes/The pit - core design.md`: an opera piece plays throughout, each musician NPC asks for a type of instrument and takes any instrument of that type (no musician is locked to one instrument asset), and players find one and hand or throw it to them; without one, a musician stops playing.
- **Observe:** Playtest: handing instruments to the musicians in the pit played very well.
- **Reflect:** Kept; matching by instrument type, not by asset, lets any musician ask for any instrument, which keeps the requests varied from run to run.

### AR-19 · Pit sheet music · Musicians ask for a page turn about every two minutes
> branch: pit-orchestra · scale: minor · parents: AR-18 · date: 2026-11-30 · evidence: playtest · status: kept · owner: Balsa

- **Plan:** Add a second, timed need per musician so the pit asks for attention all through the piece, not only when an instrument is missing.
- **Act:** Each musician has a music stand with their sheet music; at random, about once every two minutes, a musician asks for their page to be turned, and a player has to go to that stand and turn it.
- **Observe:** Playtest: page turning worked well and plays nicely with stands being knocked over (AR-20).
- **Reflect:** Kept; what a late page does to the music is tested separately (AR-27).

### AR-20 · Pit collisions · Stands can be knocked over and must be stood back up
> branch: pit-orchestra · scale: minor · parents: AR-19 · date: 2026-11-30 · evidence: playtest · status: kept · owner: Balsa

- **Plan:** Make the crowded pit itself a hazard, so careless movement creates new problems and the team has to plan routes and split the work (AR-10).
- **Act:** Once the stands are placed and the musicians want their instruments, players handing or throwing instruments can knock a music stand over, and someone has to stand it back up.
- **Observe:** Playtest: knocking stands over turned delivery into a dexterity game and worked well, especially alongside page turning (AR-19).
- **Reflect:** Kept; the desk worry from AR-10 still stands, so keep the number of knockable physics objects low for network sync.

### AR-21 · Pit cues · A thought bubble shows the instrument each musician wants
> branch: pit-orchestra · scale: minor · parents: AR-20 · date: 2026-11-30 · evidence: playtest · status: kept

- **Plan:** Pillar 2 asks for readable signals on every device, so the players know ahead of time what each musician will need.
- **Act:** Every musician has a thought bubble showing the type of instrument they want.
- **Observe:** Playtest: players could see what each musician needed, and the loop played very well.
- **Reflect:** Kept; the bubble shows the instrument type, which matches type-based requests (AR-18).

### AR-24 · Pit setup · Before the opera, players fetch music stands from the back rooms
> branch: pit-orchestra · scale: minor · parents: AR-21 · date: 2026-12-08 · evidence: playtest · status: kept

- **Plan:** Give the pit job a setup phase in the organisation time (AR-08), so the pit has work before the music starts and the musicians have somewhere to play.
- **Act:** Before the opera starts, players travel to the back rooms, pick up the music stands and place them in the pit; then the musicians come in and ask for their instruments, which starts the main instrument loop (AR-18).
- **Observe:** Playtest: the fetch worked, but players did not know at first that they had to go and find the stands.
- **Reflect:** Kept; the setup needs a hint that shows players what to fetch and where it goes (AR-25).

### AR-25 · Pit setup hint · Ghost stands in the pit show where the music stands go
> branch: pit-orchestra · scale: minor · parents: AR-24 · date: 2026-12-08 · evidence: playtest · status: kept · owner: Balsa

- **Plan:** Onboard the setup phase without text, after the playtest of AR-24 showed players did not know to fetch the stands.
- **Act:** At the start, ghost outlines of the music stands sit in the pit where the real stands belong, telling players to go and find those objects and put them there.
- **Observe:** Playtest: the ghost stands worked well as an indicator of what to fetch.
- **Reflect:** Kept; ghost outlines are a cheap way to teach other placement tasks too.

### AR-26 · Pit playing indicator · Music notes float above a musician while they play
> branch: pit-orchestra · scale: minor · parents: AR-25 · date: 2026-12-08 · evidence: playtest · status: kept

- **Plan:** Pillar 2 (simple, embodied interactions): show who is playing without relying on sound, which also helps accessibility.
- **Act:** Music notes appear above each musician while they play, and stop when their instrument is taken away.
- **Observe:** Playtest: the notes worked well and showed at a glance when a musician stopped playing.
- **Reflect:** Kept; the notes give a visual channel that later cues can build on (AR-27).

### AR-27 · Pit out-of-tune cue · A late page or fallen stand makes the music and its notes go wrong
> branch: pit-orchestra · scale: minor · parents: AR-26 · date: 2026-12-08 · evidence: desk analysis · status: open

- **Plan:** Show players that something is going wrong at a stand, since they may not hear that the music is out of tune.
- **Act:** When a page turn is late (AR-19) or a stand is knocked over (AR-20), that musician plays out of tune and the notes above their head (AR-26) go erratic and lose their colour.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether players notice the erratic, off-colour notes and fix the page or the stand without hearing the out-of-tune music.

### Merge · crew-night
> date: 2026-11-30

### AR-22 · House generation · Theatres generated at random, with random tasks and goal locations
> branch: generative-theatres · scale: major · parents: AR-11 · date: 2026-11-30 · evidence: prototype · status: open · owner: Damian

- **Plan:** Pillar 1 (order the chaos): Experiment using Thibaud & Damian's random generators, and how they could impact gameplay.
- **Act:** Thibaud's HTML theatre design generator.
- **Observe:** With enough rules, this can create consistent spaces that follow architectural norms while making experimental opera/performance spaces.
- **Reflect:** Pending; test whether the generated theatres still play as well inside Damian's Unity build, since tests made with the HTML generator need checking there.

### AR-23 · Run keepsake · Keepsakes as a virtual item or a replay animation
> branch: keepsakes · scale: major · parents: AR-12 · date: 2026-11-30 · evidence: feedback · status: open · owner: Lea

- **Plan:** Pillar 5 (replayability and progress through learning and creativity): Experimenting with different forms of player 'keepsakes'. These could include static virtual items (meshes, 3D models) or animations of the game replay.
- **Act:** Nothing to act on yet, just ideas.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test which keepsake players value more after a session: a static virtual item (a mesh or 3D model) or an animation of the game replay.

### AR-28 · Light aiming · Misaimed lights must be swung back onto a glowing mark on the stage
> branch: light-hanging · scale: major · parents: AR-06 · date: 2026-12-08 · evidence: prototype · status: superseded by AR-38 · owner: Zak

- **Plan:** Pillar 3 (we teach what opera crew does, not how): turn the light job (AR-06) into focusing, where every light must land on its own spot on the stage, and players read a wrong aim from the 3D world rather than from a menu.
- **Act:** Design only, see `Notes/Light fixing - core design.md`: lights stand on the floor or hang from the truss around the stage, each has a spike mark on the stage that glows when its beam lands on it, and a light knocked off its aim throws its beam onto the set, the wings or the audience while its mark sits dark; a player at the light aims it by steering the beam's spot onto the mark and holding it there for about a second, like target practice.
- **Observe:** After testing, ladder-balance merged into this branch, making the light and ladder games one game (AR-37).
- **Reflect:** Superseded; aiming is now done on the ladder's balance gauge (AR-38), not by steering a beam onto a spike mark.

### AR-29 · Light breakage · Broken lights spark and need a spare lamp swapped in
> branch: light-hanging · scale: minor · parents: AR-28 · date: 2026-12-08 · evidence: feedback · status: discarded

- **Plan:** Give the light job a second, separate need, so a light can be on its mark but still dead, and show the breakage in the world with sparks.
- **Act:** Design only: at random a light breaks, flickers and throws sparks with a crackle, and a player fixes it by fetching a spare lamp from the back rooms and swapping it in with one use action, the same fetch-and-deliver loop as the pit's instruments (AR-18); hold-to-repair on the spot and a shared tool (the drill in `Notes/Lights on the floor.md`) are the fallbacks if the fetch plays too slow.
- **Observe:** Not tested; the merged game (AR-37) hangs lights rather than repairing them.
- **Reflect:** Discarded for now; sparks and repair can come back later as a layer on the hanging game.

### AR-30 · Ladder balance · A ladder wobbles under the climber and a second player can steady it
> branch: ladder-balance · scale: major · parents: AR-06 · date: 2026-12-08 · evidence: prototype · status: superseded by AR-38 · owner: Zak

- **Plan:** Pillar 4 (teamwork is key): make getting up to the truss a light balancing game that one player can manage alone but that goes far easier when a teammate holds the ladder, so calling a partner over (AR-09) always pays off.
- **Act:** Design only, see `Notes/Ladder balance - core design.md`: up the ladder, it wobbles and a tilt gauge drifts out of an upright zone, so the climber keeps nudging it back while doing the job up top (often aiming a light, AR-28); a second player at the foot can hold the ladder and take over the balancing completely, freeing the climber, and if the tilt stays out of the zone for about three seconds the ladder tips over and the climber drops to the floor.
- **Observe:** After testing, this branch merged into light-hanging, making the light and ladder games one game (AR-37).
- **Reflect:** Superseded; the wobble now moves the hanging aim on a gauge (AR-38), and a second player holding the ladder is not in the new design yet.

### AR-31 · Ladder carry · A ladder is easy to carry with two players and swings wildly with one
> branch: ladder-balance · scale: minor · parents: AR-30 · date: 2026-12-08 · evidence: feedback · status: kept

- **Plan:** Make the trip to the truss a second reason to team up (AR-30) and a source of physical chaos (AR-10).
- **Act:** Design only: a ladder is long and heavy, so one player alone walks slowly and its far end swings wide when they turn, knocking over stands, props and other players, while two players, one at each end, carry it steadily at walking speed; it goes upright on a ghost footprint below the spot it is needed (AR-25).
- **Observe:** Not tested on its own; the carry goes into the merged game unchanged.
- **Reflect:** Kept with the merge into light-hanging; the carry is tested as part of the merged game (AR-37).

### AR-32 · Cable trip · A plugged-in cable becomes a trip wire that unplugs its device
> branch: cable-run · scale: major · parents: AR-06 · date: 2026-12-08 · evidence: prototype · status: kept · owner: Balsa

- **Plan:** Pillar 1 (order the chaos): let one player's fix become a new problem for everyone else, by turning a powered device's cable into a trip wire across the house, growing out of the cable hazard in `Notes/Patch the rig.md`.
- **Act:** Design only, see `Notes/Cable run - core design.md`: a player carries a device's plug (a floor light, a speaker, a fog machine) to the nearest wall socket and the cable stays on the floor in straight segments; anyone who runs into it stumbles and yanks the plug out, so the device goes off, unless they jump over it (AR-15).
- **Observe:** Prototype: running over a line unplugs it as planned, but the team sees it may get annoying once there are many lines.
- **Reflect:** Kept; the cables now use rope physics (AR-39), and the number of lines in the way is to be handled by where the sockets are (AR-40).

### AR-33 · Cable tidy · Players can tidy a cable along the walls, out of the walkways
> branch: cable-run · scale: minor · parents: AR-32 · date: 2026-12-08 · evidence: feedback · status: discarded · owner: Zak

- **Plan:** Give players a way to clear the mess they make (AR-32), so a cable is a hazard only until someone takes the time to deal with it, and the number of loose cables stays in the team's hands.
- **Act:** Design only: a player grabs a loose cable and holds use for a few seconds to tidy it, which re-routes it along the walls and edges of the room, out of the main walkways, where it can no longer be tripped over.
- **Observe:** Not tested; the team chose to handle cable clutter through socket placement instead (AR-40).
- **Reflect:** Discarded before testing; tidying can come back if socket placement alone doesn't keep the walkways clear.

### AR-34 · Information channels · Every game cue comes two ways, in words and as an icon or sound placed in the world
> branch: two-channel-info · scale: major · parents: AR-13 · date: 2026-12-08 · evidence: desk analysis · status: open · owner: Lea

- **Plan:** Pillar 2 (simple, embodied interactions): what the game asks of players must be obvious to all of them, so no cue relies on voice or on reading alone.
- **Act:** Design only, from Léa's research (`Notes/Information in two channels.md`): "at least two forms of communication", not only subtitles "but also icons", with the information placed in the world where the thing is rather than in a panel.
- **Observe:** Desk note: the pit already works this way (thought bubbles in AR-21, floating notes in AR-26), and AR-09 still needs a non-verbal fallback for voice; not tested yet.
- **Reflect:** Pending; test whether a crew can follow every cue of a run with the sound off, and again with the text hidden.

### AR-35 · Onboarding · Teaches the crew's values, in text, pictures and sound
> branch: two-channel-info · scale: minor · parents: AR-34 · date: 2026-12-08 · evidence: desk analysis · status: open

- **Plan:** Give new players an introduction that sets how the crew behaves towards each other, using the same two-channel rule as every other cue.
- **Act:** Design only, from Léa's research (`Notes/Onboarding and the crew's values.md`): "The onboarding process should also have all the VALUES we want players to uphold", and it "should be textual as much as visual, and if it could be auditive, why not?"
- **Observe:** Not tested yet.
- **Reflect:** Pending; decide which values it states, then test whether players who went through it can name them and start a first run without outside help.

### AR-36 · House zones · Every generated house keeps a front and a back of house
> branch: generative-theatres · scale: minor · parents: AR-22 · date: 2026-12-08 · evidence: desk analysis · status: open · owner: Thibaud

- **Plan:** Keep generated theatres readable as opera houses while their layout changes, so players always know which side is the public's and which is the crew's.
- **Act:** A rule for the generator, from Léa's research (`Notes/Opera houses - front and back of house.md`): "keep a sense of space and refer to the existing architecture of the opera house (front and back of house)" while "changing up the traditional architecture".
- **Observe:** Desk note: the historic houses in Léa's atlas all split public rooms from the stage house, while open-air and site-specific opera blur that line (`Notes/Open-air and site-specific opera.md`); not tested yet.
- **Reflect:** Pending; test in the generator whether players find their way between front and back of house in a layout they have not seen before.

### Merge · ladder-balance · The light and ladder games become one game
> date: 2026-12-08 · into: light-hanging

### AR-37 · Light hanging · One game: place a ladder, carry a light up and hang it on the truss
> branch: light-hanging · scale: minor · parents: AR-29 · date: 2026-12-08 · evidence: prototype · status: open

- **Plan:** With ladder-balance merged in, make the light game (AR-28, AR-29) and the ladder game (AR-30, AR-31) one job, rigging a light on the truss (Pillar 3: what opera crew does), so the ladder always has a purpose and hanging a light always needs the ladder.
- **Act:** Prototype in progress, see `Notes/Ladder and light hanging - core design.md`: players grab a ladder and place it below the truss, then grab a light, climb with it and hang it; the job no longer includes repairing broken lights (AR-29) or steering a beam onto a spike mark (AR-28).
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether players read fetch the ladder, place it, fetch the light, climb and hang as one job and finish it without being told the order, and whether a solo ladder carry (AR-31) is clumsy enough that players ask for help yet still possible.

### AR-38 · Ladder balance · The hanging aim wobbles with the ladder and must be held in a gauge's green sliver
> branch: light-hanging · scale: minor · parents: AR-37 · date: 2026-12-08 · evidence: prototype · status: open

- **Plan:** Make the ladder's wobble part of hanging the light, so balancing and aiming are one action instead of two inputs to juggle (replacing AR-30's separate tilt gauge and AR-28's beam aiming).
- **Act:** Prototype in progress: up the ladder, a gauge shows a narrow green sliver where the light hangs right, the aiming marker moves with the ladder's wobble, and the player has to find the balance that keeps it in the sliver to hang the light; a fail sends the light, the ladder and the player to the ground.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test how much wobble keeps hanging a light tense but fair, and whether the fall reads as funny rather than punishing.

### AR-39 · Cable physics · Power cables are rope-physics lines pulled from rolls on the ground
> branch: cable-run · scale: minor · parents: AR-33 · date: 2026-12-08 · evidence: prototype · status: open · owner: Balsa

- **Plan:** Make a power cable feel like a real line on the floor that players drag, drape and trip over, replacing AR-32's straight segments.
- **Act:** Prototype in progress: once a player places a powered device (such as a light, AR-37), power cable rolls lie on the ground beside it, and a player grabs a cable's end and drags it, with rope physics, to a nearby power outlet; plugging it in completes the mission, and anyone who runs over the line still unplugs it (AR-32).
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether the rope stays readable and stable, and syncs well enough between five players (AR-10), to be worth its cost over straight segments.

### AR-40 · Socket layout · Sockets near the stage fill up, so later cables have to run further
> branch: cable-run · scale: minor · parents: AR-39 · date: 2026-12-08 · evidence: desk analysis · status: open · owner: Zak

- **Plan:** Keep few trippable lines in the way early in the run (AR-32) and give the cable job a skill curve that grows as the game goes on.
- **Act:** Design only: a few power outlets sit close to the stage, and as their sockets fill up with cables, players have to take later cables to outlets further away, so the runs get longer and harder to keep out of everyone's path.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether the growing distance feels like a fair skill curve, and whether the longer late-game runs bring the trip annoyance back.

### AR-41 · Ladder count · One ladder for the whole crew, moved around the stage to each mission
> branch: light-hanging · scale: minor · parents: AR-38 · date: 2026-12-08 · evidence: desk analysis · status: open

- **Plan:** Make the ladder a shared resource the team has to plan around, so where it stands and who has it becomes part of the game rather than every player fetching their own.
- **Act:** Design only, see `Notes/Ladder and light hanging - core design.md`: there is a single ladder in the house, so players share it, carry it from one hanging spot to the next (AR-31) and agree on the order of their light missions to keep it moving around the stage efficiently.
- **Observe:** Not tested yet.
- **Reflect:** Pending; test whether one ladder makes players plan and talk about its route (AR-09) without it becoming a queue where most of the crew stands waiting.

### Merge · core-verbs · The six core verbs join the main design
> date: 2026-12-09 · into: main
