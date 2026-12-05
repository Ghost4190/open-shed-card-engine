# Open Shed — Sessions 8 and 9 practice

This standalone learner package teaches document/image extraction and speech controls. **No dependencies, API key, paid call, new narration, game connection or deployment.** Use only the original synthetic fixtures and your own consenting voice. Trainer answers are distributed separately.

There are three different kinds of evidence here:

| Path | What actually happens | What it does not prove |
| --- | --- | --- |
| Session 8 local baseline | JavaScript parses actual UTF-8 document bytes and reads actual bitmap pixels. Changing bytes changes the result. | General OCR, natural-language understanding or AI vision. |
| Session 8 actual model exercise | You upload a supplied PNG through your authorised ChatGPT account, retain its real response and compare fields. | This package does not call a model or certify that you ran one. Expected fixture values are not model results. |
| Session 9 browser/text | A real browser adapter can transcribe your microphone locally and speak checked text through an installed local voice. Typed input always works. | Unit-test callbacks are not microphone/playback evidence. Unsupported hardware/browser access cannot be counted as successful speech. |

## Start here

1. Extract the entire ZIP into your own practice folder. Do not work inside the ZIP. Open this folder in your editor and terminal. On Windows, **Extract All** first; on macOS, open the ZIP, then the resulting folder. Ask the trainer if you cannot identify the folder containing `server.mjs`.
2. Use prepared **Node 22.14.0**. Run the following commands separately. No `npm install`, `npm ci` or package manager is needed.

```text
node --version
node scripts/check-setup.mjs
node --test test/*.test.mjs
node server.mjs
```

Expected: `v22.14.0`; setup says `ready:true`; all core tests pass; the last command keeps a local server running. Open **http://127.0.0.1:8798** manually in your browser. Keep the terminal open. Use a second terminal for tests; press Ctrl+C in the server terminal when finished. Do not open `index.html` as a `file:` URL or change the host to a public address. If the port is occupied, ask the trainer or run `node server.mjs 8799` and use the exact printed address.

3. Complete [Session 8](SESSION-08.md) and [Session 9](SESSION-09.md) separately. Each has a deliberate small practice bug; its failing practice tests are separate from the passing core suite. Do not “repair” a failure by editing the tests.
4. Record real commands/output and your own explanation in [EVIDENCE.md](EVIDENCE.md). Follow the trainer's actual assigned Hub route; this archive creates no assessment, repository, grade, PR or upstream merge.

## Supported environment and boundaries

Node commands are cross-platform source, but the author execution record is macOS/Node 22.14.0. Windows and real beginner timing still require rehearsal. The text/document/pixel page uses modern ES modules, File APIs and Web Crypto on loopback; the browser interface itself requires manual verification. The source contains no external JavaScript/CDN, upload endpoint or browser storage. The HTTP server serves an explicit public allowlist, not trainer files, arbitrary directories or POSTs.

Actual speech recognition requires `SpeechRecognition.available`, `processLocally`, microphone permission and an **already installed en-US on-device pack**. The app will not silently use a remote service, install a pack, change flags or download a model. Feature availability differs by browser/version/device. The trainer must verify a supported environment; otherwise use text for the control exercise and record the actual voice task as outstanding. Playback requires a trainer-approved voice reported by the browser as `localService:true`. No local voice means text-only output. Browser/OS implementation and retention are not audited by this teaching code.

The two learner practice helpers are not imported by the runtime. They isolate a focused repair while the supplied interface keeps its stricter controls. No extracted observation or spoken phrase can execute a game move. All four rule records match the approved knowledge/MCP catalogue exactly, pinned to upstream `f20a5c15bfb2b1aa943f61f8b17bcbd27f185c40`; see [sources and adapter contract](SOURCES-AND-ADAPTERS.md).

No video or narration is included; those deliverables are deferred. This is a practical scaffold with explicit live-observation requirements, not proof that every Session 8/9 outcome has already been demonstrated by a learner or on the hosted Hub.
