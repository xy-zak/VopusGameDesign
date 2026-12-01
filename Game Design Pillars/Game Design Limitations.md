---
title: Game Design Limitations
project: VOPUS
steps: [AR-03]
---

# Game Design Limitations

These are the hard limits every design decision has to work within. Each one is followed by what it means for the design. Read this together with [[Game Design Pillars]] and [[Game High-Level Architecture]]. A pillar says what the game should be; a limitation says what it can't be.

## Device limitations

### Target devices

The game has to run on all four of these:

| Device | Display | Input | Movement |
| --- | --- | --- | --- |
| **Desktop (browser)** | large screen, landscape | mouse + keyboard (maybe a gamepad) | keys / mouse |
| **Phone (browser)** | small touchscreen, portrait or landscape | touch only, and fingers cover the screen | on-screen joystick or tap-to-move |
| **Phone (browser AR)** | camera feed with the game drawn over the real room | touch + moving the phone itself | tied to the real room and the phone's position |
| **VR headset** | stereo, full field of view, no screen edges | two tracked controllers (maybe hand tracking) | thumbstick / teleport + walking in the room |

A single room of five players may be **a mix of these devices**.

### Processing

- Phones and standalone VR headsets have far less GPU, CPU and memory than a desktop. A web build adds overhead on top of that, and VR has to render every frame twice (once per eye) at a high, steady frame rate.
- Phones overheat and slow down, and drain their battery, over a session. AR also keeps the camera and tracking running the whole time.
- Mobile browsers limit how much memory a page can use, and players download the whole build before they can play.
- **What this means:** design for the weakest device (a mid-range phone) and scale up from there, not down from a desktop. Keep the number of objects, physics bodies, lights and characters on screen low. Thibaud's concept, with "hundreds of guests", physics props and a fully rigged lighting job, will need cheap tricks such as crowds faked with simple instances, few real-time lights and simplified collision.

### Input

- Every action has to be possible with **a tap, a click, or a controller trigger/grab**. There is no hover on touchscreens, no right-click or keyboard shortcuts on phones, and no screen-space cursor in VR.
- **What this means:** this backs up Pillar 2 (simple, embodied interactions). Define one small set of verbs (e.g. *grab, carry, place, push, use*) and map each verb to every device, rather than designing per device. A verb that can't be done on a phone doesn't go in the game.
- An action that feels physical in VR (grabbing, throwing, aiming a light) has to stay readable and fair when it's a tap on a phone. Don't let fine motor precision decide success; snap-to-target and generous hit areas help.

### Character movement

- Each device moves the character differently. Desktop and phone move a character on a screen. VR moves *the player*: free thumbstick movement can cause motion sickness, so VR needs comfort options (teleport, snap turning, vignetting). AR is tied to the real room, so the player can't freely walk through a full-size opera house.
- **What this means:** decide early how big the world is in AR. One option is a "dollhouse" view on a table (the player directs from outside); another is full-size, where only a small part is visible at once. Keep levels compact enough that travelling around isn't the hard part, because Pillar 1 wants the difficulty to come from keeping things under control, not from navigating.
- Movement speed and reach have to be fair across devices, so that no device gets an advantage (Pillar 4: no one player carries the team).

## Design limitations

### 3D, built in Unity

