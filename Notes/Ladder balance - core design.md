---
steps: [AR-30, AR-31]
---

**Ladder-balance merged into light-hanging as one game: see [[Ladder and light hanging - core design]] (AR-37).** Kept here as the design it grew from.

How players get up to the truss around the stage, for example to aim or fix a truss light ([[Light fixing - core design]]). From the ladder routes in [[Lights on the floor]].

This mini-game almost always runs alongside another one, so **on its own it should be easy**. Its difficulty comes from doing two things at once, which is what makes a second player useful.

## The loop

1. **Fetch** a ladder from the back rooms (AR-31).
2. **Carry** it to the stage: easy with two players, clumsy with one (AR-31).
3. **Place** it on the ghost footprint below the spot it is needed (AR-25's ghost outlines again).
4. **Climb** and **balance** while doing the job up top (AR-30).
5. **Climb down**, or fall off.

## Balancing (AR-30)

- Once a player is up the ladder, it **wobbles**. A **tilt gauge** (an arc with a green upright zone, shown near the climber) drifts left and right on its own.
- The climber **nudges it back** with one simple input: lean left or right (tilt the phone, press A or D, lean the head in VR).
- The upright zone is **wide** and the wobble is **slow**, so balancing alone is easy. The challenge is that the climber's main input is busy with the task up top, such as aiming a light (AR-28), and has to switch between the two.
- **Out of the zone** for about **three seconds**, the ladder tips over: the climber drops to the floor (no damage, a short stun), the ladder falls and can knock things over (AR-10), and the task up top is left unfinished. A warning (the gauge turns red, the ladder creaks) comes before the fall.

### A second player holds the ladder

- A second player stands at the foot and **uses** the ladder to hold it.
- They **take over the balancing completely**: the gauge moves to their screen and the climber is free to do the task with both hands. For the climber the ladder goes still.
- The holder plays the same balance game, but it's all they have to do, so it's easy. That trade (one easy job each instead of two jobs for one player) is the teamwork the game wants to show (Pillar 4), and it's what real crews do when they foot a ladder (Pillar 3).
- If the holder lets go, the wobble passes back to the climber.

## Carrying (AR-31)

- A ladder is **long and heavy**.
- **One player** carries it at a slow walk, and its far end **swings wide** whenever they turn, sweeping over music stands, props, lights and other players. Possible, but messy (Pillar 1).
- **Two players**, one at each end, carry it **steadily at walking speed**. Turning needs them to agree on where they're going (AR-09: talk to each other).
- The swinging end ties into the physics toolbox (AR-10) and into other jobs: a careless solo carry through the pit knocks stands over (AR-20), and one past the stage can knock a light off its aim (AR-28).

## Pillars

- **P1:** a solo carry and a falling ladder create new mess for the rest of the team.
- **P2:** one lean input to balance, the same grab and carry as everything else.
- **P3:** footing a ladder and two-person carries are real crew safety habits.
- **P4:** the whole mini-game rewards asking for help.

## Open questions

- Does the wobble get worse over time up the ladder, or with how far the climber leans out to reach the task?
- Can the ladder be placed anywhere below the truss, or only on fixed footprints? Fixed spots are simpler to read and to network.
- Does a fallen ladder need to be stood back up (like a fallen stand, AR-20), or does it reset?
- Network sync: a swinging ladder is a heavy physics object, so keep the swing simple and authoritative (AR-10's desk note).
- In VR, climbing a wobbling ladder may cause motion sickness: keep the camera steady and show the wobble on the gauge and ladder only.
