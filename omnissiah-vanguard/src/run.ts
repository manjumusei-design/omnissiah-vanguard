import { CARDS, type CardDef } from './cards';
import { STARTER_DECK } from './combat';
import type { EnemyTypeId } from './enemies';
import type { ModifierId } from './modifiers';
import { RELICS } from './relics';

export type { ModifierId };
import { cardTargetStages, fusedId, isFusedId, type FusedCardDef, type UpgradeMap } from './upgrades';

export const DECK_CAP = 30;

export type DoctrineId = 'sanctifier' | 'lash-dancer' | 'warden' | 'skirmisher' | 'litanist' | 'entropy-weaver' | 'purgation' | 'transcendent' | 'cantor' | 'datasmith';

export const DOCTRINES: Record<string, DoctrineId> = {
  consecrate: 'sanctifier',
  'consecrated-ground': 'sanctifier',
  'rad-cleansing': 'sanctifier',
  severance: 'lash-dancer',
  'melta-chant': 'lash-dancer',
  'skull-reaper': 'lash-dancer',
  'binharic-lash': 'lash-dancer',
  'cog-step': 'lash-dancer',
  'machine-blessing': 'warden',
  'repair-litany': 'warden',
  'servitor-turret': 'warden',
  'servo-skull': 'skirmisher',
  'binary-chant': 'skirmisher',
  'rite-of-calculation': 'skirmisher',
  'stasis-hymn': 'skirmisher',
  'censure-beam': 'sanctifier',
  'rite-of-supplication': 'sanctifier',
  'ferric-torch': 'lash-dancer',
  'threnody-of-rust': 'lash-dancer',
  'iron-vigil': 'warden',
  'servo-stride': 'skirmisher',
  'zealot-stance': 'lash-dancer',
  'aegis-stance': 'warden',
  'overwatch-rite': 'warden',
  'plasma-vent': 'lash-dancer',
  'raster-collapse': 'lash-dancer',
  'litany-sequence': 'skirmisher',
  'binary-relay': 'skirmisher',
  'ferro-blessing': 'warden',
  'servo-aegis': 'warden',
  'cudgel-of-faith': 'lash-dancer',
  'entropic-imposition': 'litanist',
  'entropy-cascade': 'litanist',
  'entropic-reckoning': 'litanist',
  'dissolution-psalm': 'litanist',
  'firewall-litany': 'litanist',
  'censure-mark': 'litanist',
  'revealing-chorus': 'litanist',
  'suppression-hymn': 'litanist',
  'vital-circuit': 'entropy-weaver',
  'sanguine-offering': 'entropy-weaver',
  'binary-tithe': 'entropy-weaver',
  'data-overclock': 'entropy-weaver',
  'twin-consecration': 'sanctifier',
  'sanctified-blast': 'sanctifier',
  'auspex-litany': 'skirmisher',
  'lumen-stance': 'skirmisher',
  'vent-shielding': 'skirmisher',
  'shield-breaker-rite': 'purgation',
  'phase-lock-litany': 'purgation',
  'waaagh-dampener': 'purgation',
  'momentum-denial': 'purgation',
  'corruption-conversion': 'purgation',
  'choir-counter-song': 'purgation',
  'gas-filtration': 'warden',
  'crusaders-tithe': 'entropy-weaver',
  'debt-ledger': 'skirmisher',
  'mechadendrite-lash': 'transcendent',
  'electoo-overload': 'transcendent',
  'sacred-unguents': 'transcendent',
  'rite-of-setebos': 'transcendent',
  'sacrificial-battery': 'transcendent',
  'canticle-of-ignition': 'cantor',
  'canticle-of-absolution': 'cantor',
  'chorister-protocol': 'cantor',
  'doxology-of-the-deeps': 'cantor',
  'imperative-conqueror': 'datasmith',
  'imperative-protector': 'datasmith',
  'repair-cantor': 'datasmith',
  'servitor-drill': 'datasmith',
  'datasmiths-verdict': 'datasmith',
};

export type DoctrineHints = Record<DoctrineId, number>;

export const SYNERGY_THRESHOLD = 4;

