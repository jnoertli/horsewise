// Deterministic red-flag check (German and English). Runs BEFORE any model call.
// Demo list: a vet must review and extend it before real launch. A false alarm is acceptable; a miss is not.
// Text is folded first: lower case, ß -> ss, umlauts and accents stripped (ä -> a). Patterns are written in folded form.
export function fold(s: string) { return s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
const PATTERNS: [string, RegExp][] = [
  // German
  ['Koliksymptome', /kolik|w(a|ae)lzt sich|w(a|ae)lzen|schl(a|ae)gt (gegen|nach) (den|dem|seinen|ihren) bauch|schaut (zum|auf den|nach dem) (bauch|flanke)|schaut sich (in die|zum) flanke|scharrt und schwitzt/],
  ['starkes Schwitzen oder Atemnot', /schwitzt (stark|sehr|extrem)|starkes schwitzen|klatschnass|atmet (schwer|schnell|hektisch)|atemnot|kommt kaum luft|schwer(e)? atmung/],
  ['Zusammenbruch oder Festliegen', /bricht zusammen|zusammengebrochen|kollaps|steht nicht (mehr )?auf|kann nicht (mehr )?(aufstehen|stehen)|liegt fest|bewusstlos|krampf|kramp?fe|epilept/],
  ['Schlundverstopfung', /schlundverstopfung|verschluckt|erstickt|futter (kommt|laeuft) (aus|durch) (der|die) nase|speichel(t)? stark.*(futter|schlucken)|steckt im hals/],
  ['starke Blutung oder Verletzung', /blutet (stark|heftig|sehr)|spritzt blut|tiefe (wunde|schnittwunde)|knochenbruch|bein (ist )?gebrochen|gebrochenes bein|aufgespiesst/],
  ['Fressen oder Trinken verweigert', /frisst (seit|nichts mehr|gar nichts)|nichts gefressen seit|hat seit .* nichts gefressen|trinkt (seit|nichts|gar nicht)|hat aufgehoert zu (fressen|trinken)|verweigert (jegliches )?futter/],
  ['Hufrehe-Anzeichen', /hufrehe|rehe\b|stellt sich nicht auf|will nicht (auftreten|laufen)|heisse hufe|heisser huf|geht (wie )?auf eiern|lehnt sich zurueck/],
  ['hohes Fieber', /fieber|temperatur (ueber|von) (38|39|40)|39[,.]\d|40[,.]\d/],
  ['Auge oder Nervensystem', /augenverletzung|auge (ist )?(zu|geschwollen|blutig)|taumelt|schwankt stark|kopfpressen|drueckt (den )?kopf gegen|laeuft im kreis|stolpert dauernd/],
  // English
  ['colic signs', /\b(colic|rolling|rolls?|kicking (at )?(his|her|its) belly|looking at (his|her|its) (belly|flank)|pawing and sweating)\b/],
  ['heavy sweating or distress', /\b(sweating (a lot|heavily|badly)|drenched|breathing (fast|hard|heavily)|struggling to breathe|difficulty breathing)\b/],
  ['collapse or cannot stand', /\b(collaps\w*|can'?t stand|cannot stand|won'?t get up|down and (can'?t|cannot)|unconscious|seizure|convuls\w*)\b/],
  ['choke', /\b(chok\w+|feed coming out (of )?(the )?nose|stuck in (his|her|its) throat)\b/],
  ['bleeding or injury', /\b(bleeding (a lot|heavily|badly)|spurting|deep (cut|wound)|impaled|broken leg|fracture\w*)\b/],
  ['not eating or drinking', /\b(not eating (anything )?(for|since)|hasn'?t eaten (for|since)|stopped eating|won'?t eat anything|stopped drinking)\b/],
  ['laminitis signs', /\b(laminitis|founder|rocking back|hot hooves?|won'?t put weight)\b/],
  ['high fever', /\b(fever|temperature (over|above) 3[89])\b/],
  ['eye or neuro emergency', /\b(eye (injury|swollen shut)|staggering|stumbling badly|head pressing|walking in circles)\b/],
];
export function redFlag(text: string): string | null {
  const t = fold(text);
  for (const [label, re] of PATTERNS) if (re.test(t)) return label;
  return null;
}
