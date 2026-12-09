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

export function tunesLeft(run: Upgradable): number {
  return tuneSlotBudget(run) - (run.tunesUsed ?? 0);
}

export function isTuned(upgrades: UpgradeMap, cardId: string): boolean {
  return upgrades[cardId] === 'tune';
}

export function upgradeBonus(upgrades: UpgradeMap, cardId: string): number {
  return upgrades[cardId] === 'sanctify' ? sanctifyBonus(cardId) : 0;
}

export function effectiveCost(card: CardDef, run: Upgradable): number {
  return isTuned(run.upgrades, card.id) ? Math.max(0, card.cost - 1) : card.cost;
}

export function boostedEffect(effect: CardEffect, bonus: number): CardEffect {
  if (bonus === 0) return effect;
  switch (effect.kind) {
    case 'damage':
    case 'heal':
    case 'armor':
    case 'energy':
    case 'draw':
      return { ...effect, amount: effect.amount + bonus };
    case 'scan':
    case 'stasis':
      return { ...effect, turns: effect.turns + bonus };
    case 'sanctify':
      return { ...effect, range: effect.range + bonus };
    case 'pull':
    case 'moveStep':
      return { ...effect, distance: effect.distance + bonus };
    case 'summonTurret':
      return { ...effect, damage: effect.damage + bonus };
    case 'summonCantor':
      return { ...effect, heal: effect.heal + bonus };
    case 'turretConqueror':
      return { ...effect, bonus: effect.bonus + bonus };
    case 'turretVerdict':
      return { ...effect, amount: effect.amount + bonus };
    case 'timedHazard':
      return { ...effect, damage: effect.damage + bonus };
    case 'weaken':
      return { ...effect, amount: effect.amount + bonus };
    case 'implode':
      return { ...effect, damage: effect.damage + bonus };
    case 'moveBonus':
      return { ...effect, amount: effect.amount + bonus };
    case 'veil':
      return { ...effect, hits: effect.hits + bonus };
    case 'gravWell':
      return { ...effect, turns: effect.turns + bonus };
    case 'charge':
      return { ...effect, damage: effect.damage + bonus };
    case 'armorHeal':
      return { ...effect, armor: effect.armor + bonus };
    case 'entropicApply':
      return { ...effect, stacks: effect.stacks + bonus };
    case 'entropicWave':
      return { ...effect, stacks: effect.stacks + bonus };
    case 'entropicDetonate':
      return { ...effect, damage: effect.damage + bonus };
    case 'firewall':
      return { ...effect, perStack: effect.perStack + bonus };
    case 'sanctifiedStrike':
      return { ...effect, per: effect.per + bonus };
    case 'ventArmor':
      return { ...effect, amount: effect.amount + bonus };
    case 'stance':
    case 'overwatch':
    case 'brand':
    case 'overclock':
    case 'suppressRepair':
    case 'bless':
    case 'momentumDenial':
    case 'debtLedger':
    case 'turretProtector':
      return effect;
    case 'shieldBreak':
      return { ...effect, amount: effect.amount + bonus };
    case 'phaseLock':
    case 'gasFilter':
    case 'waaghDampen':
      return { ...effect, turns: effect.turns + bonus };
    case 'corruptionConversion':
    case 'choirCounterSong':
      return { ...effect, perStack: effect.perStack + bonus };
    case 'gainParts':
      return { ...effect, amount: effect.amount + bonus };
    case 'cleanseSelf':
      return { ...effect, stacks: effect.stacks + bonus };
    case 'turretBattery':
      return { ...effect, bonus: effect.bonus + bonus };
    case 'canticleStrike':
    case 'canticleWard':
    case 'raiseChoir':
      return { ...effect, amount: effect.amount + bonus };
    case 'canticleSanctify':
      return { ...effect, range: effect.range + bonus };
  }
}

export function cardEffects(card: CardDef): CardEffect[] {
  const halves = parseFusedId(card.id) ?? (card as Partial<FusedCardDef>).fusedFrom ?? null;
  if (!halves) {
    return card.second ? [card.effect, card.second] : [card.effect];
  }
  const resolved = halves.map((id) => CARDS_BY_ID.get(id));
  if (resolved.some((half) => half === undefined)) return [card.effect];
  return resolved.flatMap((half) => cardEffects(half!));
}

export type TargetNeed = 'none' | 'unit' | 'tile';

export function effectTargetNeed(effect: CardEffect): TargetNeed {
  switch (effect.kind) {
    case 'damage':
      return effect.shape === 'single' ? 'unit' : 'none';
    case 'pull':
    case 'weaken':
    case 'timedHazard':
    case 'charge':
    case 'entropicApply':
    case 'entropicDetonate':
    case 'sanctifiedStrike':
    case 'brand':
    case 'suppressRepair':
    case 'shieldBreak':
    case 'phaseLock':
    case 'waaghDampen':
    case 'momentumDenial':
    case 'canticleStrike':
    case 'turretVerdict':
      return 'unit';
    case 'sanctify':
      return effect.shape === 'tile' ? 'tile' : 'none';
    case 'canticleSanctify':
      return 'tile';
    case 'summonTurret':
    case 'summonCantor':
    case 'gravWell':
    case 'moveStep':
      return 'tile';
    default:
      return 'none';
  }
}

export function effectTileNeeds(effect: CardEffect): number {
  if (effect.kind === 'sanctify') return effect.shape === 'tile' ? effect.count ?? 1 : 0;
  if (effect.kind === 'summonTurret') return effect.count ?? 1;
  return effectTargetNeed(effect) === 'tile' ? 1 : 0;
}

