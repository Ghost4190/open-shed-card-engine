export function mayUseObservation(observation) {
  // Deliberate learner bug: an uncertain result is not a usable observation.
  return observation?.status !== 'unsupported';
}
