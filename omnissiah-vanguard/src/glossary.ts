import { GLOSSARY } from './codex';

export interface KeywordEntry {
  term: string;
  text: string;
}

function glossText(term: string): string {
  return GLOSSARY.find((entry) => entry.term === term)?.text ?? '';
}

const KIND_GLOSS: KeywordEntry[] = [
  { term: 'RITE', text: 'Damage rites: the strikes that burn the tomb\'s machines - Las-Prayer, Severance, Melta-Chant and their kin.' },
  { term: 'BENEDICTION', text: 'Blessings the priest casts on himself: armor, healing, energy, draws, veils and blood-paid surges.' },
  { term: 'RITUAL', text: 'Field rites laid on the vault itself: sanctified ground, turrets, scans, grav-wells and suppression.' },
  { term: 'PROTOCOL', text: 'Movement and logistics: free steps, draws, energy tithes, overwatch and brands.' },
  { term: 'STANCE', text: glossText('WEAPON STANCES') },
];

const DOCTRINE_GLOSS: KeywordEntry[] = [
  { term: 'SANCTIFIER', text: 'Aligned doctrine: sanctified ground deals +3 damage.' },
  { term: 'LASH-DANCER', text: 'Aligned doctrine: rites deal +1 damage.' },
  { term: 'WARDEN', text: 'Aligned doctrine: armor each round scales with warden cards.' },
  { term: 'SKIRMISHER', text: 'Aligned doctrine: hand size 6.' },
  { term: 'LITANIST', text: 'Aligned doctrine: status applications gain +1 stack.' },
  { term: 'ENTROPY-WEAVER', text: 'Aligned doctrine: ending a turn below half integrity grants 1 armor.' },
];

const ALIAS_GLOSS: KeywordEntry[] = [
  { term: 'SANCTIFY', text: glossText('SANCTIFIED GROUND') },
  { term: 'SANCTIFIED', text: glossText('SANCTIFIED GROUND') },
  { term: 'TUNED', text: glossText('TUNE (RITE)') },
  { term: 'HAZARD', text: glossText('HAZARD TERRAIN') },
  { term: 'BRAND', text: glossText('BRANDED') },
  { term: 'LIVING-METAL', text: glossText('LIVING METAL') },
  { term: 'ZEALOT', text: glossText('WEAPON STANCES') },
  { term: 'AEGIS', text: glossText('WEAPON STANCES') },
  { term: 'LUMEN', text: glossText('LUMEN STANCE') },
];

const RESOURCE_GLOSS: KeywordEntry[] = [
  { term: 'DATA-CRANZ', text: glossText('DATA-CRANZ') },
  { term: 'INTEGRITY', text: glossText('INTEGRITY') },
  { term: 'PARTS', text: glossText('PARTS') },
];

export const KEYWORD_TERMS: ReadonlyMap<string, string> = new Map(
  [...GLOSSARY, ...KIND_GLOSS, ...DOCTRINE_GLOSS, ...ALIAS_GLOSS, ...RESOURCE_GLOSS]
    .filter((entry) => entry.text !== '' && !entry.term.includes('(') && !entry.term.includes(':'))
    .map((entry) => [entry.term.toUpperCase(), entry.text]),
);

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let keywordPattern: RegExp | null = null;

function matchPattern(): RegExp {
  if (keywordPattern === null) {
    const keys = [...KEYWORD_TERMS.keys()].sort((a, b) => b.length - a.length);
    keywordPattern = new RegExp(`\\b(${keys.map(escapeRegExp).join('|')})\\b`, 'gi');
  }
  return keywordPattern;
}

export function wrapKeywords(text: string): string {
  return text.replace(matchPattern(), (match) =>
    `<span class="keyword" data-term="${match.toUpperCase()}">${match}</span>`);
}

export function glossaryFor(term: string): string | undefined {
  return KEYWORD_TERMS.get(term.toUpperCase());
}

const POP_ID = 'glossary-pop';

function popElement(): HTMLElement | null {
  return document.getElementById(POP_ID);
}

