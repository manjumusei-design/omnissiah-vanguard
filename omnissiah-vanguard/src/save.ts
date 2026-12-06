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
import { isFusedId, parseFusedId, resovlveCard } from './upgrades';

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

