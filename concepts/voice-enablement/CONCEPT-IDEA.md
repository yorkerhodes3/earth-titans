# Voice enablement | Who should sound different in the Meridian?

**Decision paper · 17 December 2026 · baseline `0e817a7` · not a production order.**\
[Game concept](../../CONCEPT-IDEA.md) · [Casting sheet with exact scripts](casting-plan.csv) · [One-time cost register](voice-cost-log.csv) · [Live conversation study](../live-witness/CONCEPT-IDEA.md)

## 1. Start with the argument, not the voice count

**Keep Archel. Audition four more adult voices on seven clips.** Give listeners a reason to hear a change of speaker: the chair poses a question, a delegate contests it, a merchant offers evidence. Don't give every passing resident a unique voice. The game already works silently, and a recorded clip can play for every class without another synthesis charge.

This applies the [original concept](../../CONCEPT-IDEA.md) to voice:

| Concept test | What voice can add | What would undermine the game |
|---|---|---|
| The Meridian is the floor | A deliberate pause between conceding a point and challenging its implication makes a rebuttal easier to follow. | Recorded speeches take the students' 45-second turns or a more authoritative delivery passes for evidence. |
| The city can be interrogated | Hearing a claim at the stall, then checking the granary, connects an abstract rule to a place. | The game treats a hawker's call, a cheer or an actor's line as proof of inventory, consent or a meal served. |
| Eight people, one screen, two hours | Project captions, let students take turns and replay one short disputed phrase. Keep the 20-minute debrief. | Always-on speech monopolizes the shared speaker, requires a student account or excludes a participant who cannot use audio. |
| Shared loss and human authority | Let the voice explain a receipt and admit what is unknown. | An actor promises stock, changes an order or overrides the Earth floor. |

**Important distinction:** a voice ID chooses *who speaks*. A TTS model chooses *how written words become audio*. A decision model evaluates options, and a language model can propose words. None of those is a substitute for evidence. The game engine alone settles a round.

## 2. Cast the existing slots

The [recording checklist](../../docs/forum-recordings.html) is the inventory, not a bill. [Forum scripts](../../docs/addresses.js) are assembled from a motion and a seat statement; we do not need 32 full monologues. [Street lines](../../docs/street-lines.js) use the character's cast and the actual encounter. A line performed in two casts is two takes. A repeated playback is not.

