export function acceptSpeechResult(currentEpoch, resultEpoch, hasConsent) {
  return hasConsent === true && resultEpoch === currentEpoch;
}
