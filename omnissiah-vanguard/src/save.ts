import { CARDS } from './cards';
import { maxHpForRelics } from './combat';
import { deriveFloorTerrain, generateFloor, roomPackSeed, type DungeonFloor } from './dungeon';
import { biomeFor, FINAL_FLOOR } from './floorFlow';
import { MODIFIER_IDS, type ModifierId } from './modifiers';
import type { GridPos } from './projection';
import { RELICS } from './relics';
import {
  createRun,
  CRUSADE_IDS,
  SHOP_PRICES,
  type CrusadeId,
  type Reward,
  type RunState,
  type ShopOfferKind,
  type ShopVisit,
} from './run';
import type { KVStore } from './storage';
import { isFusedId, parseFusedId, resolveCard } from './upgrades';

export type SavableMode = 'explore' | 'sanctum';

export const SAVE_VERSION = 1;

export const SAVE_KEY = 'omnissiah-save-v1';

export type PendingRewardContext = 'fight' | 'conclave' | 'commander' | 'sentinel';

export interface PendingRewardData {
  context: PendingRewardContext;
  cards: Reward[];
  shop?: ShopVisit;
}

export interface SaveData {
  version: number;
  run: RunState;
  floorNumber: number;
  floor: DungeonFloor;
  playerGrid: GridPos;
  playerHp: number;
  explored: string[];
  mode: SavableMode;
  sanctumHealed: boolean;
  sanctumClaimed: boolean;
  usedShrines: string[];
  usedConclaves: string[];
  consoleIntel: boolean;
  scanArmed?: boolean;
  tauIncursionSeen: boolean;
  shrinePrimerSeen?: boolean;
  hazardPrimerSeen?: boolean;
  statusPrimerSeen?: boolean;
  stancePrimerSeen?: boolean;
  sanctumPrimerSeen?: boolean;
  tauPrimerSeen?: boolean;
  crusadeDeclined?: boolean;
  rngState?: number;
  pendingReward?: PendingRewardData;
  migrated?: boolean;
  migrationNotes?: string[];
  lost?: boolean;
}

