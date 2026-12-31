// Deterministic red-flag check. Runs BEFORE any model call. Demo list: a vet must review and extend it before real launch.
const PATTERNS: [string, RegExp][] = [
  ['colic signs', /\b(colic|rolling|rolls?|kicking (at )?(his|her|its) belly|looking at (his|her|its) (belly|flank)|pawing and sweating)\b/i],
  ['heavy sweating or distress', /\b(sweating (a lot|heavily|badly)|drenched|breathing (fast|hard|heavily)|struggling to breathe|difficulty breathing)\b/i],
  ['collapse or cannot stand', /\b(collaps\w*|can'?t stand|cannot stand|won'?t get up|down and (can'?t|cannot)|unconscious|seizure|convuls\w*)\b/i],
  ['choke', /\b(chok\w+|feed coming out (of )?(the )?nose|stuck in (his|her|its) throat)\b/i],
  ['bleeding or injury', /\b(bleeding (a lot|heavily|badly)|spurting|deep (cut|wound)|impaled|broken leg|fracture\w*)\b/i],
  ['not eating or drinking', /\b(not eating (anything )?(for|since)|hasn'?t eaten (for|since)|stopped eating|won'?t eat anything|stopped drinking)\b/i],
  ['laminitis signs', /\b(laminitis|founder|rocking back|hot hooves?|won'?t put weight)\b/i],
  ['high fever', /\b(fever|temperature (over|above) 3[89])\b/i],
  ['eye or neuro emergency', /\b(eye (injury|swollen shut)|staggering|stumbling badly|head pressing|walking in circles)\b/i],
];
export function redFlag(text: string): string | null {
  for (const [label, re] of PATTERNS) if (re.test(text)) return label; return null;
}
