---
title: Game High-Level Architecture
project: VOPUS
steps: [AR-02]
---

# Game High-Level Architecture

The **VOPUS Platform** is a European digital culture space. It is split into three main areas: **the Lobby**, **the Game** and **Live**. Players can reach all three, and they overlap in several ways. The platform is also a place for **social research**, so a research layer runs across all three areas.

```mermaid
flowchart TB
    subgraph P["VOPUS Platform: a European digital culture space"]
        direction LR
        L["<b>1. The Lobby</b><br/>digital opera museum<br/>rooms · real-opera info"]
        G["<b>2. The Game</b><br/>co-op group runs<br/>communication + learning"]
        V["<b>3. Live</b><br/>live digitised opera<br/>(to be defined)"]
        L -- "a room enters a game together" --> G
        G -- "back to the Lobby" --> L
        L <-- "open to all users" --> V
        G -.- V
    end
    R["<b>Social research (SSH)</b><br/>how people interact with digital culture,<br/>communication between users, social diagnostics"]
    R -.- L
    R -.- G
    R -.- V
```

## 1. The Lobby

The Lobby is where VOPUS visitors arrive and spend time between games. In it they can:

- **Explore opera content** laid out like a digital museum: interactive and multimedia. This includes audio pieces, historical artifacts, links to real opera performances, scanned props, and more.
- **Join a room** with other players, either strangers or friends. A room is the group that then enters the Game together.
- **See information about real operas**, such as links to book tickets for real performances.

## 2. The Game

Once players have joined a room in the Lobby, they enter a game **as a group**. The game is meant to be **fun**, to **emphasise communication between players**, and to **teach them about opera in a subtle way**, or rather about what goes into making an opera.

The game itself is defined in:
- [[Game Design Pillars]]: the five pillars, in order of importance.
- [[VOPUS game concepts by Thibaud]] (in `Notes/`): the concept board, converted to markdown.

## 3. Live

> **Status:** not yet defined.

Live will be an area open to all users that shows **live digitised opera content**: live motion capture, live audio, possibly video streaming, and other live-action technologies. Users can take in real creative opera content inside the VOPUS online platform, sometimes as a collaboration between several opera houses.

There is a precedent from Trans Realities Lab, the platform's technical partner. Its earlier project XR-IT produced *Cat Content*, described as the "world's first live motion capture animated film produced simultaneously across physical locations in Helsinki, Eindhoven, and Stuttgart" ([TRL article](https://transrealitieslab.com/virtual-world-for-european-opera-16-06-26/)).

## How the areas overlap

| Between | Overlap |
| --- | --- |
| **Lobby ↔ Game** | Rooms are formed in the Lobby and enter the Game as a group. Players return to the Lobby after a run. |
| **Lobby ↔ Live** | Both are open to all users. The Lobby's information about real operas connects to the live content those operas produce. |
| **Game ↔ Live** | To be defined once Live is specified. |
| **Research ↔ all three** | Each area is a research setting (see below). |

## Social research

The VOPUS Platform is also a place for **social sciences and humanities (SSH) research**. Researchers, mainly from **Aalto University** and **Universitat Autònoma de Barcelona**, study:

- how people interact with digital culture,
- the level of communication between users,
- other relevant social diagnostics of EU digital culture.

The platform must make room for this research in all three areas. According to CORDIS, the programme is "a longitudinal mixed-methods SSH programme (ethnography; surveys/interviews/focus groups; accessibility audits; usage telemetry and selected physiological measures)".

## Opera houses involved

| Opera house | Country |
| --- | --- |
| **Finnish National Opera and Ballet (FNOB)** | Finland |
| **State Opera Stara Zagora** (Stara Zagora Opera & Ballet) | Bulgaria |
| **Staatstheater Augsburg** (Augsburg opera house) | Germany |

## The EU project behind the platform

| | |
| --- | --- |
| **Full title** | Virtual World Opera for Participation, Unity, and Social Cohesion (VOPUS) |
| **Programme** | Horizon Europe, Cluster 2 "Culture, creativity and inclusive society". Topic HORIZON-CL2-2025-01-HERITAGE-05, "Evolution of culture in a virtualising world" (Research and Innovation Action) |
| **Grant** | 101287909. EU contribution €3,492,607 |
| **Duration** | 1 June 2026 – 31 May 2029 (36 months) |
| **Coordinator** | Aalto University (Finland): research framework and methodology |
| **Partners** | Design Academy Eindhoven / Trans Realities Lab (NL): platform development and the virtual world · Universitat Autònoma de Barcelona (ES): accessibility, standards, audience research · Digital Catapult (UK): responsible innovation and industry adoption · Fundamental Research (BE): neurodiverse audience expertise · Sunderland Software City (UK): skills foresight and dissemination · the three opera houses above |
| **Virtual world** | Called **"Operaland"** in the EU materials: "a shared, persistent virtual world accessible from everyday devices", built on open standards (glTF 2.0, OpenXR, WebXR, WebGPU) |
| **Pilots** | Three, growing in scale: "First steps" (one opera house) → "Two houses, one world" → "A networked premiere" (several opera houses at once) |
| **Targets** | 3,000 audience participants across 6+ countries, 2,000 registered test users, 8 open-access publications |

Sources:
- [vopus.eu](https://www.vopus.eu/)
- [CORDIS project 101287909](https://cordis.europa.eu/project/id/101287909)
- [Trans Realities Lab announcement](https://transrealitieslab.com/virtual-world-for-european-opera-16-06-26/)
