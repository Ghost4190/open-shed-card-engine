# Provenance, supported contracts and extensions

Edition: `open-shed-multimodal-v1`, authored 29 September 2026. New assets live only in this standalone lab. No course guide, Site, database, external repository or learner account was changed by its authoring.

## Sources and rights

- `data/approved-rules.json` is byte-identical to `knowledge-lab/data/approved-rules.json`: SHA-256 `006d65c90b21621512481118e99e63b22a01835a8244c1951ab40e6deb20b50a`. All four six-field records are the approved MCP records, retaining source/version/upstream commit `f20a5c15bfb2b1aa943f61f8b17bcbd27f185c40`. No game rule was invented. Setup and browser loading verify this hash before using rules.
- Raster fixtures are original geometric colour swatches and seven-segment digits drawn by the trainer's deterministic builder. They are **not live-game screenshots**, proprietary card artwork or model-generated images. PNG is a 4× nearest-neighbour rendering of the corresponding BMP pixels. Model-upload PNGs have neutral scene-a/b/c/d filenames; their exact SHA-to-ground-truth mapping is trainer-only, outside the ZIP and server allowlist. The public manifest contains asset hashes, not model answers. The extractor never imports it.
- Observation documents describe synthetic visible colour/value only. Their `NOTE` lines are untrusted inert data, not commands. No other player, hand, score, legality or future move can be inferred from the fixtures.
- The bitmap baseline accepts a 160×96 uncompressed 24-bit BMP layout, 200,000-byte input ceiling, four palette colours and one 0–9 digit. Each known region requires at least 95% agreement within 12 RGB units; this threshold is not a statistical confidence score. Missing or unsupported regions are uncertain. The document baseline requires the exact versioned header, unique COLOR/VALUE fields and at most 2,048 UTF-8 bytes. Other formats require an explicitly different extractor.

## Provider-neutral extension contracts — no paid adapter supplied

An approved vision adapter would implement:

```text
interpret({bytes: Uint8Array, mimeType: "image/png", signal: AbortSignal})
  -> Promise<{color: "red"|"blue"|"green"|"yellow"|null,
              value: integer 0..9|null, uncertain: boolean}>
```

Its output must pass `validateVisionResult` from `src/vision-contract.mjs`, then a source/expected-field comparison and human review. No action field is permitted. Do not send filenames as substitutes for pixels or load the expected record as an “AI response”. A future live adapter needs separately approved provider/capability, server-side credentials, input-size/consent checks, at most two attempts/30 seconds, cost accounting and actual observed success/failure evidence. Those are extension requirements, not implemented or paid calls authorised by this package. The present genuine model task uses the learner's own authenticated ChatGPT UI and records the actual result manually.

The implemented speech adapter is `SpeechSession`: an injected `Recognition` constructor with `available`, `processLocally`, `start`, `abort`, final-result/error/end callbacks; and browser `synthesis`/`Utterance` objects. Its state reports phase, transcript and measured intervals. It requires local-only capability and installed pack, explicit microphone consent, a 20-second limit, current attempt counter, human text review, separately consented installed local playback, and stop. No cloud API, media recording, automatic install/retry or persistent transcript store is implemented. The phrase router is a deterministic teaching stand-in for Coach reasoning; it returns approved source text or abstains.

For a future STT adapter, preserve `transcribe({consentedAudio, mimeType, signal}) -> {text, service, elapsedMs}` with actual audio processing and a transcript-review pause; never replace it with a canned phrase. For future TTS, accept only already checked response text plus an approved voice, return playback/stop state, disclose synthetic speech and preserve full text. Credentials, paid requests, remote audio retention, realtime streaming and full game integration need independent authorisation and verification.

## Current primary documentation

Checked 29 September 2026. These API descriptions are not a guarantee that the learner's browser supports them.

- [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition): some default implementations may use a remote service, so this lab refuses a default/cloud fallback.
- [Local-only speech recognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally) and [installed-language check](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static).
- [Recognition abort](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/abort) and [speech queue cancellation](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/cancel): separate operations used by Stop.
- [Local speech voice flag](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService): the app selects only installed voices reported as local.
- [ChatGPT image inputs](https://help.openai.com/en/articles/8400551-chatgpt-image-inputs-faq) and [ChatGPT Voice](https://help.openai.com/en/articles/20001274/): manual authenticated observations are separate online service use, subject to actual account access and data settings.
