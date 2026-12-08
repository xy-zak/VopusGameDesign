---
steps: [AR-28, AR-29]
---

**Ladder-balance merged into light-hanging as one game: see [[Ladder and light hanging - core design]] (AR-37).** Kept here as the design it grew from.

Narrows [[Lights on the floor]] down to a core loop, like [[The pit - core design]] did for the pit. Getting up to a hanging light is its own mini-game, [[Ladder balance - core design]].

## Setup

- The stage is lit by a handful of **lights**, each a 3D mesh players can walk up to:
  - **Floor lights** stand on the stage edge or in the wings. Anyone can reach them.
  - **Truss lights** hang from the truss around and above the stage. A player needs a ladder to reach them (AR-30).
- Every light has a **target**: a **spike mark** taped on the stage floor, where its beam should land. Spike marks are what real crews use, so the target teaches what a crew does (Pillar 3) without teaching how to focus a lamp.
- A light has two separate needs, so they are two steps: it must be **aimed** (AR-28) and it must **work** (AR-29).

## What goes wrong

| Problem | What causes it | What the player sees in the world |
| --- | --- | --- |
| **Misaimed** (AR-28) | Random drift during the run, or something hitting the light: a thrown instrument, a swinging ladder (AR-31), a player bumping a floor light (AR-10) | The beam lands **off its mark**, on the set, in the wings or in the audience's eyes; the **mark stays dark**, and any performer standing there is in shadow |
| **Broken** (AR-29) | At random, or after a hard knock | The light **flickers and throws sparks**, with an electric crackle; when it dies, its beam goes out completely |

The two cues are deliberately different: sparks mean *go fetch a part*, a stray beam means *go aim it*.

### Ideas for the wrong-direction cue

The open question from the brief was how to show a light pointing the wrong way. Layered from cheapest to richest:
1. **Dark spike mark:** the mark glows while its light hits it and goes dark when it doesn't. One rule, readable from across the house. This is the main cue in AR-28.
2. **Stray beam:** haze in the air makes the beam visible, so a beam pointing at the wall or the stalls reads as wrong at a glance.
3. **Audience reaction:** audience members caught in a stray beam shield their eyes. Funny, and a second hint for players watching the house.
4. **Performer in the dark:** during the aria, a singer standing on a dark mark sings in shadow, which ties the lights to the performance the way silent musicians tie the pit to it.

## What the players do

### Aim a light (AR-28)

- Walk up to the light (or climb to it) and **use** it to start aiming. The view frames the stage and the light's spot.
- Steer the **beam's spot** across the stage toward the mark, then **hold it on the mark** for about a second to lock it in. The mark lights up and the light is done.
- Controls stay within the shared verbs (AR-15): drag on phone, mouse on desktop, point with the hand on VR.
- **Difficulty dials:** spot speed (a little lag or overshoot makes it a skill), mark size, lock-in time.
- **Later layer, not in this core:** during the aria a mark could **move with a performer**, which turns one light into a follow spot, closer to whack-a-mole or target practice.

### Fix a light (AR-29)

The brief left this open. The proposal is the one that reuses what already worked in the pit:
- **Fetch a spare lamp** from the back rooms, carry it to the broken light and **use** it to swap it in. It's the pit's fetch-and-deliver loop (AR-18), and it plays well with the ladder: one player holds the ladder, the other runs for the lamp.

Alternatives to compare if the fetch is too slow:
- **Hold to repair:** stand at the light and hold use for a few seconds while the sparks die down. Cheapest, but nothing to coordinate.
- **Shared tool:** the light must be opened with the one drill or screwdriver the team owns, which someone has to bring (from [[Lights on the floor]]).
- **Switch it off first:** a fuse box or console switch has to be off while someone changes the lamp, or the repairer gets a (harmless, comic) shock. A two-player version, and a real crew habit (Pillar 3), but it adds a second station.

## Pillars

- **P1:** lights drift and break during the run, so the job never stays done.
- **P2:** aim is one continuous gesture; repair is grab, carry, use.
- **P3:** spike marks and focusing are real crew work, shown simply.
- **P4:** truss lights need a partner on the ladder; fetching a spare lamp splits the work.

## Open questions

- How many lights per stage keeps the job busy but readable? Start with four to six.
- Do misaims come only from collisions (players cause their own problems) or also at random?
- Does a light have to be fixed before it can be aimed, or are the two needs fully separate?
- Is aiming done from the light itself, or could a player aim truss lights from the lighting console? Real crews do both; the console route would skip the ladder.