export function serialize(data: SaveData): string {
  return JSON.stringify(data);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGridPos(value: unknown): value is GridPos {
  return isRecord(value)
    && isFiniteNumber(value.x)
    && isFiniteNumber(value.y);
}

function floorStartCenter(floor: DungeonFloor): GridPos {
  const start = floor.rooms.find((room) => room.id === floor.startRoomId) ?? floor.rooms[0];
  return start ? { ...start.center } : { x: 0, y: 0 };
}

function gridOnOpenFloor(floor: DungeonFloor, grid: GridPos): boolean {
  const tile = floor.board[grid.y]?.[grid.x];
  return tile !== undefined && tile !== 'wall';
}

function resumeGrid(floor: DungeonFloor): GridPos {
  if (floor.entry !== undefined && isGridPos(floor.entry) && gridOnOpenFloor(floor, floor.entry)) {
    return { ...floor.entry };
  }
  return floorStartCenter(floor);
}

function seededRepairRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function floorIsPlayable(floor: DungeonFloor): boolean {
  if (floor.rooms.length === 0 || !floor.rooms.some((room) => room.id === floor.startRoomId)) {
    return false;
  }
  if (!Array.isArray(floor.board) || floor.board.length === 0 || !floor.board.every(Array.isArray)) {
    return false;
  }
  return floor.rooms.every((room) => {
    const tile = floor.board[room.center.y]?.[room.center.x];
    return tile !== undefined && tile !== 'wall';
  });
}

function rebuildFloor(data: SaveData): boolean {
  if (floorIsPlayable(data.floor)) return false;
  data.floor = generateFloor(data.floorNumber, seededRepairRng(data.rngState ?? 0), biomeFor(data.floorNumber));
  data.explored = [];
  data.usedShrines = [];
  data.usedConclaves = [];
  data.sanctumHealed = false;
  data.sanctumClaimed = false;
  return true;
}

function droppedFusedRiteLabel(parents: [string, string]): string {
  const names = parents.map((parent) => resolveCard(parent, undefined)?.name ?? null);
  if (names.every((name) => name === null)) return 'A FUSED RITE';
  const spoken = names.map((name) => (name ?? 'AN UNKNOWN RITE').toUpperCase());
  return `THE FUSED RITE ${spoken.join(' + ')}`;
}

function repairUnrecordedFusions(run: RunState, notes: string[]): boolean {
  const known = new Set(CARDS.map((card) => card.id));
  const recorded = new Set(run.fusedCards.map((card) => card.id));
  const repaired: string[] = [];
  let migrated = false;
  for (const id of run.deck) {
    const parents = isFusedId(id) && !recorded.has(id) ? parseFusedId(id) : null;
    if (parents === null) {
      repaired.push(id);
      continue;
    }
    migrated = true;
    if (parents.every((parent) => known.has(parent))) {
      repaired.push(...parents);
    } else {
      notes.push(`MIGRATION DROPPED ${droppedFusedRiteLabel(parents)}`);
    }
  }
  if (!migrated) return false;
  run.deck = repaired;
  return true;
}

function repairUnknownDeckCards(run: RunState, defaults: RunState): boolean {
  const kept = run.deck.filter((id) => resolveCard(id, run.fusedCards) !== null);
  if (run.deck.length > 0 && kept.length === run.deck.length) return false;
  run.deck = kept.length > 0 ? kept : [...defaults.deck];
  return true;
}

function repairRun(run: RunState, defaults: RunState, notes: string[]): boolean {
  let migrated = false;
  const repair = (key: keyof RunState, valid: (value: unknown) => boolean): void => {
    const value = run[key] as unknown;
    if (value !== undefined && valid(value)) return;
    (run as unknown as Record<string, unknown>)[key] = defaults[key];
    migrated = true;
  };
  repair('deck', Array.isArray);
  repair('fusedCards', Array.isArray);
  repair('relics', Array.isArray);
  repair('upgrades', isRecord);
  repair('killsByType', isRecord);
  repair('encounteredByType', isRecord);
  repair('sentinelPhase2Survived', (value) => typeof value === 'boolean');
  repair('kills', isFiniteNumber);
  repair('chambersCleared', isFiniteNumber);
  repair('floorsCleared', isFiniteNumber);
  repair('turns', isFiniteNumber);
  repair('tunesUsed', isFiniteNumber);
  repair('parts', isFiniteNumber);
  repair('tuneSlotsBonus', isFiniteNumber);
  repair('floorModifier', (value) => value === null || MODIFIER_IDS.includes(value as ModifierId));
  if (repairUnrecordedFusions(run, notes)) migrated = true;
  if (repairUnknownDeckCards(run, defaults)) migrated = true;
  const crusade = run.crusade as unknown;
  if (crusade === undefined || (crusade !== null && !CRUSADE_IDS.includes(crusade as CrusadeId))) {
    (run as unknown as Record<string, unknown>).crusade = defaults.crusade;
    migrated = true;
  }
  return migrated;
}

const PENDING_REWARD_CONTEXTS: readonly PendingRewardContext[] = [
  'fight',
  'conclave',
  'commander',
  'sentinel',
];

function validPendingCards(cards: unknown, run: RunState): boolean {
  return Array.isArray(cards) && cards.every((card) => {
    if (!isRecord(card) || (card.kind !== 'card' && card.kind !== 'relic') || typeof card.id !== 'string') {
      return false;
    }
    return card.kind === 'card'
      ? resolveCard(card.id, run.fusedCards) !== null
      : RELICS[card.id] !== undefined;
  });
}

function validPendingShop(shop: unknown): boolean {
  if (!isRecord(shop) || !Array.isArray(shop.offers) || !Array.isArray(shop.bought)) return false;
  const kinds = Object.keys(SHOP_PRICES) as ShopOfferKind[];
  if (!shop.bought.every((kind) => kinds.includes(kind as ShopOfferKind))) return false;
  return shop.offers.every((offer) => {
    if (!isRecord(offer) || !kinds.includes(offer.kind as ShopOfferKind) || !isFiniteNumber(offer.cost)) {
      return false;
    }
    return offer.kind !== 'relic'
      || (typeof offer.relicId === 'string' && RELICS[offer.relicId] !== undefined);
  });
}

function validPendingReward(pending: unknown, run: RunState): boolean {
  if (!isRecord(pending)) return false;
  if (!PENDING_REWARD_CONTEXTS.includes(pending.context as PendingRewardContext)) return false;
  if (!validPendingCards(pending.cards, run)) return false;
  return pending.context === 'conclave' ? validPendingShop(pending.shop) : pending.shop === undefined;
}

function repairEnvelope(data: SaveData): boolean {
  let migrated = false;
  const repair = (broken: boolean, backfill: () => void): void => {
    if (!broken) return;
    backfill();
    migrated = true;
  };
  repair(data.mode !== 'explore' && data.mode !== 'sanctum', () => {
    data.mode = 'explore';
  });
  repair(!Array.isArray(data.usedShrines), () => {
    data.usedShrines = [];
  });
  repair(!Array.isArray(data.usedConclaves), () => {
    data.usedConclaves = [];
  });
  repair(typeof data.sanctumHealed !== 'boolean', () => {
    data.sanctumHealed = false;
  });
  repair(typeof data.sanctumClaimed !== 'boolean', () => {
    data.sanctumClaimed = false;
  });
  repair(typeof data.consoleIntel !== 'boolean', () => {
    data.consoleIntel = true;
  });
  repair(typeof data.scanArmed !== 'boolean', () => {
    data.scanArmed = false;
  });
  repair(typeof data.tauIncursionSeen !== 'boolean', () => {
    data.tauIncursionSeen = false;
  });
  repair(typeof data.shrinePrimerSeen !== 'boolean', () => {
    data.shrinePrimerSeen = false;
  });
  repair(typeof data.hazardPrimerSeen !== 'boolean', () => {
    data.hazardPrimerSeen = false;
  });
  repair(typeof data.statusPrimerSeen !== 'boolean', () => {
    data.statusPrimerSeen = false;
  });
  repair(typeof data.stancePrimerSeen !== 'boolean', () => {
    data.stancePrimerSeen = false;
  });
  repair(typeof data.sanctumPrimerSeen !== 'boolean', () => {
    data.sanctumPrimerSeen = false;
  });
  repair(typeof data.tauPrimerSeen !== 'boolean', () => {
    data.tauPrimerSeen = false;
  });
  repair(typeof data.crusadeDeclined !== 'boolean', () => {
    data.crusadeDeclined = false;
  });
  repair(typeof data.rngState !== 'number', () => {
    data.rngState = 0;
  });
  repair(!isGridPos(data.playerGrid) || !gridOnOpenFloor(data.floor, data.playerGrid), () => {
    data.playerGrid = resumeGrid(data.floor);
  });
  return migrated;
}

function repairFloorNumber(data: SaveData): boolean {
  if (Number.isInteger(data.floorNumber) && data.floorNumber >= 1 && data.floorNumber <= FINAL_FLOOR) {
    return false;
  }
  data.floorNumber = !Number.isInteger(data.floorNumber) || data.floorNumber < 1 ? 1 : FINAL_FLOOR;
  return true;
}

function repairRoomPackSeeds(data: SaveData): boolean {
  let migrated = false;
  for (const room of data.floor.rooms) {
    if (!roomFightUsesPackSeed(room) || room.packSeed !== undefined) continue;
    room.packSeed = roomPackSeed(data.floorNumber, room.id, data.rngState ?? 0);
    migrated = true;
  }
  return migrated;
}

function roomFightUsesPackSeed(room: DungeonFloor['rooms'][number]): boolean {
  return room.type === 'combat'
    && room.boss !== true
    && room.commander !== true
    && room.congregation !== true;
}

function repairIntegrity(data: SaveData): void {
  if (data.playerHp <= 0) {
    data.lost = true;
    return;
  }
  data.playerHp = Math.min(data.playerHp, maxHpForRelics(data.run.relics));
}

export function deserialize(raw: string | null): SaveData | null {
  if (raw === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null) return null;
  const data = parsed as SaveData;
  if (data.version !== SAVE_VERSION) return null;
  if (!isRecord(data.run) || !isRecord(data.floor) || !Array.isArray(data.floor.rooms)
    || !Array.isArray(data.floor.board) || !Array.isArray(data.explored)
    || !isFiniteNumber(data.playerHp)) return null;
  const floorNumberMigrated = repairFloorNumber(data);
  const floorRebuilt = rebuildFloor(data);
  const migrationNotes: string[] = [];
  const runMigrated = repairRun(data.run, createRun(), migrationNotes);
  const envelopeMigrated = repairEnvelope(data);
  const packSeedsMigrated = repairRoomPackSeeds(data);
  if (data.pendingReward !== undefined && !validPendingReward(data.pendingReward, data.run)) {
    delete data.pendingReward;
  }
  repairIntegrity(data);
  if (data.floor.terrain === undefined) data.floor.terrain = deriveFloorTerrain(data.floor.board);
  if (!Number.isInteger(data.run.fightsWon) || data.run.fightsWon < 0) data.run.fightsWon = 0;
  if (runMigrated || envelopeMigrated || floorNumberMigrated || floorRebuilt || packSeedsMigrated) {
    data.migrated = true;
  }
  if (migrationNotes.length > 0) data.migrationNotes = migrationNotes;
  return data;
}

export type SaveOutcome =
  | { kind: 'absent' }
  | { kind: 'corrupt' }
  | { kind: 'outdated'; version: number }
  | { kind: 'loaded'; save: SaveData };

function savedVersion(raw: string): number | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isFiniteNumber(parsed.version) || parsed.version === SAVE_VERSION) {
      return null;
    }
    return parsed.version;
  } catch {
    return null;
  }
}

export function readSaveOutcome(store: KVStore): SaveOutcome {
  let raw: string | null = null;
  try {
    raw = store.getItem(SAVE_KEY);
  } catch {
    raw = null;
  }
  if (raw === null) return { kind: 'absent' };
  let save: SaveData | null = null;
  try {
    save = deserialize(raw);
  } catch {
    save = null;
  }
  if (save !== null) return { kind: 'loaded', save };
  const version = savedVersion(raw);
  return version === null ? { kind: 'corrupt' } : { kind: 'outdated', version };
}

export function readSave(store: KVStore): SaveData | null {
  const outcome = readSaveOutcome(store);
  return outcome.kind === 'loaded' ? outcome.save : null;
}

export function writeSave(store: KVStore, data: SaveData): boolean {
  try {
    store.setItem(SAVE_KEY, serialize(data));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(store: KVStore): void {
  try {
    store.removeItem(SAVE_KEY);
  } catch {
  }
}
