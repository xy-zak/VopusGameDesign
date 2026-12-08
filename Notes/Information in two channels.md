---
steps: [AR-34]
---

From Léa's research database (Notion), pages *Communication and forms of learning* (section "Communication both ways", 23 Nov 2026; section "Sign language"; section "language", 25 Nov 2026) and *Can we use AI in opera to promote experimentation* (emerging hypothesis).

## The idea

> *"need to have at least two forms of communication for people to speak to one another but also just to be able to read information from the game."*

> *"This means not only having subtitles for a song, a person speech, an action, but also icons or another elements that makes people understand what it is about. One that relies on a different sense and a different type of knowledge."*

In game terms: **every cue reaches the player two ways**, in words and as an icon or sound. Nothing important is told only by voice, and nothing only by a small text line. Players on a muted phone, in a loud room or without a microphone still get the cue, and the second channel helps anyone who reads the first one slowly.

![Bartoli's "Una voce poco fa" with the score and lyrics shown under the video](assets/lea-research/bartoli-score-under-video.jpg)

*Two channels at once: Cecilia Bartoli singing Rossini's "Una voce poco fa" on video, with the score and the sung words displayed under it (Léa's screenshot, 2 Dec 2026).*

## Information placed in the world

> *"The ways in which information is represented should also be environmental in order to give a sense of space to the players."*

So the second channel should not be a panel in a corner. It should sit where the thing is: above the musician, on the lamp, at the door. The pit already works like this:

- The thought bubble that shows the instrument a musician wants ([[The pit - core design]], AR-21).
- The music notes that float above a musician while they play (AR-26).

Both are an icon placed in the world; the open question for AR-34 is the *words* half. Does every such cue also get a short text label, and in which language?

![Omnivirt 360-degree player with a radar showing where you are looking](assets/lea-research/360-player-view-radar.jpg)

*The Omnivirt 360° video player, from an accessibility study Léa saved: a radar widget shows the current viewing direction and re-centres the view when clicked. An example of a small, readable "where am I looking" cue; the study notes the player supports none of the access services it tested.*

## How this answers AR-09

AR-09 (proximity voice plus a walkie-talkie channel) ends with the open reflection *"voice needs a non-verbal fallback such as pings or quick commands"*, and the limitations doc says the game must stay playable without voice. Two channels turns that fallback into a rule for all cues, not only for talking. Whether player-to-player pings or quick commands are part of it is still open.

## Ideas to test, not decisions

**Sign language.**

> *"Pretty sure we could make it sign language friendly, maybe adding the UX/UI a generative sign language translator, an avatar could be theirs, or it could even be the avatar from the person speaking popping up in a tiny corner of the screen, or the character belting a line"*

Léa's own caveat:

> *"gets harder to translate information hierarchy during the game when Opera is playing and players are speaking on top of it"*

The caveat matters: in a run, the opera, the crew's talk and the game's own cues all compete, so a sign-language layer would need a clear order of what gets shown first.

**Translation across languages.** The AI thread's emerging hypothesis, still unproven:

> *"Using AI could allow for the communication in the platform to be more inclusive (multilingual)."*

The case study Léa pasted is Weverse, a fan platform that translates live messages so people do not have to leave the app. Its Platform Services team is quoted: *"We want to make it possible for artists and fans to laugh together and relate in real time, without the conversation getting interrupted by language."* A crew of five strangers from different countries has the same problem. Open questions: translate typed text only, or voice too? How fast must it be to keep up with a 10-minute aria?

![Weverse listening party notification and message](assets/lea-research/weverse-listening-party.jpg)

*Weverse's Listening Party feature: a "TWS started a Listening Party" notification (26 Sep 2025), a fan's message left at a party, and the claims "All community members can join listening parties" and "Get push notifications to easily check messages from artists" (Léa's screenshot, 25 Nov 2026).*

## Pillar links

- **Pillar 2:** cues must be clear and obvious. A second channel makes them so for more players.
- **Pillar 4:** teamwork lives in communication, so it has to work without a microphone or a shared language.

## Open questions

- Which cues are mandatory in both channels, and which can be one only?
- Text size and placement on a phone held with fingers over the screen ([[Game Design Limitations]]).
- Who tests it: players with hearing or vision differences, ideally before the cues are fixed.
