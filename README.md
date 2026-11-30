# Baat Pakki

**Two accounts. One shared understanding.** A Tamil-first voice prototype for service workers and customers in India. Built for the Wispr x Scaler Build for Bharat hackathon.

A worker says “₹8,000 labour only; you buy the paint.” A customer believes paint is included. Baat Pakki captures each understanding independently, exposes the mismatch, and requires both to acknowledge the same clarified version. It does not choose a winner or silently fill missing terms.

## Start in one command

With Docker Desktop running, from this repository:

```sh
docker compose up --build
```

Open **http://localhost:3000** in standalone Google Chrome. The main screen, manual flow and all labelled scenarios work without API keys. The first Docker build needs internet to fetch Node's base image. Port 3000 must be available. Stop with `docker compose down`.

Alternatively, install Node.js 22 or later and run:

```sh
npm start
```

No npm install is required: the server and tests use Node built-ins, and the client uses native browser APIs. The Docker container runs as the non-root `node` user, with a read-only filesystem and a health check.

## Environment variables and services

| Setting | Required? | Purpose |
| --- | --- | --- |
| `PORT` | No; default 3000 | Port for direct Node startup. Docker Compose expects 3000. |
| API keys | None | No paid inference or transcription integration is configured. |
| Microphone permission | For live speech only | Deliberate microphone tap after each speaker's consent. |
| Browser speech service | For live speech | Browser may send audio to its own service and need internet. |
| Device Tamil/English voice | For spoken playback | If absent, the app shows text and explains the failure. |

“No API keys” does **not** mean offline recognition. Browser compatibility and voices vary. Tamil recognition and playback were personally verified by the builder on standalone Chrome on macOS during the initial voice spike. The embedded Codex browser failed recognition with a network error. The expanded flow's complete live microphone walkthrough remains a manual release check.

## Core flow

1. Choose **Start a real conversation** on the landing page (or open `/app`). Worker selects Tamil/Tanglish, Hindi/Hinglish or English and gives consent. Speak freely, then tap Done speaking.
2. Review the transcript and extracted terms. For a missed detail, tap **Say / correct** and speak just that field. Amounts are normalised only when clear; verify the result.
3. Hand the phone to the customer. The worker's account is hidden from the capture screen. The customer independently describes and reviews their account.
4. Compare scope, price, basis, materials, exclusions, duration, start date, advance and remaining payment terms. Blank values are not agreements.
5. Clarify one field at a time. Each role has its own microphone consent and language. Answers that still differ remain unresolved.
6. Read/hear the shared summary. The worker explicitly checks and approves the current version, then the customer does the same. Any saved term change clears both approvals.
7. Download the JSON record, optionally save on this device, or add separate work. A pending addition has its own accounts and approvals while preserving the original job.

There is intentionally no automatic agreement from silence, playback or speech recognition. Final acknowledgements use a checkbox and button. These are role acknowledgements, not identity checks or a claim of legal enforceability.

## Try the five labelled scenarios

Open **Explore demo** from the landing page (or `/demo`), choose a scenario and select **Start selected demo**. Each person must give consent and explicitly load their own sample, review and confirm it. Fixture fields include disclosed staged scheduling/payment data; these are never represented as live speech or automatic extraction.

| Scenario | What to demonstrate |
| --- | --- |
| Paint disagreement | Resolve materials to `Customer pays for paint` and exclusions to `Paint cost excluded`, with both responses. Then approve twice. |
| ₹8,000 / ₹18,000 | Resolve price to `8000` and balance to `6000 on completion` only after both answer. |
| Correct an account | On worker review, use the price's Say / correct control and say/type `எட்டாயிரம் ரூபாய்`; it becomes `8000`. Keep the original transcript. |
| Unresolved dispute | Keep the conflicting material answers; shared approval stays blocked. This blocked result is the intended ending. |
| Balcony addition | Confirm the matching base accounts, select Add work separately, then load/review both balcony samples and approve each. Original stays ₹8,000; extra work is ₹2,000. |

All scenarios use the same comparison and approval functions as live mode. Tests do not count as field research, and sample entry does not count as a live microphone test.

## Verification

```sh
npm run check
npm test
```

