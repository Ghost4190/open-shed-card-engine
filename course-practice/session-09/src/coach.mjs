// Exact teaching phrase routing, not a language model or open-ended interpretation.
export function checkedReply(question, rules) {
  if (typeof question !== 'string' || question.length > 240) throw new Error('Use a question of at most 240 characters');
  const q = question.trim().toLowerCase().replace(/[?.!]+$/,'');
  const id = ({ 'how many players can play open shed': 'players', 'what is the stacking rule': 'stacking', 'how is a playable card chosen': 'turn', 'is optional scoring enabled': 'scoring' })[q];
  const source = id && rules.find(rule => rule.id === id);
  if (!source) return {status:'abstained',text:'I cannot answer that question from this small approved phrase set. Use one of the four documented questions or ask your trainer.',citation:null,executedMoves:0};
  return {status:'supported',text:source.text,citation:{id:source.id,guideVersion:source.guideVersion,rulesVersion:source.rulesVersion,upstreamCommit:source.upstreamCommit},executedMoves:0};
}
