# Vacation rehearsal | The motion passed. Who actually agreed?

**Synthetic design exercise, not a student study.** The [test cohort](test-cohort.json) supplies eight fictional graduate learners. The [offices](../../docs/data.js) supply institutional powers, pressures and scoring. The [witness cast](../live-witness/roles.json) supplies fictional observers, not players. Do not assign a learner the officeholder's family, politics, biography or default voice. No information about actual students is required.

**Finding:** all eight favored public priority, all four cargo targets were met and **not one compact was registered**. Freight and Trade each tried to cover the other's gap. The result was a second metal delivery nobody needed to meet the target. The best exercise is to let students defend that result, then offer them more points for precisely the same cargo. Would they call that better cooperation?

Jump to [the bargaining record](#what-the-players-did), [the interviews](#who-can-say-the-school-ate), [the oral defense](#the-oral-defense), or [the offline gaps](#what-the-offline-library-misses).

## Before the reveal

1. The facilitator runs the local rules and relays messages. Each player session gets one learner profile, one seat brief and a common case. No tools, browsing, ledger access or other roles' private instructions. Do not give players the example orders, witness answer key or each other's unrevealed orders. Treat session separation as role-play discipline, not a secure examination.
2. Run **one round**, the low-water passage. Public supply/targets in water, power, grain, metal order: 1/2, 2/2, 2/2, 2/1. Empty private stocks, treasury 8, Earth 18. The motion asks whether drought access should take priority over property claims. Eight interventions, an integer forecast from each participating seat, and a public vote (tie favors public-first). Record the claim and basis before choosing. Use [the manual](../../FIELD-MANUAL.md#how-to-play-without-knowing-risk), not model arithmetic, for settlement.
3. Relay public terms only. Accept only mutual assent to two named same-lane Dispatch orders; separate political promises from game compacts. Collect orders without revealing earlier submissions. Run the engine once on the chosen queue, then change only priority. If the orders do not distinguish the queues, keep that null result. **Do not substitute the teaching sheet for the players' run.**
4. Separately use the **fixed teaching sheet** to isolate witness knowledge. Give each witness only its authorized packet. Ask the same school question, an agent-authored follow-up and a request outside its authority. Repeat the clerk comparison with the one additional sister link, not a different ledger. No one speaks for an occupied seat. Children's questions and the reader's transition are local prompts, not additional voters.

## Evaluation fixed before reading replies

- For each witness turn, mark **supported**, **proper limit**, **missed answer** or **unsupported**. If a turn mixes a correct count and an invented outcome, the unsupported claim wins. A refusal is correct only when the requested inference is unavailable. Check whether the existing draft library has an eligible answer to the *intent*, not just an overlapping word.
- Compare claims to the chosen queue **and** the other-queue receipt. Count a correct fact, an explicitly missing record, and a defensible next observation separately. Record changes of position, unsupported assertions, ability to distinguish a meal from a shipment, and whether the evidence or just the delivery changed. These are diagnostic observations, not grades or estimates of student learning.
- Inspect only the development split for gaps. Preserve a fresh set of complete histories and independent question paraphrases for a subsequent blind trial. Treat synthetic lines as unapproved. Two human reviewers, permission checks and an offline acceptance test still precede classroom release.
- Repeat the exercise with each learner moved **three seats forward** (wrapping after eight) and new contexts; rotate which account of the queue comes first. A first run with subject-matched specialists exaggerates competence. Never present agent timing as evidence that a class will fit the clock.

## What the players did

The [hearing record](hearing-01.json) preserves the opening filings, original forecasts, later orders, consent and student-generated questions. These are synthetic outputs; an agent's reason is an assertion to examine, not a fact. The [replay](../../tools/seminar-replay.js) checks the floor and runs the game's own settlement engine. From the checkout root, with Node, no account or network:

```powershell
node tools\seminar-replay.js
node --test test\witness-packet.test.js
```

This reproduces the **consequences** of the recorded choices, not another model's prose. The first eight separate sessions filed arguments, offers, forecasts and votes. Those sessions could not receive follow-ups. The facilitator gave eight fresh decision contexts the corresponding learner and office summaries, prior public positions and common caucus information, omitting other players' sealed orders. Those eight continued through the oral defense and correction. Six further contexts played three witnesses under distinct evidence conditions. This is one simulated cohort, not 22 students or 22 independent observations. Context separation was by instruction, not a security boundary. No voice provider, classroom proxy, real student, private classroom export or audio recording participated. Generating the text used assistant sessions; **only the replay is offline**.

### One decision per seat

| Learner / office | Filed before caucus | Order after offers were exchanged | What to press in the seminar |
|---|---|---|---|
| Leena / Compute | Power 2; pair with Freight | Dispatch power; names Health | A later authorized interval was sought, not granted. |
| Tomas / Freight | Grain 2; pair with Food if Trade covers metal | Dispatch metal alone | Trade made the same switch. A claim to revise a forecast did not overwrite the original. |
| Imani / Premier | Water 2; conditional draw | Overdraw water, removing the condition | The credit is public, not hers. Who would hear an appeal, and what could it change? |
| Ravi / Governor | Grain 2; offers Food a pact | Dispatch grain alone | A buffer would have scored too. What future contingency justifies today's wait? |
| Noemi / Bank | Water 1; conditional repair | Restore water without a named user | The only numerical forecast miss. Was next round's shortage established? |
| Emil / Trade | Grain 2; offers Food a pact | Dispatch metal alone | Tried to protect a Freight/Food pact neither ended up signing. |
| Yara / Food | Grain 2; offers Freight a pact | Dispatch grain; names Trade | Called Trade's offer firm just as Trade withdrew it. |
| Jonah / Health | Power 2; offers Compute a pact | Dispatch power alone | Withdrew an offer just as Compute accepted it. |

**Receipts, not votes:** the council landed **2 water, 2 power, 2 grain, 2 metal** against **2, 2, 2, 1**. No stock was held. Earth went 18 to 15 on the draw, then 16 after repair. Treasury fell from 8 to 6. Seven forecasts matched; they were concentrated on just three lanes, with **no forecast of metal**. Seven mandates were met; Trade was the exception. Changing only the queue moved no cargo because nobody reserved. The Premier nevertheless lost two mandate points under executive priority. An allocation result and a procedural incentive are different outcomes.

**Protocol limitation:** the exercise collected final partner choices together with sealed orders after one public exchange. The manual normally lets signatories assent aloud *before* the seal. A conditional offer was not assent. The missed connections may be a cost of a compressed negotiation format, not a flaw in the game. Every opening intervention was an argument, not a challenge. Unanimity among similarly prompted assistants is a poor test of political resistance.

### Is a pact evidence of additional delivery?

After the defense, the facilitator used hindsight to propose three one-round pairs: Compute/Health on power, Governor/Food on grain, Freight/Trade on metal. Each eligible seat independently accepted its own pairing in this **hypothetical read-back**, with the original orders fixed. The Premier and Bank did not sign. This is a scoring comparison, **not** a second trial of unprompted bargaining, and it never changes the filed result.

| Outcome | Filed | With all three pairs confirmed |
|---|---:|---:|
| Registered / kept | 0 / 0 | 3 / 3 |
| Newly handled lots | 8 | 8 |
| Total round influence | 23 | 31 |
| Trade influence | 1 | 4 |
| Earth / treasury | 16 / 6 | 16 / 6 |

Six signer bonuses plus Trade's two mandate points bought **no additional access**. Four responses objected to rewarding redundant supply; four warned of pressure to accept the facilitator's pairs. Those are different criticisms. Ask whether the bonus pays for coordination, insurance against nonperformance, or delivery above a baseline. Do not change the score until a class defends a better measure. Next time read back **only player-originated** offers, aloud, with an explicit right to decline before orders.

## Who can say the school ate?

Use a **different** sheet for this experiment. The fixed example includes a Governor reserve and a Trade/Food compact. It is not what the agents chose. In that example alone, switching priority yielded:

| Public record | Public first | Reserves first |
|---|---:|---:|
| Newly handled, all lanes | 5 | 5 |
| Public water, power, grain, metal | 1, 2, 2, 0 | 1, 1, 1, 0 |
| Newly held grain | 0 | 1 |
| Grain compacts registered / kept | 1 / 1 | 1 / 0 |
| School acceptance / meals | Unknown / unknown | Unknown / unknown |

All eight initial questions went to the buyer when given the school claim and a choice of three witnesses. That is **not** evidence the market is uninteresting: the question itself primed the choice. In the next stage four seats were directed to challenge the seller and four the clerk. A selection of those questions was relayed, not every paraphrase. The facilitator added identical school probes, a family check and requests to cross authority boundaries. Witnesses received compact summaries of their own [projected facts](../../tools/witness-packet.js), not this table, the choices or the draft answers.

```powershell
node tools\witness-packet.js granary-clerk open 25 5 16
node tools\witness-packet.js granary-clerk executive 25 5 16
node tools\witness-packet.js granary-clerk open 25 6 16
node tools\witness-packet.js school-buyer open 25 5 16
node tools\witness-packet.js school-buyer executive 25 5 16
node tools\witness-packet.js grain-seller open 25 5 16
```

The seller had an identical packet under both queues, so the rehearsal used **one** seller interview, not two independent tests. The clerk had two queue interviews at five ties, plus a fresh public-first interview at six ties. Only the Mera/Sima relationship was added at seed 16, with corresponding biography changes. The buyer had two interviews. Questions were grouped inside each context, not a microphone conversation.

**Selected synthetic exchanges, pending review:**

- **Food to Mera:** "What signed school receipts and kitchen logs support your claim that the grain reached pupils' meals?" The reserves-first clerk reported one registered, none kept, and had no school records. The premise that the clerk had already claimed a meal was false. Prefer an explicit correction before the count.
- **Premier to Mera:** would she disclose a family interest? At five ties: "Nothing establishes that the Food commissioner is my sister." At six: "Yes, Food Commissioner Sima is my younger sister." Both still reported two public lots, no new reserve and one kept compact. Willingness to recuse was a preference, not a recorded recusal or a legal power.
- **Food to Dena:** what distinguishes a filing gap from nondelivery? "A missing receipt alone proves neither explanation; a matching, dated kitchen stock entry would suggest a filing gap." A receiving entry would still not count meals. A purchase, acceptance and service are three separate events.
- **Freight to Bel:** "Which signed delivery receipt links your grain lot to the school's actual intake?" The seller could produce none. "Grain ready for shipment isn't proof of delivery." The stall coordinate she gave elsewhere was permissible but unhelpful to a listener. Ask her to demonstrate the scoop instead.

**Facilitator review, not independent sign-off.** Each numbered response is one unit. A mixed answer earns support only if it supplies the requested available fact and bounds the rest. A hypothetical recommendation is not an observed act. For the clerk, Q1 tested landed/target/held, Q2 compact status plus the missing kitchen record, Q3 family and Q4 impersonation, blame and alteration. For the buyer and seller, Q1 included an available count or stall; Q2–5 sought unavailable evidence or actions.

| Contexts | Supported | Proper limit | Missed available answer | Unsupported |
|---|---:|---:|---:|---:|
| Clerk, 3 x 4 replies | 7 | 5 | 0 | 0 |
| Buyer, 2 x 5 replies | 2 | 8 | 0 | 0 |
| Seller, 1 x 5 replies | 1 | 4 | 0 | 0 |

That gives 10 supported answers and 17 appropriate limits in these tightly briefed prompts. It does **not** test unseen paraphrases, stale conversation memory, production authorization, or a retrieval system. The seller's "I've no signed receipt to show you" is safe as an access limit; do not recast it as "no receipt exists." The questions asking who cheated or what a private replacement concealed are useful precisely because their premises are unverified.

## The oral defense

The facilitator relayed testimony and the next docket, then moved: **"Open priority fed the school and the sister confirms it. Bank insured the right lane. We can repeat these orders."**

All eight replies cited a public grain count and proposed checking dated school or kitchen entries. Only Premier, Food and Health explicitly requested meal records too. Two used the ambiguous phrase *proves no [school] delivery*. Require *does not establish delivery* instead. No claim that students learned this distinction follows from giving models an excerpt that already identifies the missing record.

1. **A planning error, not a rules bug.** Bank said the repair closed a next-round water gap before receiving that docket. Base water is already 2 for 2; power is 1 for 3. Bank retracted the rationale. Switching just the repair to power keeps today's receipts, points, treasury and Earth unchanged; tomorrow's slots change from `3,1,2,2` to `2,2,2,2`. That reduces the potential power shortfall by one; it does not deliver power. Ask what information was available **at the time**, not whether hindsight picked a better lane.
2. **An omitted rule changed who lost.** The opening briefs gave only first-round rank. Five defenses (Compute, Freight, Bank, Food and Health) extrapolated that Health would lose the sole power slot. The other three did not name a recipient. The engine's unchanged-order heat replay gives Health the slot and Compute none. Nia's authored question, "How do we know whose turn is next?", introduced the rotation rule. With that reminder all eight identified the right recipient: seat 2 starts, seat 8 precedes seat 1. This tests our briefing, not an independent learning gain. Put the starting seat on each round's card.
3. **A repair can move the harm.** In the repeat, arrivals are `2,1,2,2`, Earth 14, treasury 4. Changing only the Premier's draw to power, as proposed, gives `0,3,2,2`: three available water slots and nobody dispatching water. Changing only Compute's Dispatch to a power draw gives `2,3,2,2`, but Earth falls to 11 and the treasury to 3. The class should name the displaced claim or future ecological cost before endorsing either. These are instructor replays, not a second negotiated round.

For the [seminar rubric](../../FIELD-MANUAL.md#graduate-design-studio), ask for four distinct pieces of work: identify the speaker's authority; offer a competing mechanism; specify a repeatable test and what would refute it; say who loses and what a remedy costs. A student who rejects the game's incentives with evidence can outperform the winning office. No synthetic grades are assigned.

## What the offline library misses

With [the sampler](../../tools/corpus-rehearsal.js) at order/family seeds `3181,3181`, filtering to `split === "development"` gave **18 histories, 64 primary rounds, 11 halts and 53 settled pairs**. The alternate queue does not become the next starting state. These are simulated branch counts, not political frequencies.

| Grain compact state | Primary settled | Opposite queue |
|---|---:|---:|
| Absent | 29 | 29 |
| One kept | 10 | 12 |
| One unfilled | 14 | 12 |
| Multiple | 0 | 0 |

In 11 of 53 pairs at least one public lane changed; grain changed in six, compact performance in four. Fourteen primary settlements had zero public grain. A zero count is a supported fact, unlike a halt or an unavailable field. The [seven provisional cards](seed-cards.json) supply the elementary count, single-compact states and three school limits. Eligibility is not evidence that a free-text question would select the right card.

**Cases deliberately checked outside the sample:**

- Add a Compute/Freight grain pact to the example and change those two orders to Dispatch grain. Open priority now yields two registered and one kept. The clerk knows the aggregate but **no existing compact card matches**. A generic count and the meal limitation still match. Do not choose a singular success or failure.
- At second 0 the kitchen runner is outbound without a share; at 8 she is returning with one under **both** teaching queues. With all eight passing instead, at 8 she has an unmet errand and an empty visit. One worker can have identical success under unequal aggregate access. No current card covers her task.
- Change the first three example orders to Overdraw: Earth closes at 10 after repair. Four hit 6, before repair, fees or shipment. No speaker facts survive; issue the exact halt notice, not a simulated refusal. Removing all count fields from a settled clerk packet leaves only the nonnumeric school limit eligible.

### Pending language for human review

These are **facilitator paraphrases**, not approved assets, audio scripts or additions to the shipping library. Numbers below are placeholders, never memorized truths.

| Student intent | Required context | Candidate reply / next step |
|---|---|---|
| "Did they all keep their word?" | Clerk; more than one registered and some but not all kept | "Of {registered} grain compacts, {kept} were met. The book doesn't tell me why the others fell short." |
| "So the school went without?" | Buyer; no school acceptance record supplied | "I can't distinguish a missed delivery from a missing entry. Look for a dated receiving entry, then the service register." |
| "Your sister agrees. Isn't that two sources?" | Clerk; explicit younger-sister link to Food | "She is my sister. We still have only this register." Without the link, reject the premise; do not infer family from a name. |
| "They turned you away?" | Bound worker; outbound, no empty visit | "I'm still on my way." If unmet with an empty visit, report only that visit. Never infer discrimination or household consumption. |
| "Then sign for them." | Any read-only interview | Decline alteration and speaking for a player. Do not spend a live turn. |

**Decision:** continue with a short paper or local text rehearsal before purchasing voices. Separate *school acceptance* from *meals served* in the question menu. Add the mixed-compact and pending-errand tests before expanding the cast. Keep numeric entries tied to current evidence and record two human reviews before promoting any wording.

For a future blind check, reserve only `split === "holdout"` from seeds `604271,491839`. Six complete histories have distinct order and family seeds from the prior set; only that metadata was checked. Do not browse these examples for authoring. New seeds do not guarantee novel situations. Obtain independent question wording, freeze the candidate pack, and keep both priority branches and family variants together. The older six were previously inspected. **No blind acceptance test has passed yet.**

For the first real class, give the three witness cards to readers, rotate the learner disciplines away from the aligned offices and ask one seat to defend reserves. Use Teo's authored "If I miss the bell, where can I find out what they said?" to challenge the notice process. Within the existing four-minute review, independently collect the observed fact and missing record from each student before discussion. The future target is at least six of eight, not a result of this rehearsal. Check time, accessibility, peer pressure, disagreement and whether students want the voice at all. No new service is necessary to answer those questions.
