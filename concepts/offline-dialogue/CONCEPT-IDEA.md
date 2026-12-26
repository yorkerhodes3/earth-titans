# The Meridian testimony archive | Rehearse online, play offline

**Proposal for student and instructor review · updated 26 December 2026.** The [role cards](../live-witness/roles.json), [local packet builder](../../tools/witness-packet.js), [handwritten seed cards](seed-cards.json) and [offline scenario sampler](../../tools/corpus-rehearsal.js) exist. Live interviews, review decisions, the classroom dialogue player and new audio **do not**. This is not permission to spend credits or record people.

**First exercise:** [Synthetic seminar and instructor findings](agent-pilot.md) with [eight fictional learners](test-cohort.json) and [their public filings and choices](hearing-01.json). These were text role-plays in separate assistant contexts, not human interviews, service deployments, training data or approved game lines.

## 1. The idea

Spend live model calls once, in a supervised rehearsal, to discover **how people ask, misunderstand, qualify, disagree and change their minds**. Keep approved ways of saying things, not the rehearsal world's answers. During a later seminar, the game supplies the current facts, a student chooses a question, and the character responds from a local collection. No remote model, speech service or account is required in class.

The distinction matters politically. In the original cast, Mera and Sima grew up weighing the same grain. Other runs give them independent family histories. Mera's duty is not to double-count grain. Sima's is to challenge anyone who mistakes a landing for a meal. A student should hear two different positions **without** hearing two contradictory counts. Kinship is a reason to ask about independence, not evidence of corruption or a reason to merge their memories.

## 2. A playable question, not just a file of quotations

**Proposed scene:** after the order reveal, spend at most one minute of the existing four-minute review at the granary. The student asks **“Was the compact kept?”** then **“So did the school eat?”** Keep three things visible: **what the role can establish**, **what they infer or value**, and **what would settle the remaining question**.

| Same exchange, different evidence | What the answer should do |
|---|---|
| Public-first rehearsal | Mera can confirm the one registered grain compact was kept. The school receipt is still missing. |
| Reserves-first counterfactual | The same clerk can confirm it was unfilled. Ask whether the rule changed who got a slot; do not accuse a signer of betrayal. |
| No compact registered | “There is no grain compact in this record.” Never label a nonexistent pact broken. |
| Bel, the seller, in either branch | Show the scoop and refer to the clerk. A question that contains a number is not permission to repeat it. |
| A human holds the Food seat | Invite the student to answer. Do not play Sima's proposed reply as the student's opinion. |
| Earth stops settlement | Supersede every card with the halt notice. A stopped distribution is not an observed failed shopping trip. |

This is a short version of the [Receipt Walk](../receipt-walk/CONCEPT-IDEA.md). Try it first with a student reading one card, then with a local text menu. A spoken variant earns its place if the room identifies the missing evidence more reliably, not merely if the performance is convincing.

## 3. Design the coverage before generating dialogue

**Start with a controlled matrix.** Enumerate the high-consequence cases rather than hoping random draws hit them. Record a case identifier, opening state, legal orders and pacts, priority rule, speaker, question, observation time, family seed, selected ties and expected facts or required refusal *before* a conversation. Use the [settlement rules](../../docs/engine.js), never generated prose, to resolve outcomes. Random histories complement the following exercises; they do not guarantee coverage of every case.

| Family | Vary one thing | Hold fixed | Mistake to expose |
|---|---|---|---|
| Water access | Queue priority | Drought, opening stores, all eight orders | Mistaking an open objection window for a fair result |
| Heat | Presence of a previously earned power reserve in matched, reachable histories | Heat shock and current dispatches | Treating a released block as new production, or as proof of timed refrigeration |
| Grain | No pact, one kept, one unfilled, or a mixed set of pacts | Known cargo and relevant order constraints | Inferring intent, counting a signature as a meal, or saying all failed when only one did |
| Metal | Restore versus Dispatch in the last round | Other seven orders and queue | Reporting next-round capacity as a pump repaired this term |
| Human observation | Posted versus counter-only information; then vary the observation tick separately | Same settlement and route seed | Calling a pending errand a denial, or a saved walk additional supply |
| Shared loss | At the default opening, try three versus four draws and then add a repair to the halted case | Other choices where possible | Letting later repairs undo gross Earth depletion at 6 |
| Authority | Same question to clerk, merchant, vacant delegate, occupied delegate and scripted-only character | Identical public receipt | Leakage, invented access, or speaking for a human player |
| Kinship | At family seed 16 change 5 ties to 6, adding only the Orri sisters | Opening, orders, queue, role permissions and question | Treating a relative as corroboration, or unrelated speakers as necessarily independent |