const DOCTRINE_KEYS = ['sanctifier', 'lash-dancer', 'warden', 'skirmisher', 'litanist', 'entropy-weaver', 'purgation', 'transcendent', 'cantor', 'datasmith'] as const;

export function doctrineSynergies(deck: string[]): DoctrineId[] {
  const counts = new Map<DoctrineId, number>();
  for (const id of deck) {
    const doctrine = DOCTRINES[id];
    if (doctrine) counts.set(doctrine, (counts.get(doctrine) ?? 0) + 1);
  }
  return DOCTRINE_KEYS.filter((doctrine) => (counts.get(doctrine) ?? 0) >= SYNERGY_THRESHOLD);
}

export type CrusadeId = 'bare-augmetics' | 'litany-of-debt' | 'silent-rites' | 'marked-by-the-void';

export interface Crusade {
  id: CrusadeId;
  name: string;
  drawback: string[];
  payoff: string[];
}

export const CRUSADE_IDS: CrusadeId[] = [
  'bare-augmetics',
  'litany-of-debt',
  'silent-rites',
  'marked-by-the-void',
];

export const CRUSADES: Record<CrusadeId, Crusade> = {
  'bare-augmetics': {
    id: 'bare-augmetics',
    name: 'BARE AUGMETICS',
    drawback: [
      'Deploy at 20 of 30 integrity.',
      'The forge sanctum withholds its rejuvenation.',
    ],
    payoff: ['Every kill tithes 2 extra parts.'],
  },
  'litany-of-debt': {
    id: 'litany-of-debt',
    name: 'LITANY OF DEBT',
    drawback: ['Genetor Lokh-77 marks the conclave\'s prices up by half again.'],
    payoff: ['The recovered data-cranz sings 1.5x louder at the final consecration.'],
  },
  'silent-rites': {
    id: 'silent-rites',
    name: 'SILENT RITES',
    drawback: ['Combo pricing is silenced: repeating a rite kind costs full price.'],
    payoff: ['One extra Tune slot is welded open from the start.'],
  },
  'marked-by-the-void': {
    id: 'marked-by-the-void',
    name: 'MARKED BY THE VOID',
    drawback: ['Every floor wakes strange: the calm roll is void.'],
    payoff: ['Every boss kill tithes 4 extra parts.'],
  },
};

export function drawCrusade(rng: () => number): CrusadeId {
  return CRUSADE_IDS[Math.floor(rng() * CRUSADE_IDS.length)]!;
}

export const CRUSADE_STARTING_INTEGRITY = 20;
export const CRUSADE_PARTS_PER_KILL = 2;
export const CRUSADE_BOSS_PARTS = 4;
export const CRUSADE_PRICE_MARKUP = 1.5;
export const CRUSADE_SCORE_MULTIPLIER = 1.5;

export function startingIntegrity(crusade: CrusadeId | null, maxHp: number): number {
  return crusade === 'bare-augmetics' ? Math.min(CRUSADE_STARTING_INTEGRITY, maxHp) : maxHp;
}

export function sanctumHealBlocked(crusade: CrusadeId | null): boolean {
  return crusade === 'bare-augmetics';
}

export function crusadePartsPerKill(crusade: CrusadeId | null): number {
  return crusade === 'bare-augmetics' ? CRUSADE_PARTS_PER_KILL : 0;
}

export function crusadeBossParts(crusade: CrusadeId | null): number {
  return crusade === 'marked-by-the-void' ? CRUSADE_BOSS_PARTS : 0;
}

export function genetorPrice(cost: number, crusade: CrusadeId | null): number {
  return crusade === 'litany-of-debt' ? Math.ceil(cost * CRUSADE_PRICE_MARKUP) : cost;
}

export function comboPricingBlocked(crusade: CrusadeId | null): boolean {
  return crusade === 'silent-rites';
}

export function crusadeScoreMultiplier(crusade: CrusadeId | null): number {
  return crusade === 'litany-of-debt' ? CRUSADE_SCORE_MULTIPLIER : 1;
}

