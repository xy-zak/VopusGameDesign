---
steps: [AR-32, AR-33, AR-39, AR-40]
---

**Update (AR-39, AR-40):** the prototype now uses **rope physics** and **cable rolls**, and tidying (AR-33) has been dropped in favour of **sockets that fill up** near the stage. See the two sections at the end. The rest of this note is the first design (AR-32, AR-33).

From the trailing-cable idea in [[Patch the rig]], simplified: here every device plugs into its **nearest wall socket** instead of running a cable from the console.

## The loop

1. A device needs power: a floor light, a speaker, a fog machine, a monitor. It shows as dead (no glow, a little unplugged plug icon over it, or a power light that's off).
2. A player **grabs** the plug and **carries** it to the nearest wall socket. The cable unrolls behind them in **straight segments** (cheap to simulate and to sync, as [[Patch the rig]] warns).
3. **Place** the plug in the socket and the device turns on.
4. The cable now **lies across the floor**, wherever the player walked.

## The twist: trip wires (AR-32)

- Anyone who runs into a loose cable **stumbles** (a short trip animation) and **yanks the plug out**. The device goes off, and someone has to plug it back in.
- Players can **jump** over a cable (AR-15) to cross it safely, so cables add a small dexterity layer to every route through the house.
- NPCs (musicians, performers) never trip, to keep the blame on the players.
- Cables also catch on carried things: a solo ladder carry (AR-31) through a cable is a classic disaster.

## Cleaning up (AR-33)

The worry from the brief: with too many cables, the whole opera house turns into a trip-wire maze and every other mini-game suffers. Tidying keeps that in the players' hands:
- A player **grabs** a loose cable and **holds use** for a few seconds to **tidy** it. The cable re-routes along the walls and the room's edges, out of the main walkways, and can't be tripped over any more.
- Tidying costs time but saves trips later. A player who plugs in and walks on leaves a hazard; one who tidies is helping everyone.
- A tidied cable could show a strip of gaffer tape along it, which is what crews actually use (Pillar 3).

## How co-operative is it?

Still the main open question. Ways the cable run can need more than one player, roughly from lightest to heaviest:
- **Split roles:** one player plugs in, another follows and tidies. The game doesn't force it, but a team that talks will do it (AR-09).
- **Hazard calls:** "cable by the pit!" over the walkie-talkie. The co-op is in the warning, like calling out traffic.
- **Shared consequences:** a trip unplugs *someone else's* device, so every cable is everyone's problem (this is already in AR-32).
- **Long runs need two:** past a certain length, a cable has to be fed out by one player while the other walks the plug. Heavier, and a separate step if it's ever tried.

## Pillars

- **P1:** each fix leaves a new hazard behind; tidying is ordering the chaos.
- **P2:** grab, carry, place, jump and hold use. No new controls.
- **P3:** taping cables down and keeping walkways clear is real crew work.
- **P4:** cables connect everyone's jobs, for better or worse.

## Open questions

- How many cables can the house hold before tripping wrecks the other jobs? Test with 2, 4 and 6 loose cables at once.
- Does a cable have a maximum length, or does it always reach the nearest socket?
- Is the trip a full stumble or only a slowdown? A full stumble drops what the player is carrying, which is funny once and annoying the fifth time.
- Do tidied cables stay tidy for the whole run, or can a careless carry knock one loose again?

## Rope physics and cable rolls (AR-39)

- Once a player **places a powered device** (for example a light hung on the truss, [[Ladder and light hanging - core design]]), **power cable rolls** lie on the ground beside it.
- A player **grabs the end** of a roll and drags it to a **nearby power outlet**. The cable unrolls behind them as a **rope-physics** line that drapes over the floor and around things.
- **Plugging it in completes the mission.**
- The line is still a **trip wire** (AR-32): anyone who runs over it unplugs it, and it has to be plugged back in.
- Cost to watch: rope physics for several cables at once, kept in sync between five players (AR-10).

## Sockets that fill up (AR-40)

Observed in the prototype: tripping **may get annoying once there are many lines** (AR-32). The idea to handle it:
- A few **power outlets sit close to the stage**, so early cables are short and stay out of the main walkways.
- Each outlet has a limited number of sockets. As they **fill up**, later cables have to go to **outlets further away**.
- So the longer the run goes on, the **longer the cables** and the harder they are to keep out of everyone's way: a **skill curve over time** instead of a fixed difficulty.

Open questions:
- Do the long late-game runs bring the trip annoyance back? If so, tidying (AR-33) could return as the counter to it.
- How many sockets per outlet, and how far apart are the outlets?
- Can players unplug a finished device to free a socket for a more urgent one?
