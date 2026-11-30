---
title: "Chaos-Management Co-op Games: A Design Breakdown"
project: VOPUS
type: research
steps: [AR-01]
source: https://claude.ai/artifact/JD56CxkhxpdNTa8AiMZg1p
---

# Chaos-Management Co-op Games: A Design Breakdown

Nov 23, 2026 · @Zak Lennard

## Purpose and method

Chaos-management co-op games give a small team more jobs than hands, then make the scramble funny instead of stressful. This breakdown tests that formula against peer-reviewed games research and established design books, then applies it to one target design.

**The target design.** Four-player sessions of friends *or* strangers. Players play a run of games together, then may join other players' sessions online. Parties are temporary; the player and the wider player base are what persist.

**What counts as evidence here.** Three tiers, kept separate throughout:

- **Empirical studies** (CHI, CHI PLAY, Motivation and Emotion, Simulation & Gaming): controlled experiments or systematic analyses of cooperative play.
- **Design theory** (books and frameworks): MDA, Lazzaro's Four Keys, Koster's *A Theory of Fun*, Juul's *The Art of Failure*, Murray / Wardrip-Fruin on agency.
- **Developer intent** (interviews and official pages from Ghost Town Games, Team17, It's happening, Indoor Astronaut, Asteroid Base).

**An honest limit.** Almost no published study measures these commercial games directly. The research mostly uses purpose-built prototypes. The breakdowns therefore *map* each game onto patterns that have been tested, and flag where that mapping is my analysis rather than a finding.

## Shortlist: five chaos-management games

Five well-known games share the same core loop: too many tasks, too few hands, a clock, and one shared space. Only some of them support the online, mixed-stranger play your design depends on.

| Game | Year · Studio | Players | Online play | Chaos hook in one line |
| --- | --- | --- | --- | --- |
| Overcooked! 2 / All You Can Eat | 2018 / 2020 · Ghost Town Games, Team17 | 1–4 | Yes; [cross-play in All You Can Eat](https://steamdb.info/patchnotes/6406880) | Shared kitchen, more jobs than chefs, layout keeps breaking |
| Moving Out 1–2 | 2020 / 2023 · SMG Studio, DevM | 1–4 | Moving Out 2: [local and online](https://www.gamepressure.com/games/addons.asp?ID=25629) | Physics furniture that two players must carry together |
| Unrailed! | 2020 · Indoor Astronaut | Up to 4 | All modes [local or online](https://unrailed-wiki.com/page/Game_Modes) | Lay track ahead of a train that never stops |
| PlateUp! | 2022 · It's happening | 1–4 | [Up to 4 online](https://www.playstation.com/en-us/games/plateup) | Overcooked-style kitchen plus a roguelite layout you design together |
| Lovers in a Dangerous Spacetime | 2015 · Asteroid Base | 1–4 | Couch co-op ([Steam](https://store.steampowered.com/sub/30822)) | One ship, many stations, players run between them |

## The research toolkit

Eight bodies of work do most of the explaining. Each row names the finding and the question it lets you ask of a game.

| Framework | Source | Key finding or idea | Question to ask of a game |
| --- | --- | --- | --- |
| Cooperative mechanics | [Rocha, Mascarenhas & Prada 2008](https://gaips.inesc-id.pt/component/gaips/publications/showPublication/3/87) | Six recurring patterns: complementarity, synergies between abilities, abilities usable only on a partner, shared goals, synergies between goals, special team rules | Which patterns does it use, and are roles different or merely shared? |
| Cooperative patterns + Cooperative Performance Metrics (CPMs) | [Seif El-Nasr et al., CHI 2010](https://doi.org/10.1145/1753326.1753363) | Patterns from 14 games, extended with camera setting, shared puzzles, shared objects, shared characters, limited resources. Six observable metrics: laughing/excitement together, worked-out strategies, helping, global strategies, waiting for each other, getting in each other's way. Split screen or a first-player-led camera produced more waiting and collisions ([summary](https://press.etc.cmu.edu/file/download/886/9bd3a724-8b36-42f7-931a-62f9af2e2c07)) | During a playtest, how often do players laugh together, plan, help, wait, collide? |
| Close vs loose coupling | [Beznosyk et al., APCHI 2012](https://documentserver.uhasselt.be/bitstream/1942/13935/1/APCHI%20p11.pdf); [ICEC 2012](https://documentserver.uhasselt.be/handle/1942/14230) | Tightly coupled tasks (complementary roles, moving one object together) were rated most enjoyable even though teams were *less efficient*. A pure shared-goal game was least enjoyed; partners felt like NPCs or rivals. Waiting hurt enjoyment most in tightly coupled games | Does one player's action directly change the other's next move? |
| Interdependence & social closeness | [Depping & Mandryk, CHI PLAY 2017](https://blogs.tuni.fi/playlab/game-research-highlights/how-to-design-games-that-promote-social-closeness-between-players/); [Depping et al., CHI PLAY 2018](https://researchgate.net/profile/Colby-Johanson/publication/328549813_Designing_for_Friendship_Modeling_Properties_of_Play_In-Game_Social_Capital_and_Psychological_Well-being/links/5bfdde13a6fdcc35428c9c9a/Designing-for-Friendship-Modeling-Properties-of-Play-In-Game-Social-Capital-and-Psychological-Well-being.pdf) | Cooperation and interdependence each raise social closeness and their effects add up. In a later field study, interdependence (and toxicity, negatively) predicted in-game social bonds more strongly than cooperation itself | Is the team goal shared *and* impossible without the partner? |
| Asymmetric play | [Harris, Hancock & Scott, CHI PLAY 2016](https://uwaterloo.ca/touchlab/references/leveraging-asymmetries-multiplayer-games-investigating); [Harris & Hancock, CHI 2019](https://uwaterloo.ca/touchlab/references/asymmetry-and-beyond-improving-social-connectedness) | Asymmetric co-op raised perceived connectedness, engagement, immersion and comfort with controls versus symmetric co-op. Outcomes shift further with the *timing* of joint actions and the *direction* of dependence | Who depends on whom, and do their actions have to land at the same moment? |
| Collaborative board-game lessons | [Zagal, Rick & Hsi 2006, Simulation & Gaming](https://ideas.repec.org/a/sae/simgam/v37y2006i1p24-40.html) | Four lessons: build tension between individual and team benefit; let players act without team consent; let players trace payoffs to their own decisions; give players different abilities or responsibilities. Key pitfall: the game collapsing into one player directing everyone ([summary](https://papers.academic-conferences.org/index.php/ecgbl/article/download/1461/1704)) | Can one confident player solve it for everyone? |
| Self-Determination Theory (SDT) | [Ryan, Rigby & Przybylski 2006](https://www.rochester.edu/warner/lida/wp-content/uploads/2022/11/02bfe513dd59366750000000.pdf) | Autonomy, competence and relatedness each independently predicted enjoyment and intent to keep playing. Intuitive controls supported competence and autonomy | Does each player feel capable, free and connected, all three? |
| Agency | Murray, *Hamlet on the Holodeck* (1997); [Wardrip-Fruin et al., DiGRA 2009](https://www.cs.uky.edu/~sgware/reading/papers/wardripfruin2009agency.pdf) | Agency is the felt power to act meaningfully and see consequences. Wardrip-Fruin et al. reframe it as a match between the actions a player *wants* to take and those the game supports | Does the game invite exactly the actions it lets players take? |

Three design books complete the toolkit:

- **Fun.** Nicole Lazzaro's [Four Keys](https://edisciplinas.usp.br/pluginfile.php/7739573/mod_resource/content/1/Game_Usability_2008_cap20_Nicole_Lazzaro.pdf) split fun into Hard (mastery), Easy (curiosity), Serious (changing your state) and People (social) Fun. She reports [wider, more intense emotions](https://bigthink.com/videos/big-think-interview-with-nicole-lazzaro/) when people play in the same room.
- **Failure.** Jesper Juul's *The Art of Failure* (MIT Press, 2013) frames the [paradox of failure](https://blogs.oregonstate.edu/inspire/?p=3275): we avoid failure, yet seek games that make us fail. Feeling responsible for a failure is what lets us feel responsible for escaping it.
- **Structure.** The [Living Framework for Cooperative Games](https://publikationen.bibliothek.kit.edu/1000171103/152952006) (Pais et al., CHI 2024) analysed 129 co-op games. Its vocabulary (shared vs intertwined goals, strict vs free task arrangement, information/ability asymmetry, space as a shared resource) is used in the breakdowns below.

## Game breakdowns

Each game gets the same five lenses: its **pillars**, why it is **fun**, what **forces collaboration**, where **agency** lives, and the **research link**. Developer statements are labelled as such; the research link marks which tested pattern the game uses.

### Overcooked! 2: designed panic

**Pillars (developer-stated).** Communication first; more tasks than chefs; panic as a goal; dishes everyone already understands. Ghost Town Games built levels with [more jobs than players](https://en.wikipedia.org/wiki/Overcooked) and slow actions so nobody can camp one station. Phil Duncan called panic [part of the design from the start](https://mcvuk.com/the-develop-post-mortem-overcooked/).

- **Fun.** Mostly People Fun: failure is loud, shared and comic. Short rounds make Juul's paradox cheap, since a burnt kitchen costs minutes. Star ratings add Hard Fun for teams that want mastery.
- **Forced collaboration.** Shared interactables (pots, plates, ingredients) and *space* as a shared resource. When the CHI 2024 framework team coded Overcooked, player collisions led them to create a [shared-space negotiation](https://publikationen.bibliothek.kit.edu/1000171103/152952006) category. Moving and splitting kitchens add disruptions the developers say [demand close communication](https://en.wikipedia.org/wiki/Overcooked).
- **Agency.** Task arrangement is *free*: no role is assigned, so players self-organise. Duncan notes teams develop [shorthand and fall into familiar roles](https://co-optimus.com/interview/1838/page/1/indie-ana-co-op-and-the-overcooked-interview.html). Every dish is traceable to who did what, satisfying Zagal's payoff-tracing lesson. Simple controls support SDT competence.
- **Research link.** Interacting with the same object, limited resources, shared goals under time pressure: all closely coupled patterns. The El-Nasr metric "got in each other's way" is normally a defect; here it is the content.
- **Risk.** A head chef barking orders is Zagal's one-player-decides pitfall. The developers admit the game encourages communication [maybe a bit too aggressively](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked); Depping et al. found toxicity is a strong negative predictor of in-game social bonds. Overcooked 2 added online [emotes alongside voice](https://www.pushsquare.com/news/2018/08/interview_chewing_the_fat_with_overcooked_2_developer_ghost_town_games).

### Moving Out: the couch you can only lift together

- **Fun.** Physics slapstick: People Fun from objects behaving badly, plus Hard Fun from par times.
- **Forced collaboration.** Heavy items need two carriers, which is the *interacting with the same object* pattern. In Beznosyk et al.'s experiment that pattern was ranked the most enjoyable of six, despite lower team efficiency.
- **Agency.** Free arrangement and multiple solutions (carry it through the door or throw it through the window) give players authorship of the plan.
- **Research link.** Sykownik, Emmerich & Masuch found that losing some individual control in shared-control mechanics [need not feel negative](https://unpaywall.org/10.1007%2F978-3-319-76270-8_57) and can be a legitimate source of enjoyment, which is the whole joke of two people steering one couch.

### Unrailed!: a clock you can see

- **Fun.** Hard Fun under time pressure; procedural maps keep runs different, avoiding Zagal's replay pitfall.
- **Forced collaboration.** The train never stops, so tasks (chop, mine, craft, lay track) must run in parallel. Resources are limited and shared. Roles are not assigned but emerge, as in Overcooked.
- **Agency.** Players choose and swap roles freely; the consequence of each choice is visible metres ahead on the track, a clean payoff trace.
- **Research link.** Limited resources + temporal dependency. Beznosyk et al. found limited resources the *least* collaborative of their tightly coupled patterns on its own, so Unrailed pairs it with role specialisation and spatial pressure.

### PlateUp!: kitchen chaos plus a planning phase

- **Fun.** Overcooked-style People Fun during service; Serious-ish Fun between days when the team redesigns the restaurant and sees efficiency improve.
- **Forced collaboration.** Shared unlockables and a jointly designed layout add *global strategies*, one of El-Nasr's metrics that pure chaos games rarely trigger.
- **Agency.** The strongest strategic agency on this list: players shape the level itself, so failures can be traced to team decisions, not just hands.
- **Risk.** A planning phase invites one expert to design everything; Zagal's alpha-player pitfall moves from service to setup.

### Lovers in a Dangerous Spacetime: one ship, many seats

- **Fun.** Arcade combat with People Fun from shouting "who's on shields?"
- **Forced collaboration.** One shared ship whose stations (guns, shield, engine) must be manned. The CHI 2024 framework uses it as its example of [free cooperation](https://publikationen.bibliothek.kit.edu/1000171103/152952006): players take whichever station they want.
- **Agency.** High autonomy (pick your seat) combined with high interdependence (an empty seat hurts everyone): the pairing Depping & Mandryk's results favour.
- **Research link.** Spatial dependency: running between stations costs time, so position becomes a team decision.

## Synthesis: fun, collaboration and agency in chaos games

All five games pull one lever: **visible overload**, more jobs than hands in one shared space. Overload makes failure shared and funny (fun), makes every partner necessary (collaboration), and lets each player pick and own a job (agency).

| Your question | What the evidence says | Design levers | Clearest examples |
| --- | --- | --- | --- |
| What makes it fun? | Mostly People Fun: Lazzaro sees more intense emotion when players share a room, and El-Nasr's top metric is laughing together. Koster: fun lasts while there is a pattern still to learn. Juul: failure you feel responsible for makes recovery satisfying | Time pressure, short rounds, comic failure states, readable chaos | Overcooked! 2, Moving Out |
| What encourages collaboration? | Interdependence predicts social closeness and in-game bonds better than a shared goal alone (Depping & Mandryk). Tight coupling beats loose coupling for enjoyment (Beznosyk) | More tasks than players, shared objects, shared space, limited shared resources | Moving Out (shared objects), Unrailed! (parallel jobs, scarce resources) |
| How do players feel agency? | SDT: autonomy and competence each predict enjoyment. Zagal: players must act without team consent and trace payoffs to their own choices | Free choice of station or job; every dish, track piece or delivery attributable; a planning phase for strategic ownership | PlateUp! (layout design), Lovers (pick your station) |

**Four pillars to carry into your own design.**

1. **More jobs than hands, in one shared space.** Overload is what turns four individuals into a team.
2. **Jobs anyone can read in seconds.** Ghost Town Games chose dishes everyone already understands so players [focus on the chaos, not the recipe](https://www.pressreader.com/australia/play-uk-1/20210921/284485756649452). With strangers joining mid-stream, instant legibility matters even more.
3. **Failure that is fast, shared and funny.** Time pressure plus cheap retries turns friction into laughter instead of blame.
4. **Free role choice with traceable payoffs.** Players choose their job, and the game shows what each job contributed. Watch for a head chef taking over (Zagal's pitfall).

![The chaos loop: 5 steps around visible overload](assets/coop-research/chaos-loop.svg)

Each lap teaches the team a new pattern, which is why failure in these games feels like progress rather than punishment. With strangers, the "shout, ping, hand off" step is the one most likely to break.

## Pitfalls the research warns about

Six failure modes recur in the research; each has a known counter. The last one matters most for a game that mixes strangers.

| Pitfall | Evidence | Counter-design | Example in the genre |
| --- | --- | --- | --- |
| One player directs everyone ("head chef") | Zagal, Rick & Hsi 2006 | Spread the work across space so nobody can see or reach everything; let players self-assign | Overcooked's split and moving kitchens; Lovers' one-seat-per-station ship |
| Partner feels like an NPC | Beznosyk et al. 2012: shared-goal-only game least enjoyed | Make one player's action change the other's next move | Moving Out's two-person furniture; Overcooked's shared plates and pots |
| Waiting for the partner | Beznosyk et al. 2012; El-Nasr et al. 2010 | Always have a parallel job; avoid camera leashes | Overcooked and Unrailed! (there is always another task) |
| Friction turns toxic | Depping et al. 2018: toxicity strongly predicts weaker in-game bonds | Comic, cheap failure; non-verbal channels; reward good teammates (see *Designing for strangers*) | Overcooked! 2 emotes; short rounds everywhere |
| Novelty wears off | Koster; Zagal pitfall on repeat play | New content drops or procedural layouts that create new *coordination* problems | PlateUp! and Unrailed! (procedural), Overcooked! 2 (seasonal kitchens) |
| Strangers can't coordinate | Beznosyk et al. 2012: the most enjoyable, tightly coupled patterns suffered most without communication | Context-sensitive pings and emotes that work without a microphone | Mostly unsolved in this genre; see *Designing for strangers* |

One further caution from a 2025 study of casual co-op: players judged teammates by [comparison and cooperative attitude](https://arxiv.org/pdf/2508.19230) more than raw task performance, so frameworks built for competitive esports may not transfer.

## Applying it to your design: sessions of friends and strangers

This section answers three design questions for your session model. Each answer opens with a **suggested answer** you could give in a pitch or design review, then the evidence and genre examples behind it.

### Your session model: what changes

The five games above mostly assume a fixed couch party. Your model breaks five of those assumptions, and each break has a design consequence.

| Fixed-party assumption | In your model | Design consequence |
| --- | --- | --- |
| The party persists | Only the player and the player base persist | Put progress, recognition and history on the player, not the party |
| Replay comes from mastering levels | Replay comes mostly from new partners | Onboard a new team inside one round; rotate games across sessions |
| Teammates already trust each other | Trust has to form within a round | Use interdependence itself as the introduction (Depping et al. 2016, below) |
| Talking is free (same sofa) | Voice with strangers is optional and risky | Non-verbal tools must be enough to coordinate |
| A team can be ranked over time | No stable team to rank | Favour cooperative recognition over leaderboards |

**Online is not the problem; unfamiliarity is.** Studies of social setting found that whether you play with [friends or strangers matters, while co-located versus remote matters much less](https://www-users.york.ac.uk/~pc530/pubs/Hudson_CIHB.pdf). Cairns et al. found [no meaningful immersion difference between online and co-located play](https://www-users.york.ac.uk/~pc530/pubs/Cairns_IJHCS2013.pdf), even accounting for friends versus strangers. So the design effort belongs in helping strangers become a team fast, not in recreating the sofa.

### What makes these games replayable?

**Suggested answer.** *Every session is a new team. Players can learn the levels, but four different people never play a kitchen the same way, so the replay engine is the partner pool. The game's job is to make a brand-new team functional within one round: jobs readable at a glance, no setup, and a rotating set of games so content stays fresh as players move between sessions.*

**Why that works.** Raph Koster's *A Theory of Fun* argues that a game is fun while it still teaches a pattern and turns [boring once the pattern is mastered](https://www.raphkoster.com/gaming/atof/theoryoffun.pdf). Jesper Juul's split between games of *emergence* and games of *progression* explains the escape route: emergence games (few rules, much variation) [tend to be replayable](https://jesperjuul.net/text/openandtheclosed.html), while pure progression games can be completed and then have little replay value. Chaos games sit on the emergence side because the other players are the main source of variation. Zagal et al.'s third pitfall says the same for co-op: the challenge has to differ on repeat.

Four replay engines show up across the family:

| Replay engine | What it varies | How each game uses it |
| --- | --- | --- |
| **Procedural layouts** | The map itself | PlateUp!: every restaurant is [procedurally generated with its own climate, customers and conditions](https://store.steampowered.com/app/1599600). Unrailed!: [procedural worlds and 5+ biomes](https://www.mobygames.com/game/150532/unrailed/?s=platform). Lovers: [randomised level layouts](https://loversinadangerousspacetime.fandom.com/wiki/Lovers_in_a_Dangerous_Spacetime_Wiki) |
| **Score tiers on fixed levels** | The bar, not the map | Overcooked! 2: three stars per kitchen, plus [New Game+ adding a fourth star](https://www.team17.com/?p=36192). Moving Out 2: [five objectives per level](https://press-start.com.au/guides/2023/08/15/moving-out-2-trophy-guide/amp/) including Pro times and side goals |
| **Endless / survival modes** | Length and pressure | Unrailed!: [endless mode](https://unrailed-wiki.com/page/Game_Modes) with distance milestones. Overcooked: [survival and practice modes](https://store.steampowered.com/app/1243830/_/) |
| **New content drops** | Fresh patterns to learn | Overcooked! 2: a run of free seasonal updates, e.g. [Kevin's Christmas Cracker](https://www.team17.com/?p=36192) (new kitchens, recipes, chefs) and Spring Festival |

In your model a fifth engine becomes the main one: **the team itself**. Swapping even one player changes who covers which station, so the same level becomes a new coordination problem. Ghost Town Games noted fixed teams drift into [shorthand and familiar roles](https://co-optimus.com/interview/1838/page/1/indie-ana-co-op-and-the-overcooked-interview.html); session-hopping resets that every time, which is a replay source the fixed-party games above cannot offer. The cost is that every round starts with strangers who share no shorthand, so the game has to supply it (see *Designing for strangers*).

**Watch-outs.** Fixed levels exhaust fastest once three-starred, so they need either a harder tier or new drops. Random layouts help only if they create new *coordination* problems, not just new scenery; a player-sentiment summary of Lovers, for example, flags [repetitiveness and minimal progression](https://vaporlens.app/app/252110/lovers_in_a_dangerous_spacetime.md) as its main weakness despite randomised maps.

### What upgrade path do players get, and what makes them feel they achieved something?

**Suggested answer.** *Progress belongs to the player; power belongs to the session. Inside a session, the four players share upgrades that help them survive the run. Across sessions, each player carries a profile into whatever party they join next: unlocked characters and cosmetics, mastery badges for the jobs they have learned, and a visible record of being a good teammate. Nothing a player earns should make them need their next team any less.*

**Why that works.** In SDT terms, achievement is felt *competence*. Sailer et al.'s experiment found that leaderboards, badges and performance graphs raised [competence need satisfaction](https://opus.bibliothek.uni-augsburg.de/opus4/files/109059/109059.pdf), while teammates and meaningful stories fed relatedness. Juul's failure argument adds that a star rating feels earned only because the team could have missed it. Koster's point applies here too: the best upgrades add a new pattern to master (a conveyor, a new wagon), not just a bigger number.

| Progress layer | Timescale | What it rewards | Examples |
| --- | --- | --- | --- |
| **In-run upgrades** | Minutes, one session | Smart team decisions under pressure | Unrailed!: spend bolts on [10+ upgradable wagons](https://www.mobygames.com/game/150532/unrailed/?s=platform). PlateUp!: buy and place new equipment between days, chaining appliances into [automated kitchens](https://rawg.io/games/plateup). Lovers: throw gems into stations; gems are [lost at campaign end](https://codesapp.netlify.app/lovers-in-a-dangerous-spacetime-gems) |
| **Mastery ratings** | Per level, replayable | Execution and coordination | Overcooked! 2: 1–3 stars, fourth star in [New Game+](https://www.team17.com/?p=36192). Moving Out 2: stars from main and optional objectives raise the team's [F.A.R.T. rank, which unlocks levels](https://twinfinite.net/?p=973015) |
| **Permanent meta-unlocks** | Weeks | Long-term commitment | PlateUp!: survive 15 days to unlock a new franchise and carry [unlocks and upgrades](https://store.epicgames.com/p/plateup-a99631) to the next location. Lovers: rescuing critters raises rank, which [permanently adds a second gem slot](https://codesapp.netlify.app/lovers-in-a-dangerous-spacetime-gems) and unlocks ships |
| **Discovery and identity** | Any time | Curiosity, self-expression | Overcooked! 2: hidden [Kevin levels unlocked by star or combo targets](https://gamerant.com/overcooked-2-how-to-unlock-all-the-kevin-levels/). Moving Out 2: crates unlock new movers, arcade carts unlock [bonus arcade levels](https://www.powerpyx.com/?p=209420). PlateUp!: an HQ to [view achievements and customise characters](https://www.microsoft.com/store/apps/9P2HHT3VS7MP) |

**Design principles for your own upgrade path.**

1. **Upgrade the team inside a session; reward the player across sessions.** Shared in-run upgrades keep the interdependence that drives enjoyment (Depping & Mandryk). Persistent rewards should be cosmetic, expressive or about cooperation, so a veteran joining a new party does not turn the game into parallel play.
2. **Make the next goal visible before the attempt.** Reviewers criticised Moving Out 2 for revealing bonus objectives [only after a stage's first playthrough](https://nintendolife.com/reviews/nintendo-switch/moving-out-2); Zagal's lesson is that players must be able to trace payoffs to their decisions.
3. **Offer an easier route without removing the badge.** Overcooked! All You Can Eat's [Assist Mode](https://steamdb.info/patchnotes/6406880) extends timers and boosts scores; Moving Out 2 still awards trophies [with Assist Mode on](https://www.powerpyx.com/moving-out-2-trophy-guide-roadmap). In mixed sessions this keeps new and veteran players in the same game.
4. **Let permanent unlocks widen choice, not just raise numbers.** PlateUp!'s unlocks change what a team can build; that is new autonomy and a new pattern, both of which outlast a stat bonus.
5. **Reward cooperation itself.** Achievement can come from *how* someone played with others, not just scores: Overwatch's endorsements let players reward [good teammates, with levels that rise and fall](https://kotaku.com/blizzard-says-overwatch-toxicity-is-down-40-percent-1833506700).

### How do you give players a sense of community beyond the closed party?

**Suggested answer.** *The community is the player base itself, because every session mixes people. The design job is to make those encounters add up: let players find good teammates again, make good teamwork visible, and give everyone the same shared moment, such as a weekly kitchen or seasonal event that every session plays.*

**Why that works.** Steinkuehler & Williams argue online games can act as ["third places"](https://academic.oup.com/jcmc/article/11/4/885/4617703) for informal sociability, building *bridging* social capital: wide, light ties to people unlike you, [rather than deep emotional support](https://www.sciencedaily.com/releases/2006/08/060818014551.htm). Your session model is a bridging machine by design: a stream of light ties across sessions, with occasional deeper bonds when people choose to play together again. Because strangers share the kitchen, Depping et al.'s finding that toxicity strongly erodes in-game bonds becomes a core design constraint, not an edge case.

Community can be layered in rings outward from the party:

| Ring | Mechanism | Who does it |
| --- | --- | --- |
| **Wider play circle** | Online and cross-platform play, mixed local + online parties | Overcooked! 2's update let [two local players team up with or against two others online](https://www.team17.com/overcooked-2-kevins-christmas-cracker-free-update-available-now); All You Can Eat added [cross-play for every kitchen](https://steamdb.info/patchnotes/6406880) |
| **Rival teams** | Team-vs-team modes | Unrailed!: [2v2 Versus](https://unrailed-wiki.com/page/Game_Modes); Overcooked! 2 versus play |
| **Shared challenges** | Same seed or same event for everyone | Unrailed! encodes mode and difficulty in [shareable seeds](https://unrailed-wiki.com/page/Game_Modes); Overcooked! 2's free seasonal kitchens launched for all players at once ([Moon Harvest](https://www.trueachievements.com/n43408/overcooked-2-new-update), [Sun's Out Buns Out](https://destructoid.com/overcooked-2-is-back-on-the-menu-with-five-free-suns-out-buns-out-levels)) |
| **Audience in the loop** | Viewers act inside the game | PlateUp!'s Twitch integration lets viewers [visit the restaurant and vote on events](https://steamcommunity.com/app/1599600/discussions/0/3464976518707047461); Overcooked! All You Can Eat ran a [Twitch Rivals showdown with viewer drops](https://www.team17.com/news/overcooked-all-you-can-eat-twitch-rivals) |
| **Community spaces** | Hubs outside the game | PlateUp!'s official Discord lists about [50,000 members](https://discord.com/game/plateup-1124351820576342026) |

**On leaderboards: use them, but shape them.** The evidence is mixed rather than simply positive:

- A high placement raised players' sense of competence, and a low placement [did not reduce it](https://Www.Gwern.net/doc/psychology/2018-velez.pdf); neither affected autonomy (Velez et al., 2018).
- High ranks can breed [complacency, with players choosing easy ways to hold position](https://emerald.com/insight/content/doi/10.1108/INTR-12-2021-0897/full/pdf) (Na & Han).
- In a classroom study, *relative* leaderboards showing nearby competitors led to [higher engagement than full rankings](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf).

So for your model: **skip per-party rankings** (parties don't persist). If you rank at all, use a **shared weekly kitchen** where each session's score is credited to all four players, show **near neighbours** rather than the global top 100, and reset it each week. Put more weight on **cooperative recognition** (endorsements, "played together again") than on skill rank, since rank comparison among strangers invites blame.

**A note on what I could not confirm.** I did not find a reliable source on whether Overcooked! 2 or Moving Out ship global score leaderboards, so neither is claimed above.

### Designing for strangers

Strangers can become a real team through play, but only if the game hands them what friends bring with them: trust, a shared language, and a reason to be kind.

1. **Let interdependence do the introductions.** In Depping et al.'s experiment, a game built on risk and interdependence [built trust between strangers better than a social icebreaker](https://www.aminer.org/pub/58437789ac44360f1084377c/trust-me-social-games-are-better-than-social-icebreakers-at-building-trust), and the authors conclude play creates genuine bonds rather than weaker copies of conversation. For you: the very first round should need everyone, early.
2. **Give every player a voice without a microphone.** Apex Legends' context-sensitive pings let strangers [coordinate in complete silence](https://pcgamer.com/apex-legends-review); Respawn tuned them by testing with [voice chat disabled and fake names](https://www.gamesradar.com/respawn-used-fake-names-and-disabled-voice-chat-to-test-apex-legends-amazing-ping-system) to mimic random teammates. A chaos-kitchen equivalent: ping an ingredient or station, "I've got this", "need hands here", "thanks". Toups et al. call these explicit communication mechanics. Overcooked! 2 went part of the way with emotes.
3. **Reward good teammates, publicly.** Blizzard reported that Overwatch's endorsement system, together with Looking for Group, brought a [40% drop in matches with disruptive behaviour](https://www.pcgamer.com/overwatchs-endorsement-system-has-cut-disruptive-behavior-by-40-percent), with 50–70% of players handing out endorsements. Endorsement levels fall if you stop earning them, which Blizzard framed as a path to redemption. Treat these as company-reported figures, not peer-reviewed results.
4. **Make finding people again a feature.** Journey paired anonymous strangers and [left it to players whether to stay together or walk away](https://adventuregamers.com/article/designing_journey). Your equivalent is the end-of-session moment: "play again with this group", follow a teammate, or endorse them.
5. **Design for mixed parties of friends and strangers.** Journey's team capped co-op at two partly to avoid an ["us versus them" split that leaves some players out](https://adventuregamers.com/article/designing_journey). With two friends plus two strangers that risk is real: friends on voice can quietly exclude the others. Counter it by making the non-verbal channel the shared default and by spreading stations so friends don't automatically pair up (my suggestion, untested).
6. **Keep blame out of the kitchen.** Score the team, not individuals, during play. The 2025 casual co-op study found players judged teammates by [comparison and cooperative attitude](https://arxiv.org/pdf/2508.19230) rather than raw output, so attitude is what strangers will notice.

## References

**Peer-reviewed studies and frameworks**

- Beznosyk, Quax, Coninx & Lamotte (2012). [The Influence of Cooperative Game Design Patterns for Remote Play on Player Experience](https://documentserver.uhasselt.be/bitstream/1942/13935/1/APCHI%20p11.pdf). APCHI '12.
- Beznosyk, Quax, Lamotte & Coninx (2012). [The Effect of Closely-coupled Interaction on Player Experience in Casual Games](https://documentserver.uhasselt.be/handle/1942/14230). ICEC 2012.
- Depping & Mandryk (2017). [Cooperation and Interdependence: How Multiplayer Games Increase Social Closeness](https://bibtex.github.io/CHI-PLAY-2017-DeppingM.html). CHI PLAY '17.
- Depping, Johanson & Mandryk (2018). [Designing for Friendship: Modeling Properties of Play, In-Game Social Capital, and Psychological Well-being](https://researchgate.net/profile/Colby-Johanson/publication/328549813_Designing_for_Friendship_Modeling_Properties_of_Play_In-Game_Social_Capital_and_Psychological_Well-being/links/5bfdde13a6fdcc35428c9c9a/Designing-for-Friendship-Modeling-Properties-of-Play-In-Game-Social-Capital-and-Psychological-Well-being.pdf). CHI PLAY '18.
- Harris, Hancock & Scott (2016). [Leveraging Asymmetries in Multiplayer Games](https://uwaterloo.ca/touchlab/references/leveraging-asymmetries-multiplayer-games-investigating). CHI PLAY '16.
- Harris & Hancock (2019). [To Asymmetry and Beyond!](https://uwaterloo.ca/touchlab/references/asymmetry-and-beyond-improving-social-connectedness) CHI '19.
- Pais et al. (2024). [A Living Framework for Understanding Cooperative Games](https://publikationen.bibliothek.kit.edu/1000171103/152952006). CHI '24.
- Rocha, Mascarenhas & Prada (2008). [Game Mechanics for Cooperative Games](https://gaips.inesc-id.pt/component/gaips/publications/showPublication/3/87). ZON Digital Games 2008.
- Ryan, Rigby & Przybylski (2006). [The Motivational Pull of Video Games: A Self-Determination Theory Approach](https://www.rochester.edu/warner/lida/wp-content/uploads/2022/11/02bfe513dd59366750000000.pdf). Motivation and Emotion 30.
- Seif El-Nasr et al. (2010). [Understanding and Evaluating Cooperative Games](https://doi.org/10.1145/1753326.1753363). CHI '10. Pattern and metric list via [University of Rochester lecture slides](https://www.cs.rochester.edu/courses/112/spring2013/15Gaming.pdf) and [Game Developer summary](https://gamedeveloper.com/business/ready-player-two-co-op-is-a-new-big-thing-).
- Sykownik, Emmerich & Masuch (2018). [Exploring Patterns of Shared Control in Digital Multiplayer Games](https://unpaywall.org/10.1007%2F978-3-319-76270-8_57). ACE 2017.
- Toups et al. (2014). [A Framework for Cooperative Communication Game Mechanics from Grounded Theory](https://www.bibsonomy.org/bibtex/1e843d266927bbd53856ddfb26100cb1c). CHI PLAY '14.
- Wardrip-Fruin, Mateas, Dow & Sali (2009). [Agency Reconsidered](https://www.cs.uky.edu/~sgware/reading/papers/wardripfruin2009agency.pdf). DiGRA 2009.
- Zagal, Rick & Hsi (2006). [Collaborative Games: Lessons Learned from Board Games](https://ideas.repec.org/a/sae/simgam/v37y2006i1p24-40.html). Simulation & Gaming 37(1). Lessons summarised via [ECGBL paper](https://papers.academic-conferences.org/index.php/ecgbl/article/download/1461/1704); the original PDF was not reachable.
- Casual co-op teammate study (2025). [Beyond Competitive Gaming](https://arxiv.org/pdf/2508.19230). arXiv preprint.

**Books and design theory**

- Juul, J. (2013). *The Art of Failure: An Essay on the Pain of Playing Video Games*. MIT Press. [Publisher page](https://jesperjuul.net/artoffailure/about.html).
- Lazzaro, N. (2008). The Four Fun Keys. In *Game Usability*, ch. 20. [Chapter PDF](https://edisciplinas.usp.br/pluginfile.php/7739573/mod_resource/content/1/Game_Usability_2008_cap20_Nicole_Lazzaro.pdf).
- Murray, J. (1997). *Hamlet on the Holodeck*. MIT Press.
- Hunicke, LeBlanc & Zubek (2004). MDA: A Formal Approach to Game Design and Game Research. AAAI Workshop.

**Developer interviews**

- Ghost Town Games: [Develop post-mortem (MCV)](https://mcvuk.com/the-develop-post-mortem-overcooked/), [Co-Optimus](https://co-optimus.com/interview/1838/page/1/indie-ana-co-op-and-the-overcooked-interview.html), [Push Square](https://www.pushsquare.com/news/2018/08/interview_chewing_the_fat_with_overcooked_2_developer_ghost_town_games), [Nintendo Life](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked), [Play UK interview](https://www.pressreader.com/australia/play-uk-1/20210921/284485756649452), [Overcooked (Wikipedia)](https://en.wikipedia.org/wiki/Overcooked).

**Added for the chaos-management deep dive**

- Juul, J. (2002). [The Open and the Closed: Games of Emergence and Games of Progression](https://jesperjuul.net/text/openandtheclosed.html). CGDC Conference, Tampere.
- Koster, R. (2004). *A Theory of Fun for Game Design*. Paraglyph Press. [Original keynote slides](https://www.raphkoster.com/gaming/atof/theoryoffun.pdf).
- Sailer, Hense, Mayr & Mandl (2017). [How gamification motivates](https://opus.bibliothek.uni-augsburg.de/opus4/files/109059/109059.pdf). Computers in Human Behavior.
- Steinkuehler & Williams (2006). [Where Everybody Knows Your (Screen) Name: Online Games as "Third Places"](https://academic.oup.com/jcmc/article/11/4/885/4617703). Journal of Computer-Mediated Communication 11(4).
- Velez et al. (2018). [Leaderboards, social comparison and need satisfaction](https://Www.Gwern.net/doc/psychology/2018-velez.pdf).
- Na & Han. [Leaderboard positions and motivation](https://emerald.com/insight/content/doi/10.1108/INTR-12-2021-0897/full/pdf). Internet Research.
- [Absolute vs relative leaderboards study](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf). University of Hong Kong.
- Game facts: [PlateUp! (Steam)](https://store.steampowered.com/app/1599600), [PlateUp! Twitch setup](https://steamcommunity.com/app/1599600/discussions/0/3464976518707047461), [Unrailed! game modes wiki](https://unrailed-wiki.com/page/Game_Modes), [Overcooked! 2 FAQ (Team17)](https://www.team17.com/?p=36192), [Overcooked! All You Can Eat patch notes](https://steamdb.info/patchnotes/6406880), [Moving Out 2 trophy guide](https://www.powerpyx.com/moving-out-2-trophy-guide-roadmap), [Lovers gem guide](https://codesapp.netlify.app/lovers-in-a-dangerous-spacetime-gems).

**Added for the session model and stranger play**

- Depping, Mandryk, Johanson, Bowey & Thomson (2016). [Trust Me: Social Games Are Better Than Social Icebreakers at Building Trust](https://archive.cps-vo.org/node/35258). CHI PLAY '16.
- Cairns, Cox, Day, Martin & Perryman (2013). [Three experiments on social setting and immersion in digital games](https://www-users.york.ac.uk/~pc530/pubs/Cairns_IJHCS2013.pdf). International Journal of Human-Computer Studies.
- Hudson & Cairns. [Two studies on winning, losing and social presence in team games](https://www-users.york.ac.uk/~pc530/pubs/Hudson_CIHB.pdf). Computers in Human Behavior.
- Gajadhar, de Kort & IJsselsteijn (2008). [Shared Fun Is Doubled Fun: Player Enjoyment as a Function of Social Setting](https://link.springer.com/chapter/10.1007/978-3-540-88322-7_11). Fun and Games 2008.
- Industry reports: [Overwatch endorsements (PC Gamer)](https://www.pcgamer.com/overwatchs-endorsement-system-has-cut-disruptive-behavior-by-40-percent), [Overwatch endorsements (Kotaku)](https://kotaku.com/blizzard-says-overwatch-toxicity-is-down-40-percent-1833506700), [Apex Legends pings tested without voice (GamesRadar)](https://www.gamesradar.com/respawn-used-fake-names-and-disabled-voice-chat-to-test-apex-legends-amazing-ping-system), [Apex Legends review (PC Gamer)](https://pcgamer.com/apex-legends-review), [Designing Journey, GDC 2013 (Adventure Gamers)](https://adventuregamers.com/article/designing_journey).