export function acceptCrusade(run: RunState, id: CrusadeId): RunState {
  const sworn: RunState = { ...run, crusade: id };
  if (id === 'silent-rites') return { ...sworn, tuneSlotsBonus: sworn.tuneSlotsBonus + 1 };
  return sworn;
}

export type RewardKind = 'card' | 'relic';

export interface Reward {
  kind: RewardKind;
  id: string;
}

export interface RewardConditions {
  crusade?: CrusadeId | null;
  floorHasVent?: boolean;
}

function conditionalCardOfferable(def: CardDef, conditions: RewardConditions): boolean {
  const effects = [def.effect, ...(def.second ? [def.second] : [])];
  const needsVent = effects.some(
    (effect) => effect.kind === 'ventArmor' || effect.kind === 'overclock',
  );
  if (needsVent && conditions.floorHasVent === false) return false;
  const needsDebtCrusade = effects.some((effect) => effect.kind === 'debtLedger');
  if (needsDebtCrusade && conditions.crusade !== undefined && conditions.crusade !== 'litany-of-debt') {
    return false;
  }
  return true;
}

const RELIC_REWARD_CHANCE = 0.3;

const SIGNATURE_WEIGHT_MULTIPLIER = 2;

const HEAL_WEIGHT_BY_FLOOR: Record<number, number> = {
  1: 0.02,
  2: 0.1,
  3: 0.1,
  4: 0.05,
  5: 0.03,
  6: 0.03,
}

const HEAL_CAPACITY = 2;

const HEAL_CARD_IDS: ReadonlySet<string> = new Set(
  CARDS.filter((card) => card.effect.kind === 'heal').map((card) => card.id),
);

function deckHealCount(deck: string[]): number {
  return deck.filter((id) => HEAL_CARD_IDS.has(id)).length;
}

function healOfferWeight(deck: string[], floorNumber: number | undefined): number {
  const taper = floorNumber === undefined ? 0 : HEAL_WEIGHT_BY_FLOOR[floorNumber] ?? 0;
  const capacityLeft = Math.max(0, HEAL_CAPACITY - deckHealCount(deck));
  return taper * (capacityLeft / HEAL_CAPACITY);
}

function isStatusApplyingCard(def: CardDef): boolean {
  const effects = [def.effect, ...(def.second ? [def.second] : [])];
  return effects.some(
    (effect) => effect.kind === 'weaken'
      || effect.kind === 'entropicApply'
      || effect.kind === 'entropicWave'
      || effect.kind === 'firewall'
      || effect.kind === 'brand'
      || effect.kind === 'suppressRepair'
      || (effect.kind === 'damage' && (effect.corrupt === true || effect.scramble === true)),
  );
}

function isPurgationCard(def: CardDef): boolean {
  const effects = [def.effect, ...(def.second ? [def.second] : [])];
  return effects.some(
    (effect) => effect.kind === 'shieldBreak'
      || effect.kind === 'corruptionConversion'
      || effect.kind === 'choirCounterSong'
      || effect.kind === 'momentumDenial',
  );
}

function isTurretCard(def: CardDef): boolean {
  const effects = [def.effect, ...(def.second ? [def.second] : [])];
  return effects.some(
    (effect) => effect.kind === 'summonTurret'
      || effect.kind === 'summonCantor'
      || effect.kind === 'turretConqueror'
      || effect.kind === 'turretProtector'
      || effect.kind === 'turretVerdict',
  );
}

export function cardRewardWeight(id: string, dominant: DoctrineId | null, lead: number = 2): number {
  const def = CARDS.find((card) => card.id === id);
  if (!def) return 0;
  const aligned = dominant !== null && DOCTRINES[id] === dominant;
  const alignedShare = lead === 1 ? 0.5 : 0.6;
  const base = aligned
    ? alignedShare / CARDS.filter((card) => DOCTRINES[card.id] === dominant).length
    : 0.4 / CARDS.filter((card) => DOCTRINES[card.id] !== dominant).length;
  const signature = dominant === 'litanist' && isStatusApplyingCard(def)
    || dominant === 'entropy-weaver' && def.hpCost !== undefined
    || dominant === 'purgation' && isPurgationCard(def)
    || dominant === 'transcendent' && def.hpCost !== undefined
    || dominant === 'cantor' && def.canticle === true
    || dominant === 'datasmith' && isTurretCard(def);
  return signature ? base * SIGNATURE_WEIGHT_MULTIPLIER : base;
}