- The game is 3D and built in **Unity**, exported to the web. At the time of writing:
  - Unity supports **WebGPU** web builds, with **WebGL2** as a fallback for devices that don't support WebGPU ([Unity 6.3 manual](https://docs.unity3d.com/Manual/WebGPU-enable.html)). Unity notes that not every device that reports WebGPU support runs it reliably.
  - Unity has **no official WebXR export**. Browser VR and AR need a third-party WebXR package ([Unity forum](https://discussions.unity.com/t/webxr-support/1548382)), which adds a dependency and a risk.
  - **iOS Safari does not support WebXR**, for VR or AR ([Apple developer forums](https://developer.apple.com/forums/thread/826845)). **Browser AR on phones therefore works on Android only** for now. Safari on Apple Vision Pro supports VR (`immersive-vr`) but not AR.
- The EU project commits to open standards (glTF 2.0, OpenXR, WebXR, WebGPU) and avoiding vendor lock-in. Assets and the build pipeline should follow those standards (e.g. glTF for 3D assets).
- **Open question:** is VR played **in the headset's browser** (WebXR, the same build as everyone else) or as a **native app** (OpenXR, a separate build)? This changes performance limits and how players get the game.

### UI and UX across screen sizes

- All UI must work from a phone held upright to a desktop monitor, and in VR, where there is no screen to attach UI to.
- **What this means:**
  - **Diegetic UI first.** Put information in the world wherever possible (cue lights, signs, the set itself, a clipboard the character holds). It works the same on every device and fits the theatre setting.
  - Keep screen-space UI (UI drawn flat on the screen) to a minimum: large touch targets, no text that is only readable on a monitor, nothing hidden behind hover.
  - In VR, any panel floats in the world or is attached to the hands or wrist, never stuck to the player's view.
  - In AR, the UI must stay readable against any real-world background.

## Further limitations

These come from the rest of the project: the [[Game High-Level Architecture]], [[Game Design Pillars]] and [[VOPUS game concepts by Thibaud]].

### Networking and multiplayer

- Real-time co-op for **five players** over the internet, with many players on **mobile networks** (high latency, dropped connections).
- Thibaud's **physics toolbox** (momentum, collisions, things knocked over) is the hardest thing to keep in sync between players. Every physics object that matters for the run must look the same for all five.
- **What this means:** limit how many physics objects matter for gameplay, and use purely cosmetic physics (simulated separately on each device, never synced) for everything else. Plan for a player dropping out and rejoining mid-run, and for the game continuing with fewer than five.
- The design also has to support **single player** (Pillar 4), so a run must still work, and stay fair, with one player.

### Communication

- Communication is a research subject, so the game has to be designed around it. Thibaud's preferred option is **proximity voice + a crew walkie-talkie channel**.
- Voice in the browser needs microphone permission, which is easy to refuse, and some players can't or won't talk (no mic, in public, shy, hard of hearing).
- Rooms can be made up of **strangers from across Europe** speaking different languages.
- **What this means:**
  - The game must stay playable without voice. Provide a non-verbal fallback such as pings, gestures, or the *who / where / do* quick commands from the concept board.
  - Voice chat with strangers needs **safety tools**: mute, report, and age-appropriate defaults.

### Accessibility and inclusion

- The platform is meant to be open to everyone. The EU project includes partners for **accessibility audits** and **neurodiverse audiences**.
- **What this means:**
  - Don't rely on colour alone, or on sound alone.
  - Offer captions or subtitles for voice and audio cues.
  - Make the "frantic" tempo of Pillar 1 adjustable where possible, without breaking teamwork.
  - Offer motion-comfort settings in VR and AR, and readable text sizes everywhere.

### Research and data

- SSH researchers study the platform through usage telemetry, surveys, interviews, ethnography and selected physiological measures.
- **What this means:**
  - The game needs **built-in research logging** (for example: who did which task, how often players communicated, and how runs went). It must be designed in from the start, not added later.
  - All data collection falls under **GDPR**. It needs informed consent, a way to take part without being recorded, and extra care with recorded voice and with any players who might be minors.
  - The 10–15 s clips players keep from a run (from the concept board) are recordings of other players too, so they need consent and moderation as well.

### Content and rights

- Pillar 3 means the game abstracts how opera production works rather than simulating it accurately. Even so, what it shows about opera roles has to be **recognisable and checked by the partner opera houses**.
- The music (the arias are the run's timer) and any recordings, scanned props or logos from the opera houses need the **rights cleared** for use in an online game.
- Content is shared with the Lobby (the digital museum), so assets should be reusable on both sides.

### Platform and project

- The game is one part of a **shared platform** with the Lobby and Live. It has to fit the platform's accounts, rooms and the flow back to the Lobby, and should not need a separate install or login.
- Loading and joining have to be quick enough that a group in a room actually gets into a run.
- The EU project runs **June 2026 – May 2029**, with three pilots that grow in scale (one opera house → two → a networked premiere). Scope features to fit those milestones.

## Open questions

- VR: in the headset's browser (WebXR) or a native app (OpenXR)?
- AR: dollhouse view or full-size? Is AR on iPhone required (it would need a non-browser route)?
- Mixed-device rooms: does any device get a specific role, or are all roles open to all devices?
- What is the minimum device spec the game is tested and guaranteed on?
