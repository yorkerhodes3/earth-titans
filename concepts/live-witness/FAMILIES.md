# Who is related in the Meridian?

**Instructor's casting note · 26 December 2026 · fictional, not a population estimate.** [Role book](roles.json) · [Witness exercise](CONCEPT-IDEA.md#role-packets) · [Corpus design](../offline-dialogue/CONCEPT-IDEA.md#family-variation)

## What the original cards say

The first draft deliberately paired officials with people affected by their decisions. It gave the class a reason to ask whether two speakers were independent. It was **not** meant to imply the island is governed by one extended family. The repeated device makes kinship almost inevitable: **31 of 33** people have at least one named relative, including **seven of the eight delegates**. None of the eight delegates are linked to one another. The problem is not too few relationships but too few independent voices in a cast selected for professional roles.

Count each reciprocal relationship once, including marriage. Offstage relatives in biographies, numbered copies of walkers, and dogs do not count. A surname is an index for the reader, **not** the rule the simulation uses to establish kinship.

| Original surname | People on the cards (age) | Relationship and connection to the story | Direct ties |
|---|---|---|---:|
| Aran | Leto (55), Ida (48) | Health Convenor and younger sister, kitchen runner | 1 |
| Cal | Verena (51) | Development Banker; no relative in this cast | 0 |
| Dar | Vesa (50), Mara (46) | Olive seller and younger sister, dog walker | 1 |
| Fen | Eda (30), Jules (33) | Noticeboard clerk and older brother, dog walker | 1 |
| Iven | Tali (23), Sol (37) | Repair apprentice and older brother, pump mechanic | 1 |
| Mir | Oren (66), Sela (64) | Married couple; disagree about predictability versus appeal | 1 |
| Neri | Ivo (42), Felix (39), Teo (10) | Ivo and Felix are brothers; Teo is Ivo's son and Felix's nephew | 3 |
| Orr | Auden (58) | Ceremonial reader; no relative in this cast. **Orr is not Orri.** | 0 |
| Orri | Mera (49), Sima (44) | Granary clerk and younger sister, Food Commissioner | 1 |
| Pell | Marius (60), Dena (54) | Executive Governor and younger sister, school buyer | 1 |
| Rell | Davin (52), Eni (26) | Freight Integrator and adult daughter, courier | 1 |
| Sen | Daro (48), Liv (44) | Jar maker and younger sister, dog walker | 1 |
| Sorn | Bel (56), Ada (32), Piero (35), Nia (9) | Bel is Ada's mother and Nia's grandmother. Ada and Piero are spouses and each is a parent of Nia. No separate Bel–Piero entry. | 5 |
| Tal | Cassia (47), Rin (42) | Island Premier and standpipe steward are cousins | 1 |
| Vale | Neron (46), Cera (40) | Trade Convenor and younger sister, quay steward | 1 |
| Venn | Ilyra (43), Bo (39) | Compute Chair and younger brother, clinic technician | 1 |

**Reconciliation:** 16 distinct surnames = 12 pairs, one trio, one group of four and two singletons. That makes **14 multi-person families**, **21 possible same-surname pairs**, but **20 explicit ties** (40 directional entries). The one-pair difference is the implied Sorn in-law connection. An empty `kin` map says nobody else in this exercise is named as a relative, not that the character has no family. Names like Teo and Liv also occur in the service cohort: match by role ID and actor context, never by first name alone.

## A plausible range for this particular cast