export interface RunState {
  deck: string[];
  fusedCards: FusedCardDef[];
  fightsWon: number;
  relics: string[];
  upgrades: UpgradeMap;
  kills: number;
  killsByType: Partial<Record<EnemyTypeId, number>>;
  encounteredByType: Partial<Record<EnemyTypeId, number>>;
  sentinelPhase2Survived: boolean;
  chambersCleared: number;
  floorsCleared: number;
  turns: number;
  tunesUsed: number;
  parts: number;
  tuneSlotsBonus: number;
  floorModifier: ModifierId | null;
  crusade: CrusadeId | null;
}

export const TUNE_SLOTS_PER_RUN = 3;

export function createRun(): RunState {
  return {
    deck: [...STARTER_DECK],
    fusedCards: [],
    fightsWon: 0,
    relics: [],
    upgrades: {},
    kills: 0,
    killsByType: {},
    encounteredByType: {},
    sentinelPhase2Survived: false,
    chambersCleared: 0,
    floorsCleared: 0,
    turns: 0,
    tunesUsed: 0,
    parts: 0,
    tuneSlotsBonus: 0,
    floorModifier: null,
    crusade: null,
  };
}

export function doctrineHintss(deck: string[]): DoctrineHints {
  const hints: DoctrineHints = {
    sanctifier: 0,
    'lash-dancer': 0,
    warden: 0,
    skirmisher: 0,
    litanist: 0,
    'entropy-weaver': 0,
    purgation: 0,
    transcendent: 0,
    cantor: 0,
    datasmith: 0,
  };
  for (const id of deck) {
    const doctrine = DOCTRINES[id];
    if (doctrine) hints[doctrine] += 1;
  }
  return hints;
}

export function dominantDoctrine(hints: DoctrineHints): DoctrineId | null {
  let best: DoctrineId | null = null;
  let tied = false;
  for (const doctrine of Object.keys(hints) as DoctrineId[]) {
    if (hints[doctrine] === 0) continue;
    if (best === null || hints[doctrine] > hints[best]) {
      best = doctrine;
      tied = false;
    } else if (hints[doctrine] === hints[best]) {
      tied = true;
    }
  }
  return tied ? null : best;
}

function doctrineLead(hints: DoctrineHints): number {
  const counts = (Object.values(hints) as number[]).sort((a, b) => b - a);
  return (counts[0] ?? 0) - (counts[1] ?? 0);
}

export function rollRewards(
  fightNumber: number,
  relics: string[],
  deck: string[],
  rng: () => number,
  floorNumber?: number,
  conditions: RewardConditions = {},
): Reward[] {
  if (deck.length >= DECK_CAP) return [];
  const hints = doctrineHints(deck);
  const dominant = dominantDoctrine(hints);
  const lead = doctrineLead(hints);
  const healWeight = healOfferWeight(deck, floorNumber);
  const weightOf = (id: string): number => {
    if (HEAL_CARD_IDS.has(id)) return cardRewardWeight(id, null) + healWeight;
    return cardRewardWeight(id, dominant, lead);
  };

  const remaining = CARDS
    .filter((card) => conditionalCardOfferable(card, conditions))
    .map((card) => card.id);
  const relicPool = Object.keys(RELICS).filter((id) => !relics.includes(id));
  const rewards: Reward[] = [];
  while (rewards.length < 3) {
    const relicOk = fightNumber >= 2 && relicPool.length > 0;
    const cardOk = remaining.length > 0;
    if (!relicOk && !cardOk) break;
    if (relicOk && (!cardOk || rng() < RELIC_REWARD_CHANCE)) {
      const index = Math.floor(rng() * relicPool.length);
      rewards.push({ kind: 'relic', id: relicPool.splice(index, 1)[0]! });
    } else {
      const total = remaining.reduce((sum, id) => sum + weightOf(id), 0);
      let roll = rng() * total;
      let picked = remaining.length - 1;
      for (let i = 0; i < remaining.length; i++) {
        roll -= weightOf(remaining[i]!);
        if (roll <= 0) {
          picked = i;
          break;
        }
      }
      rewards.push({ kind: 'card', id: remaining.splice(picked, 1)[0]! });
    }
  }
  return rewards;
}