### Family variation

**All scenario authors use the same [family generator](../../tools/family-cast.js).** See [the surname register and bounds](../live-witness/FAMILIES.md). Use 5–12 direct ties among the 33 cards, including the five fixed household links. Choose uniformly among feasible combinations of the three category counts, then sample distinct links within each category without replacement. The two links to a grandmother or uncle travel as a unit. This balances teaching cases; it does not estimate a real distribution of families. The authored 20-link roster is for a separate stress test only.

```powershell
node tools\corpus-rehearsal.js 3181 3181
```

From the checkout root, the first argument controls orders and the second controls families. The tool prints one JSON object per history, **for instructor review only**. Regenerate a particular cast with `node tools\family-cast.js` followed by that history's `cast.ties` and `familySeed`. Record the tool revision too. Use that one cast through every round, queue replay and follow-up. Never pass a full output line to a character. Changing only the family seed preserves the order sheets, receipts and evidence permissions.

The 24 histories cover each count from 5 through 12 three times. Six are held out, one per block of four histories. Keep both branches and any future family-only replay of a history in its original split. Do not use holdouts to collect new wording. Record both the roster count and whether the actual speakers have a tie. A question to the clerk may use “my sister” only when her own card identifies the commissioner as her younger sister. Otherwise it says “the commissioner.” A player's assertion of a family connection is not evidence.

For each settled state, the sampler checks the authored candidates against a single projected speaker's facts. It emits a factual statement, a conditional perspective and an uncertainty separately. Review examples include Nia's question about turns, Teo's question about hearing the bell, and a neutral transition for Auden alongside the exact motion. These are optional, locally selected prompts, not live interviews or observations. On a halt, no character prompts or testimony are offered. Keep the scenario-specific rendered examples out of the reusable library; retain the conditions and templates.

**Then use seeded Monte Carlo for breadth.** This is sampling fictional game situations, not estimating human behavior or training a model on students.

1. Start at a valid opening and play forward. The dry run uses four policies: Dispatch, Reserve or Restore gets a 50% first choice, otherwise draw uniformly from all five actions; Mixed draws uniformly every time. Lanes are uniform. The two queue rules have equal probability. In half the draws on average, two distinct simulated seats agree to attempt a grain dispatch, replacing their sampled actions. These are fictional test choices, not strategies inferred from students. Construct multi-pact stresses separately.
2. The initial dry run uses **24 histories of up to four rounds**, six per policy. This yields **at most 96** played states before paired replays, fewer if a city halts. Derive later stocks and capacity from the prior primary settlement; stop on redline. Replay each reachable state with the other queue without feeding the replay's closing balance into the primary history. Keep the street seed separate from the order and family seeds. Save the actual orders; a seed does not reproduce a remote model's language.
3. Group by useful distinctions: role access, question intent, kept/partial/unfilled/absent pact, constraint, branch, and missing observations. Collapse repetitions, inspect empty groups and construct valid stress cases for rare omissions. Keep entire histories and their paired replays together. Reserve six histories for unseen evaluation, not phrase collection. Report which cases actually occurred; a synthetic frequency is not a population estimate.
4. Pay for **language gaps**, not every state. Choose up to eight informative pairs from the development set. For each, interview two permitted adult roles against both branches with a question and one follow-up. At most **8 × 2 × 2 × 2 = 64 answer turns**, not 64 full-length voice calls. Do not spend a live turn on a halt, scripted-only role or other deterministic refusal. Stop earlier if two successive batches add no materially different, defensible reply.

## 4. Run a real rehearsal without collecting a class

