---
steps: [AR-31, AR-37, AR-38, AR-41]
---

The single design for the ladder and light-hanging mini-game, now that they are **one game**. From [[Light fixing - core design]] and [[Ladder balance - core design]]: after testing, the ladder-balance branch merged into the light-hanging branch (until then called light-fixing). Both earlier notes stay as they were, as the record of where this came from.

## In one line

The crew has **one ladder**. To hang a light on the truss, players carry the ladder to the right spot, climb with the light, and hold the wobbling aim inside a gauge's **green sliver** until it's hung. Fail, and the light, the ladder and the player all come down.

## Setup

- **The truss** runs around and above the stage. Each spot where a light belongs shows a **ghost light**, the same outline trick that taught the pit setup (AR-25).
- **The lights** wait in storage in the back rooms (or lie on the floor at the start of the run, from [[Lights on the floor]]).
- **One ladder** (AR-41) for the whole house. It starts in a fixed spot, for example the wings, so players always know where to look first.
- Below each hanging spot, a **ghost footprint** on the stage floor shows where the ladder has to stand.

## Missions

A light mission is: *hang this light at this spot*. Missions come in over the run, not all at the start, so the team can't just walk the truss once from left to right. Missions show in two ways at once (AR-34): the ghost light on the truss starts to pulse, and the mission shows up as an icon over the spot.

## The loop

1. **Get the ladder.** Find it where it was last left.
2. **Carry it** to the footprint under the spot (AR-31):
   - **Two players**, one at each end, carry it steadily at walking speed.
   - **One player alone** walks slowly, and its far end swings wide when they turn, knocking over music stands, props, lights on the floor and other players (AR-10). It's possible, but messy.
3. **Place it** on the footprint. It snaps upright.
4. **Fetch the light** from storage. This can happen in parallel: a second player brings the light while the first moves the ladder.
5. **Climb with the light.** A player can't climb with the ladder's far end in their hands, so the ladder has to be set down first.
6. **Hang it** using the wobble gauge (AR-38, below).
7. **Power it.** A hung light still needs a cable plugged in, which is the cable run ([[Cable run - core design]], AR-39).
8. **Move on.** Climb down, and the ladder is free for the next mission.

## The wobble gauge (AR-38)

- Up the ladder, a **gauge** appears with a narrow **green sliver**: the spot where the light hangs right.
- The **aiming marker moves with the ladder's wobble**. The player doesn't balance and aim separately: they find the balance that holds the marker inside the sliver, and holding it there hangs the light.
- **Fail**, and the **light, the ladder and the player all fall** to the ground. The player gets up after a short stun, the light has to be picked up again, and the ladder has to be stood back up. A warning (the gauge turns red, the ladder creaks) comes just before the fall.
- **Difficulty dials:** sliver width, wobble speed, how long the marker has to stay in the sliver, and how far outside it counts as a fail.

### A second player at the foot

In the earlier ladder design (AR-30), a teammate holding the foot of the ladder took over the balancing. In the gauge design it could **slow the wobble** or **widen the sliver** instead, so holding the ladder still helps without taking the job away from the climber. Not decided yet.

## One ladder, shared (AR-41)

There is only one ladder, so it becomes the crew's **shared resource**, like the single drill idea in [[Lights on the floor]]:
- **Order the missions.** With lights needed at both ends of the stage, the team has to agree which spot comes next and move the ladder along an efficient route, instead of crossing the stage back and forth.
- **Split the roles.** A good team settles into roles: two players move the ladder, one runs lights from storage, one climbs. That's Pillar 4 in practice, and it's how real crews work a ladder (Pillar 3).
- **Talk about it.** "Where's the ladder?" and "Ladder coming through!" over the radio or proximity voice (AR-09) become part of the game.
- **It's also an obstacle.** A ladder left standing in a walkway blocks the route to the pit. A solo carry through the house can knock over stands (AR-20) and trip over cables (AR-32), or catch them.
- **It can be lost for a while.** If it falls, the whole light job waits until someone stands it back up, which gives the team a shared problem to rush to.

Rules to keep the bottleneck fair:
- The ladder **can't be moved while someone is on it**. Grabbing it shakes it, and the climber falls.
- Every hanging spot is **reachable from at least one footprint**, and no two lights the game asks for at the same moment are at opposite ends of the stage.

## Pillars

- **P1:** missions come in over time, the ladder is in the wrong place, and a fall undoes progress. The team has to bring order to it.
- **P2:** grab, carry, place and climb, plus one balance input. No new controls.
- **P3:** rigging lights on a truss, two-person ladder carries and footing a ladder are real crew work, shown simply.
- **P4:** one ladder for everyone, and every light needs at least the carry, the fetch and the climb.

## Similar games

- [Moving Out](https://en.wikipedia.org/wiki/Moving_Out_(video_game)): two players carrying awkward objects, and the mess a solo carry makes.
- [Overcooked](https://en.wikipedia.org/wiki/Overcooked): a single shared station the team has to plan around.
- [Human: Fall Flat](https://en.wikipedia.org/wiki/Human:_Fall_Flat): clumsy physical climbing and falling as comedy.

## Open questions

- **How many lights per run** keeps the single ladder busy but not a queue? Start with four to six missions, a few at a time.
- **Does a light break when it falls?** That would bring repair (sparks and a spare lamp, AR-29) back in a natural way.
- **What counts as a fail on the gauge:** leaving the sliver for too long, or wobbling too far once?
- **Can the climber be handed a light from below** while staying up the ladder, so one ladder trip hangs two lights at nearby spots?
- **Does the ladder have a home spot** it should go back to, or does it stay wherever it was last used?
- Does the wobble start the moment the player climbs, or only once they lift the light into place?
- **Network sync:** the ladder is the heaviest shared physics object in the game, so keep its swing simple and authoritative (AR-10).
- **VR:** the wobble should move the gauge and the ladder, not the camera, to avoid motion sickness.