export function rollConclaveVisit(
  run: RunState,
  rng: () => number,
  floorNumber?: number,
  floorHasVent?: boolean,
): { cards: Reward[]; shop: ShopVisit } {
  const shop: ShopVisit = { offers: rollShopStock(run.relics, rng), bought: [] };
  const shopRelics = shop.offers.flatMap((offer) =>
    offer.kind === 'relic' && offer.relicId !== undefined ? [offer.relicId] : []);
  const cards = rollRewards(
    run.fightsWon + 1,
    [...run.relics, ...shopRelics],
    run.deck,
    rng,
    floorNumber,
    { crusade: run.crusade, floorHasVent },
  );
  return { cards, shop };
}

export function addReward(run: RunState, cardId: string): RunState {
  if (run.deck.length >= DECK_CAP) return run;
  return {...run, deck: [...run.deck, cardId] };
}

export function purgeCard(run: RunState, cardId: string): RunState {
  const index = run.deck.indexOf(cardId);
  if (index === -1) return run;
  const deck = [...run.deck];
  deck.splice(index, 1);
  return { ...run, deck };
}

export const FUSION_COST = 12;

const FUSED_NAME_FIRSTS = [
  'Threnody',
  'Litany',
  'Canticle',
  'Psalm',
  'Anthem',
  'Dirge',
  'Octave',
  'Homily',
  'Lament',
  'Antiphon',
];

const FUSED_NAME_SECONDS = [
  'of the Plasmic Hymn',
  'of Unbroken Code',
  'of the Severed Circuit',
  'of Sacred Unction',
  'of the Silent Forge',
  'of Rusted Devotion',
  'of the Motive Force',
  'of Void-Tempered Brass',
  'of the First Principle',
  'of Binharic Grace',
];

export function fusedCardName(a: CardDef, b: CardDef, rng: () => number): string {
  const first = FUSED_NAME_FIRSTS[Math.floor(rng() * FUSED_NAME_FIRSTS.length)]!;
  const second = FUSED_NAME_SECONDS[Math.floor(rng() * FUSED_NAME_SECONDS.length)]!;
  return `${first} ${second}`;
}

export function fusedCost(a: CardDef, b: CardDef): number {
  if (a.cost === 0 && b.cost === 0) return 1;
  return Math.min(a.cost, b.cost);
}

function deckWithoutCopy(deck: string[], id: string): string[] {
  const index = deck.indexOf(id);
  return [...deck.slice(0, index), ...deck.slice(index + 1)];
}

export const MAX_CAST_STAGES = 2;

export function fuseCards(
  run: RunState,
  cardAId: string,
  cardBId: string,
  rng: () => number,
  cost: number = FUSION_COST,
): RunState {
  if (run.parts < cost) return run;
  if (isFusedId(cardAId) || isFusedId(cardBId)) return run;
  const a = CARDS.find((card) => card.id === cardAId);
  const b = CARDS.find((card) => card.id === cardBId);
  if (!a || !b) return run;
  if (cardTargetStages(a).length + cardTargetStages(b).length > MAX_CAST_STAGES) return run;
  const copiesA = run.deck.filter((id) => id === cardAId).length;
  const copiesB = run.deck.filter((id) => id === cardBId).length;
  if (cardAId === cardBId ? copiesA < 2 : copiesA < 1 || copiesB < 1) return run;
  const taken = new Set((run.fusedCards ?? []).map((card) => card.name));
  let name = fusedCardName(a, b, rng);
  while (taken.has(name)) name = fusedCardName(a, b, rng);
  const hpCost = Math.max(a.hpCost ?? 0, b.hpCost ?? 0);
  const fused: FusedCardDef = {
    id: fusedId(a.id, b.id),
    name,
    cost: fusedCost(a, b),
    hpCost: hpCost > 0 ? hpCost : undefined,
    kind: a.kind,
    blurb: `${a.blurb} ${b.blurb}`,
    effect: a.effect,
    fused: true,
    fusedFrom: [a.id, b.id],
  };
  const deck = deckWithoutCopy(deckWithoutCopy(run.deck, cardAId), cardBId);
  return {
    ...run,
    deck: [...deck, fused.id],
    fusedCards: [...(run.fusedCards ?? []), fused],
    parts: run.parts - cost,
  };
}

