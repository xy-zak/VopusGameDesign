---
title: "The pit: core design"
type: note
steps: [AR-18, AR-19, AR-20, AR-21]
pillars: [chaos, embodied, what-not-how, teamwork]
status: open
source: "[[The pit - broken instruments, missing instruments, wandering musicians]]"
---

# The pit: core design

Narrows [[The pit - broken instruments, missing instruments, wandering musicians]] down to the core loop.

## Setup

- An orchestral opera piece is **playing the whole time**. It does not wait for the players (AR-16: the performance is the enemy).
- The **musicians are NPCs**. Each one has a seat, a **music stand** with their sheet music, and needs one specific **instrument**.
- The players have a **rack of instruments** next to the pit.

## What each musician needs

Every musician needs two things to play well:

| Need | When it goes wrong | What you hear |
| --- | --- | --- |
| The **correct instrument** | Wrong instrument, or none at all | The musician **stops playing** |
| The **correct page** of sheet music, turned **at the right time** | Page turned too early, too late, or not at all | The musician **plays out of tune** |

## What the players do

- **Give or throw** the correct instrument from the rack to the musician who needs it, when they need it (AR-15: grab, throw).
- **Turn the pages** on the music stands at the right moment.

## Signals

- Musicians **notify the players** when they need something: a page turn or an instrument. Two different signals, so players can tell them apart at a glance (Pillar 2).
- The music itself is the second signal: a silent section means a missing instrument, a sour section means a wrong page.

## Collisions (AR-10: physics toolbox)

- **Bumping into a musician** makes them **drop their instrument**. They stop playing until someone hands it back.
- **Bumping into a music stand** makes the **sheets fall**. The musician plays out of tune until the right page is back.

So the pit is a crowded space where moving carelessly creates new problems. Players have to plan their routes and split the work (Pillars 1 and 4).

## Not in this core (yet)

From the original idea: broken instruments that need tape or glue, and musicians who wander around. Both can be layered on later as difficulty.

## Open questions

- How early does a musician signal before they need something? This is the main difficulty dial.
- Does a missed throw land on the floor, hit another musician, or break the instrument?
- After a drop, does the musician pick the instrument back up after a while, or does a player always have to?
- How many musicians per player keeps it hectic but readable?
- How is a page turn done on each device (phone, desktop, VR) with one simple action?
