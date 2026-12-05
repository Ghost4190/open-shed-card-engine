// Provider-neutral boundary. No provider implementation or canned interpretation.
// An approved future adapter implements interpret({ bytes, mimeType, signal }) -> this object.
export function validateVisionResult(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).sort().join(',') !== 'color,uncertain,value') throw new Error('Expected exactly color, value and uncertain');
  if (![null,'red','blue','green','yellow'].includes(value.color) || !(value.value === null || Number.isInteger(value.value) && value.value >= 0 && value.value <= 9) || typeof value.uncertain !== 'boolean') throw new Error('Unsupported visible-field value');
  if (!value.uncertain && (value.color === null || value.value === null)) throw new Error('Missing fields must be uncertain');
  return { color: value.color, value: value.value, uncertain: value.uncertain };
}
export function compareVisionResult(actual, expected) {
  const value = validateVisionResult(actual);
  return { matches: ['color','value','uncertain'].map(field => ({field,actual:value[field],expected:expected[field],matches:value[field] === expected[field]})), provenance: 'learner-entered actual model output; not independently verified', executedMoves: 0 };
}
