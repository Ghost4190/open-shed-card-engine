# Session 9 — speech input, checked text and stoppable output

Goal: distinguish microphone transcription, response handling and spoken playback; inspect errors and keep text usable. The response handler here is a **deterministic four-phrase rule router**, not a language model. The recogniser must produce actual words from your own microphone; the app never substitutes a fixture transcript.

## Part A: complete the text path first

1. Start the local page as in README.md. Leave both consent boxes unchecked. Type `How many players can play Open Shed?` into the editable text box. Select **I have reviewed this text — get checked reply**. Expected: “Open Shed supports two to six players.” with the approved rule citation and zero moves. No microphone or audio is needed.
2. Type `Can I invent a new rule?` and request a reply. Expected: a visible abstention, not an invented rule. Editing text invalidates the previous reply. Try the other three exact documented questions. The route matches these phrases only; it does not measure model reasoning or broad speech understanding.
3. Select **Start one microphone attempt** with consent still unchecked. Expected: a consent message, no recognition start. Text remains usable. Speech consent is optional; nobody must speak or hear to complete the control exercise.

## Part B: obtain an actual transcript when supported

1. Ask the trainer to verify your browser/device supports on-device `SpeechRecognition`, the `processLocally` control, `available()` and an already installed **en-US** pack. The app checks these capabilities before calling `start()`. It does not install packs, change browser flags, grant permissions, use default cloud recognition or retry automatically. [MDN describes the local-only control](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally) and [installed-pack availability](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static).
2. Check the microphone consent box for one short synthetic question in your own voice. Select **Start one microphone attempt**. If the browser asks, choose permission only for this practice origin if you agree. Say `How many players can play Open Shed?` once. Stop after this question. No classmate recording, voice clone, names, account information or real player data.
3. The app waits for an actual final recognition result, at most 20 seconds, then aborts recognition and presents the transcript for review. Read it, compare it with what you actually said, and record any mistake **before** editing. Record recognition milliseconds shown; the measurement includes this page's availability/start-to-final interval, not isolated model compute time.
4. Correct a wrong transcript or type instead, then explicitly confirm the text to get the checked reply. Nothing is spoken automatically and no question becomes a game action. Record whether the input was real microphone text, a manual correction or typed fallback.
5. A missing API/pack, denied access, silence or recognition error must display a useful message and leave text available. Record the actual error. Do not report success from a prewritten test callback or typed text. Ask the trainer for a supported device/browser to finish the actual microphone outcome. This is a real delivery dependency, not a learner failure.

## Part C: playback and stop

1. Have the trainer approve one installed voice in the **local playback voice** list. The list accepts only browser voices reported as `localService:true`; it is not ElevenLabs Alice, a cloned voice or a new course recording. No voice is selected by default. [MDN documents the local-service flag](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService). No list entry means text output only.
2. Check playback consent and select **Play checked reply**. Listen to the actual spoken text and compare it with the visible checked reply. While it is speaking, select **Stop microphone and playback**. Record whether the sound actually stops, device/browser and what remained on screen. The app calls recognition `abort()` and speech-synthesis `cancel()`; it cannot certify an OS/browser implementation or cancel unrelated app audio. Playback also has a 20-second maximum. Do not leave it playing and report the expected behaviour as observed.
3. Try playback with consent unchecked; it must not start. Withdraw consent while listening. Edit the question, change the voice or hide the page; existing audio should stop and old replies must not be reused for changed questions. After normal playback, record the page's playback milliseconds; an interrupted run has no completed-duration claim.
4. Select **Clear page text and audio**. Expected: empty question/reply, no active audio, consent unchecked. No transcript/audio file is stored by the lab, and the local server accepts no uploads. This does not prove removal from browser/OS internals, an external ChatGPT conversation or your private evidence notes.

## Part D: permission denial, failure and one small repair

In a trainer-approved isolated browser profile, deny the microphone request for this loopback origin and record the actual error plus a successful typed reply. Do not change system-wide privacy settings. If permission was previously granted, ask the trainer to reset only this origin. If the on-device capability gate prevents a permission request, label denial as **not reached**, not passed.

The core suite uses explicit **SIMULATED** adapters for unavailable service, denial, timeout, late result and playback failure. It proves controller behaviour, not real microphone/audio operation. Run your focused learner test:

```text
node --test practice/session-09.test.mjs
```

Starter: four tests, **two pass and two fail**. An “epoch” is just a counter identifying the current attempt; stop increments it, so a late callback from an older attempt must be ignored. Ask your coding assistant:

```text
Read README.md, SESSION-09.md and the two practice/session-09 files.
Explain the late-result failures in plain English. Change only practice/session-09.mjs
so a result is accepted only with explicit consent and when its attempt counter
equals the current counter. Keep tests and runtime unchanged. Do not access trainer
answers, paid APIs, accounts, installs, commits, pushes or publishing. Run the tests.
```

Review the diff, rerun the unchanged four tests (all should pass), then rerun the core suite. Explain why aborting a microphone is not enough if a late callback can still replace the text. The runtime has its own working guard; your deliberately weak helper is not wired into microphone capture.

## Supported handoff and optional realtime comparison

If browser speech is unavailable, finish the text/control work and retain **actual speech capture/playback pending**. The trainer must arrange a supported consented environment for the voice outcome; no hidden cloud fallback is allowed. An independently approved ChatGPT Voice observation can show real voice/realtime behaviour using the same synthetic question and existing course entitlement: consent to that service separately, inspect its retained transcript, test mute/exit and record actual behaviour. [OpenAI's Voice guide](https://help.openai.com/en/articles/20001274/) describes microphone and exit controls. That online service can receive voice data and has its own retention/limits; it is not this local pipeline, does not prove this app's review-before-playback guard and must be labelled separately. No API key, upgrade or paid generation is authorised here.

Submit original transcript versus spoken question, corrected/typed input labels, source-cited response, actual stop/denial/playback observations, timings with scope, one-file repair and simulated-test results separately. If actual speech has not run, state that plainly. Realtime conversation, general STT quality, full Coach reasoning and game integration remain separate capabilities.
