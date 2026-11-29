import { CARDS, type CardDef, type CardEffect } from './cards';

export type UpgradeKind = 'sanctify' | 'tune';

export type UpgradeMap = Record<string, UpgradeKind>;

export const TUNE_SLOTS_PER_RUN = 3;

export interface Upgradable {
  upgrades: UpgradeMap;
  tunesUsed?: number;
  tuneSlotsBonus?: number;
  fusedCards?: CardDef[];
}

export interface FusedCardDef extends CardDef {
  fused: true;
  fusedFrom: [string, string];
}

export const FUSED_ID_PREFIX = 'fused:';

export function fusedId(a: string, b: string): string {
  return `${FUSED_ID_PREFIX}${a}+${b}`;
}

export function isFusedId(id: string): boolean {
  return id.startsWith(FUSED_ID_PREFIX);
}

export function parseFusedId(id: string): [string, string] | null {
  if (!isFusedId(id)) return null;
  const halves = id.slice(FUSED_ID_PREFIX.length).split('+');
  if (halves.length !== 2) return null;
  return [halves[0]!, halves[1]!];
}

export const UPGRADE_BONUS: Record<string, number> = {
  'las-prayer': 1,
  'las-volley': 1,
  'severance': 1,
  'plasmic-hymn': 1,
  'rad-cleansing': 1,
  'skull-reaper': 1,
  'melta-chant': 1,
  'binharic-lash': 1,
  'machine-blessing': 1,
  'repair-litany': 1,
  'litany-of-defiance': 1,
  'overcharge-grid': 1,
  'flesh-is-weak': 1,
  'servo-skull': 1,
  'consecrate': 1,
  'consecrated-ground': 1,
  'servitor-turret': 1,
  'grav-anchor': 1,
  'cog-step': 1,
  'binary-chant': 1,
  'rite-of-calculation': 1,
  'stasis-hymn': 1,
  'phosphor-blast': 1,
  'transonic-wave': 1,
  'rite-of-rust': 1,
  'grav-imploder': 1,
  'iron-casing': 1,
  'combat-stimulant': 1,
  'veil-of-mirrors': 1,
  'servitor-pack': 1,
  'grav-well': 1,
  'binharic-whispers': 1,
  'censure-beam': 1,
  'rite-of-supplication': 1,
  'ferric-torch': 1,
  'iron-vigil': 1,
  'threnody-of-rust': 1,
  'servo-stride': 1,
  'zealot-stance': 1,
  'aegis-stance': 1,
  'overwatch-rite': 1,
  'plasma-vent': 1,
  'raster-collapse': 1,
  'litany-sequence': 1,
  'binary-relay': 1,
  'ferro-blessing': 1,
  'servo-aegis': 1,
  'cudgel-of-faith': 1,
  'entropic-imposition': 1,
  'entropy-cascade': 1,
  'entropic-reckoning': 1,
  'dissolution-psalm': 1,
  'firewall-litany': 1,
  'censure-mark': 1,
  'twin-consecration': 1,
  'sanctified-blast': 1,
  'auspex-litany': 1,
  'lumen-stance': 1,
  'revealing-chorus': 1,
  'vent-shielding': 1,
  'data-overclock': 1,
  'suppression-hymn': 1,
  'vital-circuit': 1,
  'sanguine-offering': 1,
  'binary-tithe': 1,
  'shield-breaker-rite': 1,
  'phase-lock-litany': 1,
  'gas-filtration': 1,
  'waaagh-dampener': 1,
  'momentum-denial': 1,
  'corruption-conversion': 1,
  'choir-counter-song': 1,
  'crusaders-tithe': 1,
  'debt-ledger': 1,
  'mechadendrite-lash': 1,
  'electoo-overload': 1,
  'sacred-unguents': 1,
  'rite-of-setebos': 1,
  'sacrificial-battery': 1,
  'canticle-of-ignition': 1,
  'canticle-of-absolution': 1,
  'chorister-protocol': 1,
  'doxology-of-the-deeps': 1,
  'imperative-conqueror': 1,
  'imperative-protector': 1,
  'repair-cantor': 1,
  'servitor-drill': 1,
  'datasmiths-verdict': 1,
};

const CARDS_BY_ID = new Map(CARDS.map((card) => [card.id, card]));

export function resolveCard(id: string, fusedCards: readonly CardDef[] | undefined): CardDef | null {
  const fused = fusedCards?.find((card) => card.id === id);
  if (fused) return fused;
  return CARDS_BY_ID.get(id) ?? null;
}

export function sanctifyBonus(cardId: string): number {
  const fused = parseFusedId(cardId);
  if (fused) {
    return (UPGRADE_BONUS[fused[0]] ?? 0) + (UPGRADE_BONUS[fused[1]] ?? 0);
  }
  return UPGRADE_BONUS[cardId] ?? 0;
}

export function canUpgrade(run: Upgradable, cardId: string): boolean {
  return run.upgrades[cardId] === undefined;
}

export function tuneSlotBudget(run: Upgradable): number {
  return TUNE_SLOTS_PER_RUN + (run.tuneSlotsBonus ?? 0);
}

export function hasTuneSlots(run: Upgradable): boolean {
  return (run.tunesUsed ?? 0) < tuneSlotBudget(run);
}

export function applyUpgrade<T extends Upgradable>(run: T, cardId: string, kind: UpgradeKind): T {
  if (!canUpgrade(run, cardId)) return run;
  if (kind === 'tune' && !hasTuneSlots(run)) return run;
  const next = { ...run, upgrades: { ...run.upgrades, [cardId]: kind } };
  if (kind === 'tune') next.tunesUsed = (run.tunesUsed ?? 0) + 1;
  return next;
}