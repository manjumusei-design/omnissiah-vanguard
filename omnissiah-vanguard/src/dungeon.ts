import type { TileKind } from './board';
import { chebyshev } from './combat';
import type { BiomeId } from './encounters';
import type { GridPos } from './projection';
import { tileKey } from './threat';

export type RoomType = 'start' | 'combat' | 'shrine' | 'conclave' | 'exit';

export interface Room {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  center: GridPos;
  type: RoomType;
  cleared?: boolean;
  boss?: boolean;
  commander?: boolean;
  congregation?: boolean;
  packSeed?: number;
}

export function roomPackSeed(floorNumber: number, roomId: string, runSeed: number): number {
  let hash = (runSeed ^ 0x811c9dc5) >>> 0;
  const key = `${floorNumber}:${roomId}`;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export type TerrainIdentity = 'vent' | 'shrine' | 'console';

export interface DungeonFloor {
  board: TileKind[][];
  rooms: Room[];
  startRoomId: string;
  gridW: number;
  gridH: number;
  entry?: GridPos;
  terrain: TerrainIdentity | null;
}

export function deriveFloorTerrain(board: TileKind[][]): TerrainIdentity | null {
  const seen = new Set<TileKind>();
  for (const row of board) for (const tile of row) seen.add(tile);
  if (seen.has('shrine')) return 'shrine';
  if (seen.has('console')) return 'console';
  if (seen.has('hazard')) return 'vent';
  return null;
}

export interface Door {
  roomId: string;
  tiles: GridPos[];
}

const SMALL_GRID = { w: 27, h: 17 };
const LARGE_GRID = { w: 31, h: 19 };
const SMALL_ROOM = { minW: 7, maxW: 9, minH: 5, maxH: 6 };
const SMALL_VAULT_ROOM = { minW: 7, maxW: 8, minH: 5, maxH: 5 };
const LARGE_ROOM = { minW: 7, maxW: 10, minH: 5, maxH: 7 };
const LARGE_VAULT_ROOM = { minW: 7, maxW: 8, minH: 5, maxH: 6 };
const FALLBACK_ROOM = { minW: 3, maxW: 3, minH: 3, maxH: 3 };
const COMBAT_FALLBACK_ROOM = { minW: 7, maxW: 7, minH: 5, maxH: 5 };
const SKELETON_ROOM_SMALL = { w: 7, h: 5 };
const SKELETON_ROOM_LARGE = { w: 9, h: 6 };
const SKELETON_SANCTUM = { w: 7, h: 5 };
const MIN_COMBAT_ROOMS = 2;
const MAX_COMBAT_ROOMS = 3;
const MIN_HAZARDS = 2;
const MAX_HAZARDS = 4;
const PLACE_ATTEMPTS = 400;
const GEN_ATTEMPTS = 40;
const SPAWNABLE_TILES = 4;
const FREE_ROOM_TILES = 16;
const CLUSTER_CHANCE = 0.65;
const CONSOLE_CHANCE = 0.35;
const CORRIDOR_REACH = 6;
const CORRIDOR_BENDS = 1;

export function floorGridSize(floorNumber: number): { w: number; h: number } {
  return floorNumber <= 2 ? { ...SMALL_GRID } : { ...LARGE_GRID };
}

export function generateFloor(floorNumber: number, rng: () => number, biome: BiomeId = 'tomb'): DungeonFloor {
  const { w: gridW, h: gridH } = floorGridSize(floorNumber);
  const combatSizes = floorNumber <= 2 ? SMALL_ROOM : LARGE_ROOM;
  const vaultSizes = floorNumber <= 2 ? SMALL_VAULT_ROOM : LARGE_VAULT_ROOM;
  const branches = MIN_COMBAT_ROOMS + Math.floor(rng() * (MAX_COMBAT_ROOMS - MIN_COMBAT_ROOMS + 1));
  for (let attempt = 0; attempt < GEN_ATTEMPTS; attempt++) {
    const plan = assemblePlan({
      gridW,
      gridH,
      branches,
      combatSizes,
      vaultSizes,
      freeTileFloor: FREE_ROOM_TILES,
      biome,
      rng,
    });
    if (plan) return plan;
  }
  return fallbackFloor(floorNumber, gridW, gridH, vaultSizes, biome, rng);
}

interface RoomSizes {
  minW: number;
  maxW: number;
  minH: number;
  maxH: number;
}

interface PlanSpec {
  gridW: number;
  gridH: number;
  branches: number;
  combatSizes: RoomSizes;
  vaultSizes: RoomSizes;
  freeTileFloor: number;
  biome: BiomeId;
  rng: () => number;
}