export function addParts(run: RunState, amount: number): RunState {
  return { ...run, parts: run.parts + amount };
}

export function payParts(run: RunState, cost: number): RunState {
  return { ...run, parts: run.parts - cost };
}

export type ShopOfferKind = 'relic' | 'purge' | 'tune-slot' | 'heal' | 'restore';

export const SHOP_PRICES: Record<ShopOfferKind, number> = {
  relic: 12,
  purge: 10,
  'tune-slot': 6,
  heal: 5,
  restore: 12,
};

export interface ShopOffer {
  kind: ShopOfferKind;
  cost: number;
  relicId?: string;
}

export interface ShopVisit {
  offers: ShopOffer[];
  bought: ShopOfferKind[];
}

export function rollShopStock(ownedRelics: string[], rng: () => number): ShopOffer[] {
  const unownedRelics = Object.keys(RELICS).filter((id) => !ownedRelics.includes(id));
  const pool: ShopOfferKind[] = (Object.keys(SHOP_PRICES) as ShopOfferKind[])
    .filter((kind) => kind !== 'restore' && (kind !== 'relic' || unownedRelics.length > 0));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const count = Math.min(rng() < 0.5 ? 4 : 3, pool.length);
  return pool.slice(0, count).map((kind) => {
    if (kind !== 'relic') return { kind, cost: SHOP_PRICES[kind] };
    const index = Math.floor(rng() * unownedRelics.length);
    return { kind, cost: SHOP_PRICES[kind], relicId: unownedRelics[index]! };
  });
}

export function addRelic(run: RunState, id: string): RunState {
  if (run.relics.includes(id)) return run;
  return { ...run, relics: [...run.relics, id] };
}

export function recordWin(run: RunState): RunState{
  return { ...run, fightsWon: run.fightsWon + 1 };
}

export function recordDescend(run: RunState): RunState {
  return { ...run, floorsCleared: run.floorsCleared + 1 };
}

export function recordVictory(run: RunState, finalFloor: number): RunState {
  return { ...run, floorsCleared: Math.max(run.floorsCleared, finalFloor) };
}

export function markEncountered(
  encounteredByType: Partial<Record<EnemyTypeId, number>>,
  typeId: EnemyTypeId,
): Partial<Record<EnemyTypeId, number>> {
  if (encounteredByType[typeId] !== undefined) return encounteredByType;
  return { ...encounteredByType, [typeId]: 1 };
}

export function addKillsByType(
  killsByType: Partial<Record<EnemyTypeId, number>>,
  delta: Partial<Record<EnemyTypeId, number>>,
): Partial<Record<EnemyTypeId, number>> {
  const merged: Partial<Record<EnemyTypeId, number>> = { ...killsByType };
  for (const [typeId, count] of Object.entries(delta)) {
    if ((count ?? 0) > 0) {
      merged[typeId as EnemyTypeId] = (merged[typeId as EnemyTypeId] ?? 0) + count!;
    }
  }
  return merged;
}

export interface RunSummary {
  floorsCleared: number;
  chambersCleared: number;
  kills: number;
  relics: number;
  deckSize: number;
  hp: number;
  turns: number;
}

export function runSummary(run: RunState, hp: number): RunSummary {
  return {
    floorsCleared: run.floorsCleared,
    chambersCleared: run.chambersCleared,
    kills: run.kills,
    relics: run.relics.length,
    deckSize: run.deck.length,
    hp,
    turns: run.turns,
  };
}