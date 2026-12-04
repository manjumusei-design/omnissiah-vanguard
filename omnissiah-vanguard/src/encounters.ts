import { isBlocked, type TileKind } from './board';
import { chebyshev, diagonalOpen, facingFromDelta, type Facing } from './combat';
import { rollAffix, AFFIX_IDS, type AffixId } from './affixes';
import { actOf } from './floorFlow';
import { tileKey } from './threat';
import type { EnemyTypeId } from './enemies';
import type { GridPos } from './projection';
import { buildEncounter } from './encounters';

export interface EncounterSlot {
  typeId: EnemyTypeId;
  elite: boolean;
  affix?: AffixId;
}

export interface SpawnPlacement {
  typeId: EnemyTypeId;
  pos: GridPos;
  elite: boolean;
  facing: Facing;
  affix?: AffixId;
}

export interface SpawnZone {
  rect: { x: number; y: number; w: number; h: number };
  center: GridPos;
}

export const SPAWN_FALLBACK_RADIUS = 6;

export const TAU_TYPES: readonly EnemyTypeId[] = [
  'kroot-hound',
  'fire-warrior',
  'kroot-carnivore',
  'gun-drone',
  'tau-pathfinder',
  'xv8-crisis-suit',
];

export const TAU_AUXILIARIES: readonly EnemyTypeId[] = [
  'kroot-hound',
  'fire-warrior',
  'kroot-carnivore',
  'gun-drone',
  'tau-pathfinder',
];

export const ORK_TYPES: readonly EnemyTypeId[] = [
  'gretchin',
  'ork-boy',
  'ork-kommando',
  'ork-nob',
];

export const CHAOS_TYPES: readonly EnemyTypeId[] = [
  'corrupted-servitor',
  'heretek-husk',
  'chaos-spawn',
];
const CRISIS_SUIT: EnemyTypeId = 'xv8-crisis-suit';
const DEATHMARK: EnemyTypeId = 'deathmark';
const CANTOR: EnemyTypeId = 'possessed-cantor';
const MAX_TAU_PER_PATROL = 2;
const MAX_ORKS_PER_PATROL = 2;
const MAX_CHAOS_PER_PATROL = 2;
const ORK_GATE_FLOOR = 3;
const CHAOS_GATE_FLOOR = 5;
const CANTOR_ROLL = 0.35;
const PACK_BASE = 3;
const LATE_PACK_MAX = 4;
export const DEEP_PACK_EASING = 0.85;
export const DEEP_PACK_FLOOR = 5;
export const ELITE_PACK_FLOOR = 3;

const PATROL: readonly EnemyTypeId[] = ['scarab', 'warrior', 'immortal', 'wraith'];
const FOUNDRY_PATROL: readonly EnemyTypeId[] = [...PATROL, 'tomb-blade', 'canoptek-spyder'];

export const FLOOR_ONE_PACK_VARIANTS: readonly EnemyTypeId[][] = [
  ['scarab', 'warrior'],
  ['scarab', 'warrior', 'scarab'],
  ['scarab-half', 'scarab-half', 'warrior'],
];

export type BiomeId = 'tomb' | 'foundry' | 'vault';

const BIOME_FLOOR_BIAS: Record<BiomeId, number> = { tomb: 0, foundry: 1, vault: 2 };
const DEATHMARK_ROLL: Record<BiomeId, number> = { tomb: 0.4, foundry: 0.4, vault: 0.5 };

const AFFIX_ROLL_CHANCE = 0.5;
const AFFIX_ACT_GATE = 2;

export function rollEliteAffix(act: number, rng: () => number): AffixId | undefined {
  if (act < AFFIX_ACT_GATE) return undefined;
  if (rng() >= AFFIX_ROLL_CHANCE) return undefined;
  return rollAffix(AFFIX_IDS, rng) ?? undefined;
}

export function buildEncounter(
  floorNumber: number,
  fightNumber: number,
  rng: () => number,
  biome: BiomeId = 'tomb',
): EncounterSlot[] {
  const gateFloor = floorNumber + BIOME_FLOOR_BIAS[biome];
  const roster = patrolRoster(biome, fightNumber, rng);
  const base = roster.slice(0, PACK_BASE);
  const mixed = gateFloor >= 2 && biome !== 'vault' ? mixTau(base, TAU_AUXILIARIES, rng) : base;
  const horded = gateFloor >= ORK_GATE_FLOOR ? mixOrks(mixed, rng) : mixed;
  const corrupted = biome === 'vault' && gateFloor >= CHAOS_GATE_FLOOR ? mixChaos(horded, rng) : horded;
  if (fightNumber >= 5 && gateFloor >= 3 && rng() < 0.5 && corrupted.length < LATE_PACK_MAX) corrupted.push(CRISIS_SUIT);
  if (biome === 'vault' && gateFloor >= CHAOS_GATE_FLOOR && rng() < CANTOR_ROLL && corrupted.length < LATE_PACK_MAX) corrupted.push(CANTOR);
  if (gateFloor >= 4 && rng() < DEATHMARK_ROLL[biome] && corrupted.length < LATE_PACK_MAX) corrupted.push(DEATHMARK);
  const eliteIndex = fightNumber >= 5 ? Math.floor(rng() * corrupted.length) : -1;
  const eliteAffix = eliteIndex >= 0 ? rollEliteAffix(actOf(floorNumber), rng) : undefined;
  return corrupted.map((typeId, i) => ({
    typeId,
    elite: i === eliteIndex,
    affix: i === eliteIndex ? eliteAffix : undefined,
  }));
}