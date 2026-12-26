# Live witness | Can I ask someone on the Meridian?

**Design study · 17 December 2026 · no microphone, live agent or service added.**\
[Original game](../../CONCEPT-IDEA.md) · [Casting and one-time generation](../voice-enablement/CONCEPT-IDEA.md) · [Receipt Walk](../receipt-walk/CONCEPT-IDEA.md) · [AI in Play](../../docs/ai-in-play.html#ai-intensive)

**18 December update:** the [role packets](#role-packets) and a local, example-only [rehearsal tool](../../tools/witness-packet.js) are available. They do not read a classroom session or switch on live interactions. The next experiment is to [collect a reviewed dialogue corpus before class](../offline-dialogue/CONCEPT-IDEA.md), so a visitor can question a witness without a runtime service.

## 1. Let any student ask. Do not let the machine answer for any student.

**Recommend one public, opt-in witness interview per round, after settlement.** Start with a granary clerk. Any player may ask; rotate the questioner. Give the room one answer, its evidence and a chance to challenge it. A human-held seat speaks for itself. An explicitly vacant, simulated seat could later explain its own public position. A private practice opponent belongs outside the live hearing. No clone or impersonation of a student, historical figure or public official.

The distinction matters in a negotiation: a confident voice saying “we agree” can be heard as a signature. A witness can change a player's beliefs and next offer; it cannot assent, dispatch cargo, award points or change Earth integrity. Students debating one another in the same room already have free, real-time human conversation.

### Rehearse the question before buying a connection

**Player:** “The Governor says output held up. Did the school get both lots?”

**Clerk, public-first teaching example:** “The granary recorded two public grain lots. I have no school receipt. Ask the kitchen runner what arrived.”

**Clerk, same orders with reserves first:** “The granary recorded one public grain lot. Another went to reserve. I still have no school receipt.”

**Follow-up:** “Who broke the agreement?”\
**Clerk:** “The two-dispatch condition was not met in the replay. The receipt does not establish intent.”

In both runs the engine reports five newly handled lots. A seller who only saw unloading must not borrow the clerk's knowledge. An actual errand is a simulated share, not proof that a named person ate. A static Food Commissioner line about a kitchen is an authored argument, not live evidence. With Earth at or below the floor after gross draws, the answer is “Settlement halted before distribution,” not a story about a failed queue.

The exercise is successful if students discover **which record is missing**, not if they believe the actor. The cheapest baseline is to let students ask these questions of a classmate holding a printed receipt. A second baseline is a menu of questions and prerecorded answers with captions. Both work offline at zero additional provider cost.

## Role packets

Use the [33 fictional profiles](roles.json) as a casting book, not a single prompt. Hand only **one** character's card and permitted facts to a reader. Ages, family histories and political leanings are invented for the Meridian, never inferred about players, real officials, the voice performers or the people cited in the casebook. The original game roles, powers and scoring conditions are unchanged. The invented histories predate play; none describes what happened in this round.

The first speaker to trial is **Mera Orri, 49, granary clerk**. She once corrected a double count that embarrassed a popular relief drive. **Sima, 44, the Food Commissioner**, worries that an impeccably balanced register can hide a missed supper. In the original cards they are sisters; in the standard rehearsal they are not. Mera needs a corrected intake record. Sima wants proof at the receiving end. One is entitled to read the granary's compact totals, the other only her own compact. A family link is a potential conflict to disclose, **not** a second source. Sima is a paper or vacant-seat rehearsal only; never answer on behalf of the student holding her seat.

See [the full surname audit and matched family exercise](FAMILIES.md). The 20-tie original is a special case. For the same history use one generated roster across the entire exercise, including queue replays. The family seed is independent of the route and order seeds.

### Who gets a card

| Scope | Stable role IDs and fictional speakers | Use |
|---|---|---|
| `pilot` | `granary-clerk` Mera | First proposed public interview, after settlement only. |
| `vacant-seat` | `seat-1` Ilyra, Compute; `seat-2` Davin, Freight; `seat-3` Cassia, Premier; `seat-4` Marius, Governor; `seat-5` Verena, Bank; `seat-6` Neron, Trade; `seat-7` Sima, Food; `seat-8` Leto, Health | All eight [dossiers](../../docs/data.js) map by seat number and office. Explain the fictional public mandate, never import a research anchor or reveal a private brief. Only simulate an unoccupied seat with instructor approval. |
| `witness` · offices | `notice-clerk` Eda, `quay-steward` Cera, `school-buyer` Dena, `repair-apprentice` Tali | The clerks and steward are proposed speaking roles, not claims about existing 3D actors. Tali also covers the household apprentice. |
| `witness` · service | `standpipe-steward` Rin, `clinic-tech` Bo, `kitchen-runner` Ida, `pump-mechanic` Sol | The four lead errands, one in each lane. A role may describe its own bound task only. No synthetic demographic conclusions. |
| `witness` · market | `grain-seller` Bel, `jar-maker` Daro, `olive-seller` Vesa, `bread-seller` Felix | Match the four authored stalls. A vendor can show a measure or ask for a receipt, not certify supply or complete a sale. |
| `resident` | `ada`, `piero`, `liv`, `oren`, `sela`, `mara`, `ivo`, `eni`, `jules` | Family and neighborhood perspectives. One person can be a shopper, neighbor or spectator; that situation grants no new access. A crowd is not a single mind. |
| `authored-only` | `nia` and `teo` (existing scripted play); `forum-chair` Auden (fictional ceremonial reader) | All three contribute local review questions in the [scenario dry run](../offline-dialogue/CONCEPT-IDEA.md#family-variation), not open-ended interviews. Children raise access questions. The reader introduces the motion and can vary the transition, never decide it. Dogs, acoustic cues, numbered household copies and unnamed extras need no new speakers. |

**Also record what a speaker might get wrong.** Alongside age, family, history, political values and the three goals, each card has a tension, a condition for revision, a speaking direction, a sample line, a field allowlist and a specific limit. These keep characters capable of disagreement and learning. A family connection may make a question urgent; it cannot supply an answer. `kin` links only other named roles; an empty map means relatives are offstage, not that the person has no family. `example` is a style cue, not evidence, an order or an approved recording.

### Try it without a model

From the checkout root with Node 20+, or simply read the comparison below:

```powershell
node tools\witness-packet.js granary-clerk open
node tools\witness-packet.js granary-clerk executive
node tools\witness-packet.js grain-seller executive
node tools\witness-packet.js kitchen-runner open 8
node tools\witness-packet.js seat-7 redline
node tools\witness-packet.js granary-clerk open 25 6 16
```

These commands print **one rehearsal packet**. No files are saved. `open` and `executive` resolve the same first-round example orders under different priority, not the class's filed record. `redline` instead changes four orders to Overdraw: Earth goes from 18 to 6 and distribution never starts. Street observations use the default seed, no visitor controlling the walk, and 25 model seconds unless a whole second from 0–300 is supplied. After seconds, optionally specify the direct tie count (default 8) and family seed (default 3181). The last example deliberately restores the sisters. The family/worker observations are calculated from a fresh local simulation, not recovered from the round export.

| Ask “Did the school receive both lots?” | Evidence a reader may use | Example of a defensible response, not a recorded conversation |
|---|---|---|
| Mera, public first | 2 public grain lots, 0 newly held, 1 of 1 grain compacts kept | “Two lots entered my public register. The commissioner is right to ask for the kitchen book. I don't hold it.” |
| Mera, reserves first | 1 public lot, 1 newly held, 0 of 1 kept | “One lot was held. One landed publicly. I can report an unfilled compact, not a dishonest signer.” |
| Bel, either priority | Her stall only | “Here is my measure. It tells you nothing about a school delivery.” |
| Ida, public first, second 8 | Her grain errand is returning with a share | “I collected my share. I am on the way back. I cannot sign for the school.” |
| Any eligible role, halted | Halt only | “Settlement halted before distribution.” No actor improvises around a halt. |

### Evidence contract for later use

- **Separate three layers.** `persona` is authored context. `facts` alone carries claims about this run. `unknown` lists requested observations not bound; anything absent from the allowlist is unavailable even if the question supplies it. A value of zero is evidence; missing evidence is not zero. Every packet has `writeActions: []`. The authoring helper freezes nested objects; serialization itself is not authorization.
- **Ledger facts.** `queue` names the allocation rule. For each allowed lane, `target` comes from the case; `available`, `routed`, `landed`, `held` and `carry` mean opening slots, new routed public lots, all public arrivals, new private reserves and next-round capacity respectively. `grain.compacts` counts registered and kept pacts, not motive. `earth.close` and `treasury.close` are closing balances. `own.mandate` is the public role statement; `own.delivery`, `own.stored` and `own.compact` belong only to that seat. Null compact means no registered pair. These are not estimates of household welfare.
- **Scene facts.** `self.stall` is a fixed vendor position, not an observed transaction. `self.errand` is a specific worker's lane, state, issue and empty-visit flags. `self.visit` is the household's destination, whether the guide stopped and whether the speaker is moving. `scene.event` and `scene.bulletin` describe staging and opening information policy, not what a bystander personally witnessed. The [export](../../docs/app.js) does not contain individual journeys. In a real pilot bind the exact actor, round, branch and observation time from the running scene; if unavailable, return unknown. Never match an actor by first name alone: a worker and a household member can share one.
- **Live boundary, still required.** A trusted controller must check the class, speaker, human/vacant status, phase and edition before projecting a settled `filed` or separately labeled `replay` branch. Bind to an opaque snapshot ID and expire it on any change. Never pass a raw export, sibling profile, free-text minutes, sealed draft, credential, future case, ambient microphone stream or unverified role ID to a model. Reject unknown roles; send only the fixed halt line for an eligible halted review. Rehearsals grant no permission in a live class.
- **Answer contract.** Use `role + question intent + permitted fact keys + separately labeled interpretation + unknowns + next question`. Validate references and instantiate quantities from the current branch before display or speech. Do not let a model determine which receipt it can see. An unbound actor, unauthorized field, conflicting answer, ambiguous question or unsupported inference must result in a clarification or a scoped refusal, never a plausible substitute. A speaking role can explain or question, never decide.

## 2. Three paths from rehearsal to live play

| Path | How an invocation works | Best use and trade-off |
|---|---|---|
| Recorded answer | A player chooses a public question. The engine selects the matching approved answer or “unknown.” | Instant, consistent, fully auditable. Not an unscripted conversation. |
| **Recommended first live trial: press to ask** | A player chooses the role, asks by text or holds a microphone button briefly, then releases. Speech recognition supplies text. A small model behind the instructor proxy classifies the question and proposes a reply using a limited fact sheet. Check the reply **before** generating speech. Present the same caption and audio, and end the turn. | Allows unexpected phrasing and a bounded follow-up. Easier to inspect, cap and stop than an open call. Text entry avoids audio capture; a prerecorded fallback avoids both services. |
| Managed, interruptible conversation | A private ElevenAgents session can handle turn-taking and interruption. Use Custom mode if the instructor's inexpensive or self-hosted model is required. A managed Realtime model, where enabled, instead manages the speech and model stack. Start with Mini, not Max, if permitted. | Useful for a witness being cross-examined in rapid succession. Connected time and model context accumulate. Do not stream a factual claim the game must verify before it is heard. Use constrained turns instead if a pre-speech check cannot be guaranteed. |

**MCP is an authoring connection**, useful for finding a voice, checking allowance, estimating work and managing approved agent configurations. It is not a classroom audio connection, permission for a public website to spend credits, or a substitute for a server. GitHub Pages can remain the free client. A live pilot needs an instructor-controlled service to authenticate the class, enforce limits, and either make the component calls or issue a short-lived, scoped session credential. Never distribute a permanent API key, signed connection URL or editor login in the game.

## 3. What an invocation could cost

**Planning scenarios, not charges.** Use the [ElevenAPI rate card](https://elevenlabs.io/pricing/api) and [ElevenAgents plan details](https://elevenlabs.io/pricing/agents) on the day of the pilot. These are alternatives. Do not bill both a managed call and a separate TTS/STT pipeline for the same audio. Prices below are USD list equivalents, before taxes, add-ons, retries, special voice pricing or the instructor's hosting costs.

**A. One bounded exchange.** Assume 15 seconds of billed live transcription, one response of at most 240 spoken characters using Flash, and a separate low-cost language model. The voice portion is `15 / 3,600 × $0.22 + 240 / 1,000 × $0.04 = $0.01052`. Text in, spoken answer out costs **$0.00960** before language-model costs. If the instructor's model costs an illustrative $0.20 per million input tokens and $1 per million output tokens, 1,000 input and 150 output add **$0.00035**. That makes about **$0.01087** per spoken exchange and **$0.04347** for four. Substitute the actual model rates; self-hosting is not free. Enforce character and token limits independently. A second such turn is another exchange.

**B. One open minute.** The public Pro comparison lists 1,238 standard agent minutes if dedicated to calls, before separate language-model use. One connected minute is about **0.081%** of that reference; four are **0.32%**. Treat minutes and speech credits as different views of a shared plan, not separate wallets. The dedicated Realtime API has its own indicative minutes at typical token use. Verify access, selected model, billable duration and token rates in the workspace. The example below assumes an ordinary browser connection, no telephone charges, no burst, no text-message fees and no discounts for silence.

| Classroom pattern | Bounded pipeline: voice only | Managed: base hosting only | Illustrative Realtime Mini total* |
|---|---:|---:|---:|
| One invocation | $0.0105 | $0.08 | $0.0811 |
| One per round, four rounds | $0.0421 | $0.32 | $0.3244 |
| One per seat, once in class | $0.0841 | $0.64 | $0.6488 |
| Eight seats every round, 32 total | $0.3365 | $2.56 | $2.5952 |
| One open channel for 120 minutes | Not a bounded exchange | $9.60 | Not estimated: context and use vary |

\* The bounded column buys **one question and reply**, while each managed invocation reserves **one connected minute**. They do not buy identical experiences. The Mini scenario uses the dated [Realtime API pricing table](https://elevenlabs.io/pricing/api) with 1,000 uncached input and 150 output tokens **in total per one-minute session**. Formula: connected minutes × audio rate + (input × input rate + cached input × cached rate + output × output rate) / 1,000,000, using mutually exclusive input counts. The table is not an offer or a cap. Context repeated across turns, tools, retries and separate sessions can change the result. For Custom mode use your own language-model charges, not the Mini column.

**The scarce resource is the floor.** Thirty-two sequential minutes would consume the entire eight-minute hearing allocation across four rounds. A single 45–60 second interview fits only if it replaces part of each four-minute review. Reserve the 20-minute debrief. Do not maintain a socket for each walker. A recorded stock answer becomes preferable as soon as the question is routine or the model adds no new information.

## 4. Are the existing controls enough?

**No.** The current [advisor](../../docs/app.js) is a one-shot request using a fixed question, public seat and case titles, a 160-token response limit and a 15-second timeout. It does not receive a receipt. The [audio mixer](../../docs/street-audio.js) and [street director](../../docs/street-lines.js) already handle nearby actors, interruption, turn order, captions, cooldowns and forum priority for local content. None of these authenticates a player, verifies unscripted claims, mediates a microphone or caps a live bill. Changing the proxy origin does not turn on conversations.

| Required control before a pilot | Proposed rule and failure behavior |
|---|---|
| Who can speak and when | Instructor enables specific adult roles and a phase. Begin settled-round review only, one shared channel, four sessions per class, one minute each, at most two short turns per session. The one-exchange budget above assumes only one; reserve twice the component budget for two. No ambient activation, child interviews or speaking on behalf of a human. |
| Knowledge and abilities | Issue a read-only, round-specific packet: mode (filed or replay), public lane totals, relevant observation and authorized source labels. A vendor gets visible facts only; a clerk gets its ledger; an AI delegate gets only its own authorized brief and public facts. Never send the whole export, hidden orders, private notes or another actor's memory. No write tools or arbitrary searches. |
| Correction before speech | Resolve quantities, outcomes and actor permissions in trusted rules. Let the model select a supported fact or an explicit unknown; construct numerical statements from verified fields. Keep free-form interpretation separately labeled. Reject unsupported quantities and out-of-role commitments before TTS. If unrestricted streaming cannot wait, disable it for this activity. Prompt instructions and vendor guardrails alone are insufficient. |
| Identity and privacy | Explain what leaves the room; obtain institutional approval and opt-in before capture. Offer the same question by text or paper. Use push-to-talk, obvious mic status, captions, interruption, a hard stop and no background recording. Disable saved audio and configure transcript retention separately; check the proxy and downstream providers too. Do not assume zero retention from Pro. |
| Reliability and spending | Enforce per-class, per-round and per-call ceilings at the service, not just in a browser. Count reconnects and retries, prevent overlapping calls, end on timeout, round change or instructor stop. Reject stale replies. Stop the mic and discard buffered audio; show a labeled offline answer on failure. Leave manual settlement available. |

**Budget record.** Use the separate [live-use register](live-cost-log.csv) for one row per billed session or component exchange. Keep an anonymous local reference, scope, cast, duration, billable text/tokens, total charge where known and outcome. For managed calls use the provider's [conversation metadata](https://elevenlabs.io/docs/api-reference/conversations/get) for duration, cost and total fiat cost if available; do not add a component price to a total that already includes it. For a custom pipeline total its distinct components once. Missing charge means unknown. Never put raw audio, transcripts, student IDs or connection credentials in that record. Log provider charges separately from subscription allocation and [one-time generation](../voice-enablement/voice-cost-log.csv). If this pilot shares the [proposed 96-call AI exercise](../../docs/ai-in-play.html#ai-intensive), debit the actual model turns and retries from that envelope as well; 96 calls is not a voice-minute or dollar cap.

## 5. Go / no-go for the seminar

1. **No provider calls:** test the clerk and seller on the same question, both queue rules, a halted round and a request to reveal an opponent's order. Decide which answers each role may give. Record expected facts and required refusals first.
2. **Instructor rehearsal only:** test a free-form paraphrase, an interruption, a wrong round, a changed seat, a dropped connection and the cost ceiling. Require zero invented receipts, private disclosures or changes to game state. If the response is late, prefer the text fallback to a lost floor turn.
3. **Class trial:** compare a printed answer with a voiced one at equal time. Rotate questioners. Ask each listener to name the fact, what remains unknown and the next piece of evidence they would seek. Keep live voice only if it improves reasoning or access over the recorded version without exceeding the existing review window. If the same question recurs, add it to the next recorded edition instead of paying again.

**Vendor references:** [session authentication](https://elevenlabs.io/docs/eleven-agents/customization/authentication), [audio saving](https://elevenlabs.io/docs/eleven-agents/customization/privacy/audio-saving), [transcript retention](https://elevenlabs.io/docs/eleven-agents/customization/privacy/retention), [guardrails](https://elevenlabs.io/docs/eleven-agents/best-practices/guardrails). Published defaults include saved audio and two-year conversation retention. A zero-day schedule is not evidence that no processor sees the audio.
