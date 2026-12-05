export function acceptSpeechResult(currentEpoch, resultEpoch, hasConsent) {
  // Deliberate learner bug: a late result may belong to a stopped microphone run.
  return hasConsent === true;
}