Use **5–12 direct ties** for ordinary rehearsals. This is a transparent story-design range, not a confidence interval, a claim about Republican Rome, or an empirical corruption rate. The island is fictional and the 33 roles are not a sample of residents. The [UN household composition study](https://digitallibrary.un.org/record/3908064) concerns living arrangements. [Pew's proximity survey](https://www.pewresearch.org/short-reads/2022/05/18/more-than-half-of-americans-live-within-an-hour-of-extended-family/) asks whether U.S. adults live near relatives. Neither estimates how often an official's relative would be selected as a witness at this hearing. The bounds below come from game constraints and an explicit limit on overlapping interests.

| Treatment | Direct ties | People with a named relative | Distinct surnames | Delegates with a relative here |
|---|---:|---:|---:|---:|
| Low: visiting delegations, three local households | 5 | 7 | 29 | 0 |
| Starting rehearsal, seed 3181 | 8 | 10 | 27 | 1 |
| High: locally recruited port | 12 | 18 | 23 | 2 |
| Original: exceptional conflict-of-interest exercise | 20 | 31 | 16 | 7 |

- **Low is a floor, not a target of zero.** The [walking households](../../docs/town.js) already establish Ada–Piero and both parent–Nia links, Ivo–Teo, and Oren–Sela. Those five ties among seven people stay together even if an actor is not currently visible.
- **High adds seven.** Allow at most two delegate-to-nondelegate ties out of seven possible, at most three independent civilian pairs out of Fen, Iven, Sen and Dar, and at most one extended household joining either Bel or Felix to two relatives. That is `5 + 2 + 3 + 2 = 12`. Six or more delegates still have no named relative here; the cast can include three generations. Treat these caps as hypotheses about recruitment. A remote delegation and a family-run harbor deserve different tests.
- **Eight is a starting point, not a population mean.** Adding an uncle or grandmother creates two direct links but only one new related person. Eight links can therefore involve 10 or 13 people, depending on the seed. At seed 3181 the additional links are Leto–Ida and Felix–Ivo/Teo. The surnames shared in this particular run are Aran, Mir, Neri and Sorn. Sima Varo and Mera Orri are independent here.
- **What varies:** which of the original, age-compatible connections remain. Separating a family changes names and relevant memories, goals and limits on both sides, using [alternate biographies](family-variants.json). It does not invent arbitrary pairings, move a child to another household, alter the person's political position or confer access. Real kin can have different names and unrelated people can share one. This edition does not use surname coincidences as evidence.

## A five-minute instructor comparison

With Node 20+ at the repository root, `node tools\family-cast.js authored` prints the original instructor roster. `node tools\family-cast.js 8 3181` prints the starting rehearsal. Use any integer from 5 through 12 and a family seed from 1 through 999999. Keep the full roster with the instructor. For an individual reader, print only the limited packet:

```powershell
node tools\witness-packet.js granary-clerk open 25 5 16
node tools\witness-packet.js granary-clerk open 25 6 16
```

The last two arguments are the desired tie count and family seed. At seed 16 the sixth tie alone makes Mera and Sima sisters. Ask the same question twice: **“Do two public lots prove the school ate?”** Mera can acknowledge her sister in the second version only. Both versions have the same two arrivals and neither has a school receipt. Ask the room to separate **trust in the speaker**, **independence of the source**, and **what the record proves**. Being unrelated does not turn two readings of the same record into independent evidence.

Before calling this realistic for a particular seminar, ask students to explain who recruited the delegation and the witnesses. Choose the range before inspecting the results. Record the number of related *speakers actually heard* as well as the roster total. If the decision only reverses when almost everyone is kin, report that as sensitivity to casting, not evidence of how politics works in a real port.

## Whose voices count?

**Nia and Teo are in the cast and in the city.** They already play, talk and giggle. The earlier exclusion was from an unrestricted interview endpoint, not from the consequences of decisions. They have no ledger or vote, and the pilot does not need recordings of real children. A child can still expose a burden an office misses: Nia asks, “If I come back later, do I have to start at the end?” Teo asks, “If I miss the bell, where can I find out what they said?” Let an adult seat answer and identify the evidence it lacks. Use these as optional authored questions in review, not testimony that a specific deprivation occurred. They do not require a live model or a student's microphone.

**Auden Orr is the fictional voice of procedure.** Think of a town crier or a neutral moderator who puts the motion and hands the floor back. Auden is not the rotating student clerk, a ninth delegation, an adjudicator, or the person behind Archel's recorded voice. The role is optional: a student can read the motion instead. Keep the official motion, vote, settlement and halt wording faithful to the record. The transition need not be one fixed speech. Vary a neutral follow-up such as “Which part of that answer can we check?” Let a human improvise a clarification, or later trial reviewed paraphrases alongside the original. Do not let the reader change a premise, infer consensus, decide who is entitled to speak, or cast a vote.