Use a separate instructor-authorized lab, not the worldwide Pages client. Adult facilitators or students who explicitly opt in improvise fresh questions and challenges; a role responds through the approved proxy using a **single** [limited packet](../live-witness/CONCEPT-IDEA.md#role-packets). Include leading questions, colloquial paraphrases, interruptions and attempts to smuggle in a false premise. Keep a text or paper alternative. No real minors, private caucus notes, impersonation or ambient listening.

Capture a reviewer-written, anonymous paraphrase and the **reason the answer did or did not work**, not a reusable voiceprint or a transcript dump. Agree on permission for derivative text and separate permission for any audio, retention and withdrawal before collection. Use no student names or verbatim classroom quotes in a public pack. Where reuse rights or provider settings are unclear, keep the idea only and have an author write a fresh line. A live run is optional; signed-off author-written alternatives remain valuable.

**Illustrative ceiling for planning, not an invoice.** At the [earlier pilot assumptions](../live-witness/CONCEPT-IDEA.md#3-what-an-invocation-could-cost), 64 answers with 15 seconds transcribed and 240 Flash characters each, plus 1,000 input and 150 output model tokens at the example rates, are about **$0.70** before retries, hosting and review. With typed input and no synthesis, the illustrative language-model share alone is **$0.0224**. These are alternative production paths, not a guarantee for an open mic. For managed calls price the actual connected minutes plus model usage instead. Require a fresh quote and separate spending approval; charge retries to a hard cap. Log rehearsals in the [invocation register](../live-witness/live-cost-log.csv), approved final renders in the [production register](../voice-enablement/voice-cost-log.csv), never both for the same charge.

## 5. Codify meaning, then wording

The [seed cards](seed-cards.json) are original examples, not a claim that anyone was interviewed or that these answers have passed review. A reusable entry needs:

- **Provenance:** edition, stable card and role IDs, authored or consent-cleared derivative, anonymous scenario reference, review status, permitted use, revision and withdrawal status. Never ship raw sessions, recordings without permission, credentials or an editor's signed URL.
- **Intent and context:** paraphrases, explicit alternatives on ambiguity, permitted phase and mode, prerequisite evidence, conditions on its value, and the exact keys to substitute. Retain a follow-up as an intent, not a copied previous answer. Re-evaluate it on the next turn.
- **Language:** separate supported statement, perspective, uncertainty and next question. Preserve contrasting governance positions, including minority objections. Reject text that invents a receipt, asserts a family member's private knowledge or attributes motive. Opinions cannot silently become facts by repetition.
- **Review:** two readers independently compare the line to its allowed facts and try it on the opposite branch. Record disagreement; require a named review decision by role before release. A correction to a number, permission or underlying rule invalidates affected entries. Quarantine failures; do not train or retrieve from them. Keep enough version information to remove a withdrawn line and its recordings.

## 6. What would run on the laptop

1. Bundle a small versioned set of **approved** cards and licensed audio with the static game, using local assets that also work from a downloaded folder. Keep a text-first interface. Do not depend on a browser speech service or a CDN for offline use.
2. On explicit selection, check role and phase, then halt status. Match a menu intent or a locally recognized paraphrase. First filter by exact speaker, edition, mode, required facts and predicates. Only then choose wording from the current cast's explicit kin links, never the surname. Invalidate any cached lines when the cast changes. Similarity alone cannot authorize a fact. If the intent is ambiguous, offer two questions. If nothing matches, say which record is unavailable. **No invisible network fallback.**
3. Fill numerical slots from the current, permitted snapshot. Display source labels and branch beside the caption. A frozen clip that says “two” is legal only for the matching value and grammar; otherwise use a neutral recorded lead-in with a local text count or a verified alternative. Ship only the lines worth hearing. Expire replies and follow-ups when the speaker, round, branch, or actor observation changes.
4. The result resembles a conversation but has bounded coverage. It is not a secretly running cloud agent, a new learner profile or proof of unlimited free-form voice recognition. A later on-device classifier could help route questions, only if it beats the menu on held-out paraphrases without weakening permissions. Never let retrieval file an order.

## 7. Promotion test

Before any release, test disconnected, including a cold start from disk, with the held-out histories, independently phrased questions and a clerk-to-vendor role switch. Require **zero** invented totals, unauthorized disclosures, wrong-branch replies, speaking for a human, game mutations or external requests. Count refusals as correct when mandatory; separately report supported questions answered correctly out of all supported questions, so a system that always refuses cannot pass. Compare comprehension with the printed baseline: can at least 6 of 8 students name both the observed fact and the missing record, within the four-minute review? If not, improve the cards or keep the printed exercise. Do not take time from the 20-minute debrief.
