---
title: VOPUS game timing by Thibaud
project: VOPUS
type: sketch
steps: [AR-08, AR-14]
author: Thibaud
source: usher-timing.html
status: sketch (not a final design)
---

# VOPUS game timing by Thibaud

> **Sketch.** This is an early exploration of how a run could be timed, not a final design.

This note takes apart Thibaud's interactive timing page, which follows on from [[VOPUS game concepts by Thibaud]]. The concept board shows *what* happens in a run; this page shows *when*, and how the room around the players changes over time.

> **One run · twenty minutes**
> ## Two halves of ten. Only *six minutes* of cover.
> The run splits at the moment the opera starts. But the noise that hides you doesn't arrive with the phase. It arrives with the audience, four minutes in, and leaves the second the aria begins.

## The timeline

The page shows one run as three lanes (house, phase, cover) on a 20-minute ruler, with four cues. Dragging the ruler moves a playhead across them.

```text
minute   0'        4'                  10'                                    20'
         |---------|-------------------|--------------------------------------|
CUES     Arrival   Open doors          Opera starts                           Opera ends
                   (cuts the house)    (cuts everything)
HOUSE    Empty     Filling             Seated
PHASE    Organisation (10 min)         Aria (10 min)
COVER    ▂▂ thin   ████████ thick      ▁ none
```

### Cues

| Time | Cue | What it changes |
| --- | --- | --- |
| **00:00** | Arrival in game | the run begins |
| **04:00** | Open doors | **cuts the house only**: the audience starts coming in, but the phase doesn't change |
| **10:00** | Opera starts | **cuts everything**: house, phase and cover all switch |
| **20:00** | Opera ends | the run ends |

### Lane 1: the house

| | Empty | Filling | Seated |
| --- | --- | --- | --- |
| **When** | 0–4 min | 4–10 min | 10–20 min |
| **What it's like** | lights up, the house is yours | audience, chatter, aisles | lights down, all eyes on stage |

### Lane 2: the phase

| | Organisation | Aria |
| --- | --- | --- |
| **When** | 0–10 min (10 minutes) | 10–20 min (10 minutes) |
| **What happens** | Doors, seats, programmes, latecomers. The doors open four minutes in: *the phase doesn't change, the room does.* | The house is seated and lit only by the stage. *You keep working, and everything you do is audible.* |

### Lane 3: cover

How much noise you can afford:

| | Room tone | Light noise | Night silence |
| --- | --- | --- | --- |
| **When** | 0–4 min | 4–10 min | 10–20 min |
| **Cover** | **thin**: you're the only sound | **thick**: *do the loud work here* | **none**: every step carries |
| **Meter** (approx. height shown on the page) | ~30% | ~88% | ~7% |

## The core idea

- The run has **two halves of 10 minutes each**: *Organisation* and then the *Aria*.
- **Noise is a resource.** Players' work makes noise, and the audience's chatter covers it. That cover doesn't line up with the phases: it starts when the doors open (minute 4) and stops dead when the opera starts (minute 10).
- So there are only **six minutes of real cover** (4:00–10:00). Loud jobs belong in that window. Anything left for the Aria half has to be done quietly, because during the Aria "everything you do is audible".
- The phase and the room are separate things: *"the phase doesn't change, the room does."* Cues can change one lane without the others.

## How it relates to the other documents

**Differences from the concept board:**
- **Run length.** The concept board says a run lasts "~10 minutes, the length of the arias". This sketch makes it **20 minutes**: 10 of organisation, then a 10-minute aria. The two need lining up.
- **Disasters.** The concept board has each aria setting off a new disaster, rising to a finale. This sketch adds a separate pressure that the board doesn't have: **noise and being heard**.

**Fit with the [[Game Design Pillars]]:**
- **P1, Order the chaos:** the six-minute loud window adds time pressure without planning.
- **P1, risk:** "save the loud jobs for the window" could turn into planning ahead, which P1 warns against, so the rule should stay simple and readable.
- **P3, teaching what the crew does:** it teaches a real truth about live performance. The crew works around the audience, and once the show starts it has to be invisible and silent.

**Fit with the [[VOPUS mini-game ideas]]:**
- **Nobody on stage (idea 9):** extends from *not being seen* to *not being heard*.
- **Walkie-talkie (idea 7):** radio chatter could count as noise during the Aria.
- **Who is the enemy?** This sketch suggests a strong answer: **silence**.

**Fit with the [[Game Design Limitations]]:**
- Noise needs to show up visually as well as in the sound (e.g. a noise meter, or audience heads turning), for deaf and hard-of-hearing players and for phone players with the sound off.
- 20 minutes is a long session on a phone (battery, heat) and in VR (comfort).

## Open questions

- 10 or 20 minutes per run? Or does the length change per aria or per difficulty?
- What happens when a player is too loud during the Aria: score penalty, audience reaction, the singers stopping?
- Does the six-minute window change between runs (doors opening earlier or later) for replayability (P5)?
- Which jobs are "loud" and which are "quiet"? This would decide which [[VOPUS mini-game ideas]] belong in which half.