26 automated tests cover two approvals, stale versions, edits, missing values, unresolved disputes, restoration, Tamil amounts, ambiguous prices, all five scenarios, and original-agreement preservation. CI runs syntax, tests, a Docker build and `/health` on every push. [The first clean-checkout run passed](https://github.com/HarishLD/baat-pakki/actions/runs/46292013869), including Docker startup without keys.

Browser QA on 29 November checked field correction through a typed Tamil phrase, hidden phone handoff, explicit approvals, separate balcony capture and confirmation. The 390px layout measured no horizontal overflow. Earlier UI checks covered paint disagreement blocking. No automated speech result is presented as a real microphone verification.

## Privacy and limitations

- Transcripts live in memory by default. Optional localStorage persistence stores the draft, transcripts, corrections, terms and history on this browser. Shared-browser users can access it. Delete draft removes this app's local copy; downloaded copies must be deleted separately.
- App does not record or save raw audio. Browser speech providers have their own processing policies. Transcript playback is text-to-speech, not replay of an audio recording.
- A shared phone is not an identity or privacy boundary. The first account is hidden during normal handoff, but someone controlling the device can inspect storage or developer tools.
- No LLM is used. Initial extraction is a conservative phrase parser for common painting examples. Arbitrary trades work through explicit field capture, not comprehensive automatic interpretation.
- Matching uses text equality plus a small set of controlled normalisations. Equivalent natural-language phrases can remain unresolved. We prefer explicit clarification over guessed equivalence.
- Money fields require one nonnegative number; this is not a full arithmetic or semantic consistency validator. Both people must review totals, units and exclusions.
- Some common readback values are translated to Tamil; arbitrary English terms are not automatically translated. Final approvals are tapped, not voice intent classification.
- One separate addition is supported. No multi-device sync, identity verification, payments, dispute arbitration or production speech reliability claim.
- Reloaded active drafts require renewed approvals. Original-job acknowledgements in an addition remain historical records.

## Files

- `public/agreement.js`: pure agreement rules, validation, extraction and version logic.
- `public/app.js`: microphone lifecycle, accessible controls and two-role UI.
- `public/scenarios.js`: staged scenario fixtures.
- `server.mjs`: dependency-free static HTTP server.
- `tests/`: meaningful agreement and scenario tests.
- `submission/`: pitch PDF and recording script.

## Next validation

Recruit five Tamil-speaking worker/customer pairs with consent. Observe independent capture and comprehension, log false matches and corrections, and compare the agreed summary to what each person repeats back. This pilot is planned, not completed. Expand language parsing only after those observations.

## Separated pages and speech updates

`/` explains the product; `/app` is the real job workspace; `/demo` contains staged scenarios. Live and demo records use separate storage keys. Neither mode automatically restores old records: choose Session options > Resume saved draft explicitly. Older v1 records are not auto-imported.

Starting a new recording replaces the current transcript rather than appending to it. Interim words appear in the text box while speaking; only final recognition results are retained after stopping. Empty or failed recognition never substitutes a sample. Recording invalidates staged fixture terms immediately, and only explicitly loaded, unedited demo input can use fixture fields. Review and capture are separate screens.

## Wispr Flow workflow

Wispr Flow is highlighted as an external dictation input option on the landing page, workspace, account capture, field corrections and clarification screens. Use Wispr Flow buttons focus the appropriate text box and explain how to activate the installed Flow app; they do not launch or record through Flow. Baat Pakki consumes the inserted text through standard editable fields. It cannot detect or certify which external tool entered that text, so it does not mark ordinary text input as verified Flow audio.

The separate browser microphone still uses SpeechRecognition. No Wispr SDK/API is integrated. Actual Flow dictation in this prototype still needs a manual demonstration on the user's device; do not present the focus controls as evidence of a tested integration. See [Wispr's official description](https://docs.wisprflow.ai/articles/2772472373-what-is-flow).

## Hindi / Hinglish

Each role can select Hindi + English (hi-IN) for browser recognition. Capture prompts and consent, field questions, common-value readback and summary labels support Hindi. The sample loader uses Hindi text when Hindi is selected. The parser recognises a limited set of Devanagari/romanised amounts, room counts, days, pricing basis and paint terms. Unknown Hindi terms remain editable; there is no general translation service. Shared navigation remains English and some helper labels remain Tamil/English. Hindi speech playback requires an installed Hindi voice. Automated Hindi text tests pass; actual Hindi microphone recognition and pronunciation need a human device check.
