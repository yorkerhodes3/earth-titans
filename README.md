# Earth Titans

**[Play the Meridian Assembly](https://yorkerhodes3.github.io/earth-titans/)** · **[Instructor setup](https://yorkerhodes3.github.io/earth-titans/admin.html)** · [Methods](docs/methods.html) · [Concept for review](CONCEPT-IDEA.md) · [Instructor's field manual & research](FIELD-MANUAL.md)

An eight-seat, single-laptop strategy game for a global-affairs seminar. Dispatch, reserve, restore or overdraw four resources; negotiate public compacts and try to meet an institutional mandate. A shared ecological redline overrides every individual score. The four-round class plan, including debrief, is 120 minutes. This is a **concept prototype**, not a forecast or a representation of any real leader's private beliefs.

### Play without installing anything

1. Use the Pages link, or download the repository, extract it, and double-click [docs/index.html](docs/index.html). Keep the adjacent files together. No server, npm, fonts, map tiles, API keys or accounts are required.
2. In **Field guide**, print the eight dossiers before projecting the board. Assign one seat per person. Use **Run the session** for the schedule and scoring.
3. Use **Setup** (or open [the offline instructor console](docs/admin.html)) to set opening balances, queue default, additional townspeople, seed, route variation, crowd call, bulletin, wind, flow, opening camera, speed, lens and optional proxy origin. **Apply & return** preserves filed rounds. **Prepare a new assembly** requires confirmation before replacing them. Public setup values travel in the URL, not class minutes or a proxy key.
4. Choose **Full screen → Dollhouse** to see the whole port against the sky. Drag to orbit, slide two fingers to pan, twist to turn, and spread to descend. Double-tap a landmark to land on the nearest unoccupied street. **On foot, swipe immediately to look, or hold one finger still for about a third of a second to walk.** When the ring appears under your finger, slide slightly left or right to steer; return to its center to go straight. Lift to stop, even mid-turn. No fixed joystick or triple-tap is required. Pinch inward to pull back above the street. **Setup → Touch navigation** retains the earlier drag controls and can expose a separate **Start cruise / Stop cruise** button for hands-free travel; cruise is off by default. Off the canvas the page scrolls normally. When native fullscreen is unavailable, the same control opens a full-window view.
   **Mouse and keyboard:** wheel or +/− to zoom, Shift-drag or arrow keys to pan above the district, Home to reset the dollhouse. On foot hold the primary button to walk, drag to steer, or use WASD/arrows. Choose **Square & benches** and press **Space** or **Jump** facing the riser. **North arcade** walks behind the houses.
5. In **Town life**, convene or disperse the crowd. Follow a dog walker: the dog guides the pair and waits if the handler falls behind. Drag the **Meridian floor** camera around the columns to see both faces of the hanging standards. Look for grain, water and sun emblems in the forum and market. Flags and awnings stir with the configured wind and are still when paused or calm.
6. In **District generation**, select a wind rotor or the canal wheel and compare instantaneous kW with accumulated kWh. Change wind or flow in Setup to test a zero-input case. These simulated generators do not award extra game lots.
7. Enter **The Meridian floor**. Each round, all eight delegations have an opportunity to argue, challenge, or yield. A substantive intervention needs an evidence basis and a numerical forecast. Once the hearing closes, choose orders, register compacts, reveal together and settle. For a quick tour use **Load example sheet → Confirm → Settle round** instead.
8. Compare forecast to arrivals, or replay the same choices under another queue. Download the round evidence and use the [graduate design studio](FIELD-MANUAL.md#graduate-design-studio) for the next student-led iteration. Drafts and public minutes normally survive refresh in `sessionStorage`; closing the tab can discard them. No names, private notes or cross-device synchronization are needed.

**Listen to the square:** choose **Hear speaker** on the scene or floor. A neutral synthesized reader delivers two short, original passages: the inspected round's policy question and the active delegation's position. Captions follow each passage, and the complete **Speaker transcript** is available without audio. It is a demo address, not a quotation, an impersonation or a reading of student entries. Changing the speaker or closing the hearing stops the old address.

**Enable spatial sound** also plays the address once when a live, open floor comes within earshot. In **Town life**, call a gathering and choose a response. Crowd and neighbor sounds remain wordless; the speaker is a separate, positioned voice. The bundled MP3 voice bank (about 1 MB) is loaded only when speech is requested or an opted-in listener is in earshot. The downloaded copy works from disk without a speech service, microphone, installed system voice or API key. [The transcripts](docs/addresses.js) and [optional Windows recording utility](tools/RenderAddresses.cs) are included for future editions.

### Hosting and optional AI

GitHub Pages source: **Settings → Pages → Deploy from a branch → `main` → `/docs`**. There is no build step. Asset paths are relative, so a repository subpath or a downloaded folder both work. Only the static site belongs in the publish directory.

Offline prompt cards always work. For a live suggestion, the **instructor**, not each student, may operate the [CoLab Ethical AI Proxy](https://github.com/Ethical-Tech-CoLab/ethical-ai-proxy). Configure the upstream provider key **on that server**, allow the exact teaching origin (for this site `https://yorkerhodes3.github.io`), enforce your institution's authentication, rate and budget limits, and serve it over HTTPS. Origin filtering is not user authentication. Do not allow arbitrary origins or the `null` file origin to accommodate the offline copy. On Pages enter the trusted proxy **origin** under **Negotiator's notebook** and click **Ask proxy once**. For development HTTP is allowed only on loopback.

The client uses `POST /api/claude` with `messages` and `max_tokens`; expects a `content` array with a text block. It never requests or stores a provider key. Only the case title, seat title and fixed public prompt leave the page when explicitly requested. Failures are visible; advice never files orders. No live proxy is supplied. Optional enrolled DTSF multiplayer is a concept-stage extension, **not implemented**.

### Rehearsal and checks

**Methods** has two offline-readable tabs. [AI Usage](docs/methods.html#glance) retains the eight-card development receipt through release `5d99150`, its publication check and the [aggregate evidence](docs/usage-data.json). The [verification workbook](tools/usage-case.ipynb) rechecks the price and energy arithmetic without access to chats. [People Action](docs/people-action.html) traces how errands, queues, routes, households and crowd reactions work, with links to the implementation and a matched example. Neither tab needs Python or JavaScript to read.

To reproduce the published receipt, clone [CoLab Usage Calc](https://github.com/Ethical-Tech-CoLab/usage-calc) at revision `d688a913d298cec5cca722d73c328f756b3dd685`. With a local Python 3.8+ environment and no package install, run `python tools\build_usage.py --usage-calc C:\path\to\usage-calc --check` from this checkout; omit `--check` to regenerate both the Methods landing page and its identical [legacy AI Usage URL](docs/ai-usage.html). Edit the [report template](tools/usage-case.html), not either generated copy. On an authorized source machine, `--verify-ledger PATH_TO_DB` additionally runs the upstream strict per-row audit against the fixed window, then prints model-time union and sitting sensitivity locally. It does not publish private rows, change the scope or convert missing timings to zero.

With Node.js 20+ (maintainers only), from the repository root:

```
node --test
```

In the browser also check: both map scales and all lenses for the same settlement; refresh restores the draft; the print preview separates the eight briefs; four overdraws in the first round end the game at exactly 6 with **no** winner. Sources and the difference between public facts, modeled constraints and fictional incentives are in the [field manual](FIELD-MANUAL.md).