export type CastStageNeed = 'unit' | 'tile';

export function cardTargetStages(card: CardDef): CastStageNeed[] {
  return cardEffects(card).flatMap((effect) => {
    const need = effectTargetNeed(effect);
    if (need === 'none') return [];
    if (need === 'tile') return Array(effectTileNeeds(effect)).fill('tile') as CastStageNeed[];
    return [need];
  });
}

export function boostedCardEffects(card: CardDef, bonus: number): CardEffect[] {
  return cardEffects(card).map((effect) => boostedEffect(effect, bonus));
}

export interface UpgradedCardView {
  cost: number;
  sanctified: boolean;
  tuned: boolean;
  bonusLabel: string | null;
}

const BONUS_UNITS: Record<CardEffect['kind'], string | null> = {
  damage: 'DAMAGE',
  heal: 'HEALING',
  armor: 'ARMOR',
  energy: 'ENERGY',
  draw: 'CARD',
  scan: 'SCAN TURN',
  sanctify: 'RANGE',
  summonTurret: 'TURRET DAMAGE',
  pull: 'PULL DISTANCE',
  stasis: 'TURN',
  moveStep: 'STEP',
  timedHazard: 'DAMAGE',
  weaken: 'WEAKEN',
  implode: 'DAMAGE',
  moveBonus: 'MOVE',
  veil: 'MIRRORED HIT',
  gravWell: 'TURN',
  charge: 'DAMAGE',
  armorHeal: 'ARMOR',
  entropicApply: 'STACK',
  entropicWave: 'STACK',
  entropicDetonate: 'DAMAGE',
  firewall: 'DAMAGE PER STACK',
  brand: null,
  sanctifiedStrike: 'DAMAGE',
  ventArmor: 'ARMOR',
  overclock: null,
  suppressRepair: null,
  stance: null,
  overwatch: null,
  bless: null,
  shieldBreak: 'DAMAGE',
  phaseLock: 'TURN',
  gasFilter: 'TURN',
  waaghDampen: 'TURN',
  momentumDenial: null,
  corruptionConversion: 'DAMAGE PER STACK',
  choirCounterSong: 'DAMAGE PER STACK',
  gainParts: 'PART',
  debtLedger: null,
  cleanseSelf: 'STACK',
  turretBattery: 'DAMAGE',
  turretConqueror: 'DAMAGE',
  turretProtector: null,
  summonCantor: 'HEALING',
  turretVerdict: 'DAMAGE',
  canticleStrike: 'DAMAGE',
  canticleWard: 'ARMOR',
  canticleSanctify: 'RANGE',
  raiseChoir: 'RISE',
};

export function effectBonusLabel(effect: CardEffect, bonus: number): string | null {
  const unit = BONUS_UNITS[effect.kind];
  return unit === null ? null : `+${bonus} ${unit}`;
}

export function cardBonusLabel(card: CardDef, bonus: number): string | null {
  const labels = [...new Set(cardEffects(card)
    .map((effect) => effectBonusLabel(effect, bonus))
    .filter((label) => label !== null))];
  return labels.length === 0 ? null : labels.join(' - ');
}

export function upgradedCardView(card: CardDef, run: Upgradable): UpgradedCardView {
  const bonus = upgradeBonus(run.upgrades, card.id);
  return {
    cost: effectiveCost(card, run),
    sanctified: bonus > 0,
    tuned: isTuned(run.upgrades, card.id),
    bonusLabel: bonus > 0 ? cardBonusLabel(card, bonus) : null,
  };
}

export type UpgradeRefusal = 'already-upgraded' | 'no-tune-slots' | 'no-bless-number';

export interface UpgradePreview {
  cardId: string;
  name: string;
  costBefore: number;
  costAfter: number;
  bonusLabel: string | null;
  allowed: boolean;
  refusal: UpgradeRefusal | null;
}

export function upgradePreview(card: CardDef, run: Upgradable, kind: UpgradeKind): UpgradePreview {
  const costBefore = effectiveCost(card, run);
  const bonusLabel = kind === 'sanctify' ? cardBonusLabel(card, sanctifyBonus(card.id)) : null;
  let refusal: UpgradeRefusal | null = null;
  if (!canUpgrade(run, card.id)) refusal = 'already-upgraded';
  else if (kind === 'tune' && !hasTuneSlots(run)) refusal = 'no-tune-slots';
  else if (kind === 'sanctify' && bonusLabel === null) refusal = 'no-bless-number';
  return {
    cardId: card.id,
    name: card.name,
    costBefore,
    costAfter: kind === 'tune' ? Math.max(0, costBefore - 1) : costBefore,
    bonusLabel,
    allowed: refusal === null,
    refusal,
  };
}

export interface UpgradeEntry {
  id: string;
  name: string;
  count: number;
  cost: number;
  sanctified: boolean;
  tuned: boolean;
}

export function upgradeEntries(deck: string[], run: Upgradable): UpgradeEntry[] {
  const counts = new Map<string, number>();
  for (const id of deck) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts.entries()].map(([id, count]) => {
    const def = resolveCard(id, run.fusedCards);
    if (!def) throw new Error(`unknown card ${id} in deck`);
    return {
      id,
      name: def.name,
      count,
      cost: effectiveCost(def, run),
      sanctified: upgradeBonus(run.upgrades, id) > 0,
      tuned: isTuned(run.upgrades, id),
    };
  });
}