These are audition hypotheses based on English voice metadata returned by ElevenLabs MCP, **not** listening-test winners. Search by ID in [Voices](https://elevenlabs.io/app/voice-library) or select a premade voice in [Playground](https://elevenlabs.io/app/speech-synthesis/text-to-speech). A public library result is not evidence that the account owns the voice. Do not imitate the public figures used as research anchors.

| Candidate | ID | Assignment and direction |
|---|---|---|
| Archel · male, library | `iLODXmmvhNvcXUUOnMgO` | Keep the supplied [round-one opening](../../docs/voices/archel-case-1.mp3). Calm chair, not an advocate. The original filename says v4; verify the model and original usage before booking either as fact. |
| Bella · female, premade | `hpp4J3VqNfWAUOO0d1Us` | Female forum track. Clear, rhythmic delivery; distinguish the concession from the demand. Also the female shopper in the trial. |
| Daniel · male, premade | `onwK4e9ZLuTAKqWW03F9` | Male forum track. Deliberate questions, measured close; reject a newsreader cadence. Also the male shopper in the trial. |
| Sarah · female, premade | `EXAVITQu4vr4xnSDxMaL` | Grain and olive stalls, merchant replies, practical neighbor or parent. Project the call, then speak to one person. |
| Roger · male, premade | `CwhRBWXzGAHq8TQ4Fs17` | Jars and bread, merchant replies, neighbor or parent. Conversational, not a forum announcement. |

**Challengers only if a test fails:** Matilda (`XrExE9yKIg1WjnnlVkGX`) for a lower, measured female challenge; George (`JBFqnCBsd6RMkjVDRZzb`) for a warmer male concession. Try one alternate on the failed line, not a new full cast. Replacing one voice before rendering costs no extra characters; retaining two readings of the same words does.

| Recording pass | What to listen for | New takes / spoken characters |
|---|---|---:|
| Round 1 · low water | Archel is already shipped; do not regenerate. | 0 / 0 |
| Rounds 2–4 · both casts | Bella and Daniel each read heat (honor the pledge, then press “tonight”), harvest (grant the count, request the receipt) and repair (weigh two debts without a verdict). | 6 / 1,294 |
| Seats 1–4 | Bella: Compute Chair, conditional concession; Island Premier, invite the last household to object. Daniel: Freight Integrator, name the idle bay; Executive Governor, defend a buffer without caricature. | 4 / 832 |
| Seats 5–8 | Bella: Development Banker, conditional commitment; Food Commissioner, contrast a lot with a meal. Daniel: Trade Convenor, agreement versus delivery; Health Convenor, thank first, then demand both receipts. | 4 / 761 |
| Four hawkers | Two calls per stall. Use Sarah or Roger consistently when the same seller replies. | 8 / 342 |
| Shopper and merchant | Two exchanges × two turns × two adult casts. Use Bella/Daniel for questions, Sarah/Roger for replies, even for same-gender pairs. | 8 / 256 |
| Neighbors and noticeboard | Let the first speaker sound uncertain and the second offer to check. Keep a claimant distinct from the witness. | 12 / 456 |
| Family and playmates | Four adult replies. Keep six existing synthetic child-role lines (141 characters) for now. Do not seek samples of children or create a child clone. | 4 / 128 adult; 6 / 141 child role |
| Public events | Debate question, market objection, quay welcome and sporting encouragement. Two lines in each of two adult casts. Short enough not to drown out the floor. | 16 / 404 |
| Nonverbal | Giggle, neighbor murmur, anger, groans, clapping, taunting, heckling and joy. Keep local synthesis; never send bracketed directions as speech. Silence has no file. | 8 cues / no TTS |

**Casting limit today:** the forum shares one female and one male motion recording across seats in rounds 2–4. A unique voice per seat without rethinking the opening would make the same speaker apparently change voices mid-address. A future alternative is a single identified chair reading the remaining three motions once each, then handing off to distinct delegates. That would save **647 characters** versus the current paired motions, but requires a casting change, fresh rights/rate checks and a classroom reason. Street recordings are keyed to line and cast, not persistent citizen identity. Prioritize distinguishable turns within an exchange over claiming lifelong voice continuity.

## 3. Buy information in small batches

The [audition desk](https://yorkerhodes3.github.io/earth-titans/forum-voices.html#audition) already has local comparisons. First listen without reading. Then test a **single** untagged take of each selection below. Match output volume and playback speed. Don't paste the Azure SSML into v4. Add a delivery tag only in a separately logged experiment.

| Spot | Read exactly or use this complete script | Cast | Characters |
|---|---|---|---:|
| Trade | [Seat 6, complete](https://yorkerhodes3.github.io/earth-titans/forum-voices.html?passage=seat-6&take=mark#audition) · “Is it a delivery?” | Daniel | 203 |
| Food | [Seat 7, complete](https://yorkerhodes3.github.io/earth-titans/forum-voices.html?passage=seat-7&take=zira#audition) · “Shall one supper be counted twice?” | Bella | 184 |
| Grain call | “Barley by the scoop! See the measure.” | Sarah | 37 |
| Customer | “Where do you mark the price?” | Bella, then Daniel | 2 × 28 |
| Merchant | “Here on the board, beside the measure.” | Sarah, then Roger | 2 × 38 |

1. Filter the [casting sheet](casting-plan.csv) to **Pilot**. Copy the exact text, not the director's notes. Compare the existing audio first. For the first pass use v4 on both forum lines and Flash v2.5 on the street via API, or use the website for convenience. To isolate the **model**, rerun *one* line with the same voice; to isolate the **voice**, keep the model and script fixed. Do not call a comparison controlled if both changed.
2. With MCP, check usage, confirm the voice ID, choose **one** variation, obtain an estimate and require an explicit budget decision before rendering. Check the quoted variation count; defaults can produce multiple takes. An estimate can create a draft even when nothing is charged. The five earlier Bella quotes totaling **792 credits** were estimates for the same 198-character harvest passage, not actuals or this pilot. Requote before spending; temporary MCP promotions and library multipliers may change the result. If MCP says the estimate includes a discount, do not apply it again.
3. Import the two forum files under the **correct passage**, not the Bella harvest-only input. The current desk does not have a street-track selector: listen to those five exports in a local player as call, question and reply. Check the 5 s, 4.5 s and 5 s respective street windows; a natural-sounding clip that loses its last word fails. Importing or checking a box does not install audio.
4. On classroom speakers, alternate playback order. Can at least **6 of 8** listeners identify the request and the missing evidence? Can they distinguish shopper from merchant without seeing the labels? Repeat muted with captions. Treat these as proposed pilot criteria, not results. If the new version adds no clarity over the stock take, retain the cheaper one. If only two speakers blur, recast only that pair.

## 4. One-time budget

**Counted from the game, not from a duration heuristic.** On this edition the checklist has **76 replacement slots = 68 spoken takes + 8 sound cues**, plus **10 optional** fixed-cast readings. The 68 include 14 forum and 54 street readings. The 12 original neutral controls and plain comparisons already exist. Counts include spaces and punctuation in the exact text, not filenames or direction. One take per slot; no retries, premium voices, optional effects or temporary discounts assumed.

| Scope (alternatives, not additive) | Spoken takes | Characters / standard website credits | Share of advertised 600k Pro | API list equivalent: v4 forum + Flash streets |
|---|---:|---:|---:|---:|
| First audition | 7 | 556 | 0.093% | $0.03772 |
| Forum only | 14 | 2,887 | 0.481% | $0.23096 |
| Recommended adult replacements, **including** the pilot | 62 | 4,473 | 0.746% | $0.29440 |
| All default speech, including child-role text for costing only | 68 | 4,614 | 0.769% | $0.30004 |
| All default speech plus fixed-cast overrides | 78 | 6,625 | 1.104% | $0.46092 |

**Arithmetic.** Website planning: one credit per character. At the [published API list rates](https://elevenlabs.io/pricing/api), the adult pass is `(2,887 × $0.08 + 1,586 × $0.04) / 1,000`. The [Creative FAQ](https://elevenlabs.io/pricing) gives a nominal 1 versus 0.5 character-credit comparison (3,680 units for that mix); the API rate card says self-serve credit conversion depends on plan. Use the actual route's quote and receipt, not a universal exchange rate. At API list prices, **all v4 for the same adults costs $0.35784**, only $0.06344 more. Prefer the version that sounds right rather than maintaining two pipelines solely to save six cents.

**When is another audition worthwhile?** For a model test, start with Bella reading the same 198 characters in [the harvest trial](https://yorkerhodes3.github.io/earth-titans/forum-voices.html#elevenlabs) on v4 and Flash v2.5. Budget 396 website credits for the pair, or $0.02376 at API list rates. Add Multilingual v2 only if consistency is a problem, v3 if the rhetorical turn is flat, and Turbo v2.5 only if testing a specific older deployment. A five-model sweep on the **website** is 990 credits before any special terms, not the earlier MCP quote. The seven-clip pilot plus this pair would use 952 standard website credits. The pair is an extra audition, not a requirement to render the bank.

The public monthly Pro reference is $99 and 600,000 Creative credits. For an account-specific share divide by the current limit in [Subscription](https://elevenlabs.io/app/subscription); neither a rollover nor available credits are a permanent monthly entitlement. The API and Agents pages express equivalent usage differently. They are not extra budgets to add together. A dollar equivalent is not an additional invoice for a subscriber inside quota. Keep the flat subscription separate. A second paid pass on every adult take would double the web plan to 8,946 credits. An optional eight-effect pass at the Creative page's 200 credits per generation would add 1,600, not eight more spoken lines. Keep the existing effects first.

## 5. The production receipt

Use [casting-plan.csv](casting-plan.csv) for scope, [voice-cost-log.csv](voice-cost-log.csv) for attempts. Save a **private working copy** of the register. Enter one row per provider charge, including failed auditions that were billed. Assign a local attempt ID; keep the real provider request/history reference in a private reconciliation record. If a single paid job returned two files, list both under that job, do not charge it twice. A new model, changed wording or retry is a new attempt. Record zero only on evidence of no charge.

- **Plan:** in the casting sheet filter to Pilot or to Pilot + Adult. Sum `Characters` for the website estimate or `API_list_USD` for the proposed API mix. The other rows identify retained, optional or already supplied assets. Never sum all the planning columns into one bill.
- **Actual:** in the register sum column **K** for recorded charges in credits; column **L** is a separate USD field only where the provider supplies one. Report any attempts missing their charge alongside the known subtotal. Do not combine both units, estimate rows or a workspace-wide balance change with the actuals. Use [generation history](https://elevenlabs.io/docs/api-reference/history/list) to match time, voice, model, request and credit change; reconcile with billing. SFX requires its separate receipt. Never publish private IDs, keys, transcripts or student audio.
- **Current baseline:** the supplied Archel MP3 has no matched generation receipt here. Previous charges remain **unknown**, not zero. Confirm its original plan, release rights and attribution before wider reuse; upgrading later does not change the terms on an earlier file. Keep [distribution terms](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) and [library multipliers](https://elevenlabs.io/docs/help-center/product/voices/voice-library/what-are-custom-rates-and-credit-multipliers) with the decision.
- **Reuse:** divide verified production spend by classes only to discuss amortization. Replaying a bundled MP3 makes **zero ElevenLabs calls**. Track live invocations separately; never fold either ledger into the game's historical Copilot development receipt.

**Next gate:** one instructor, two listeners and an accessibility reviewer decide which seven takes merit replacing. Do not approve bulk generation merely because quota is available.
