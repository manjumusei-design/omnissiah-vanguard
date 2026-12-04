import { isBlocked, type TileKind } from './board';
import { chebyshev, diagonalOpen, facingFromDelta, type Facing } from './combat';
import { rollAffix, AFFIX_IDS, type AffixId } from './affixes';
import { actOf } from './floorFlow';
import { tileKey } from './threat';
import type { EnemyTypeId } from './enemies';
import type { GridPos } from './projection';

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

function patrolRoster(biome: BiomeId, fightNumber: number, rng: () => number): EnemyTypeId[] {
  if (fightNumber <= 1) {
    return [...FLOOR_ONE_PACK_VARIANTS[Math.floor(rng() * FLOOR_ONE_PACK_VARIANTS.length)]!];
  }
  if (biome === 'tomb') {
    return fightNumber === 2 ? ['scarab', 'warrior', 'scarab']
      : fightNumber === 3 ? ['scarab', 'warrior', 'immortal']
      : [...PATROL];
  }
  const count = fightNumber <= 3 ? 3 : 4;
  return Array.from({ length: count }, () => FOUNDRY_PATROL[Math.floor(rng() * FOUNDRY_PATROL.length)]!);
}

export function sealEncounter(
  floorNumber: number,
  fightsWon: number,
  rng: () => number,
  biome: BiomeId = 'tomb',
): EncounterSlot[] {
  const floor = Number.isInteger(floorNumber) && floorNumber >= 1 ? floorNumber : 1;
  const won = Number.isInteger(fightsWon) && fightsWon >= 0 ? fightsWon : 0;
  return buildEncounter(floor, won + 1, rng, biome);
}

export function easeDeepPackHp(hp: number, floorNumber: number, isEliteLed = false): number {
  if (floorNumber < (isEliteLed ? ELITE_PACK_FLOOR : DEEP_PACK_FLOOR)) return hp;
  return Math.max(1, Math.round(hp * DEEP_PACK_EASING));
}

function mixTau(roster: EnemyTypeId[], pool: readonly EnemyTypeId[], rng: () => number): EnemyTypeId[] {
  const mixed = [...roster];
  const tauCount = Math.min(1 + Math.floor(rng() * MAX_TAU_PER_PATROL), mixed.length - 1);
  for (let i = 0; i < tauCount; i++) {
    mixed[Math.floor(rng() * mixed.length)] = pool[Math.floor(rng() * pool.length)]!;
  }
  return mixed;
}

function mixOrks(roster: EnemyTypeId[], rng: () => number): EnemyTypeId[] {
  const mixed = [...roster];
  const orkCount = Math.min(1 + Math.floor(rng() * MAX_ORKS_PER_PATROL), mixed.length - 1);
  const open = mixed
    .map((typeId, i) => (TAU_TYPES.includes(typeId) ? -1 : i))
    .filter((i) => i >= 0);
  for (let i = 0; i < orkCount && open.length > 0; i++) {
    const slot = Math.floor(rng() * open.length);
    mixed[open.splice(slot, 1)[0]!] = ORK_TYPES[Math.floor(rng() * ORK_TYPES.length)]!;
  }
  return mixed;
}

function mixChaos(roster: EnemyTypeId[], rng: () => number): EnemyTypeId[] {
  const mixed = [...roster];
  const chaosCount = Math.min(1 + Math.floor(rng() * MAX_CHAOS_PER_PATROL), mixed.length - 1);
  const open = mixed
    .map((typeId, i) => (TAU_TYPES.includes(typeId) ? -1 : i))
    .filter((i) => i >= 0);
  for (let i = 0; i < chaosCount && open.length > 0; i++) {
    const slot = Math.floor(rng() * open.length);
    mixed[open.splice(slot, 1)[0]!] = CHAOS_TYPES[Math.floor(rng() * CHAOS_TYPES.length)]!;
  }
  return mixed;
}

function inRect(pos: GridPos, rect: SpawnZone['rect']): boolean {
  return pos.x >= rect.x && pos.x < rect.x + rect.w && pos.y >= rect.y && pos.y < rect.y + rect.h;
}

const MOVE_DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

function reachableFightSpace(board: TileKind[][], start: GridPos): Set<string> {
  const seen = new Set<string>([tileKey(start.x, start.y)]);
  const queue: GridPos[] = [start];
  while (queue.length > 0) {
    const node = queue.shift()!;
    for (const [dx, dy] of MOVE_DIRECTIONS) {
      if (!diagonalOpen((p) => !isBlocked(board, p.x, p.y), node.x, node.y, dx, dy)) continue;
      const next = { x: node.x + dx, y: node.y + dy };
      const key = tileKey(next.x, next.y);
      if (seen.has(key) || isBlocked(board, next.x, next.y)) continue;
      seen.add(key);
      queue.push(next);
    }
  }
  return seen;
}

function hasReachableExit(
  board: TileKind[][],
  pos: GridPos,
  reachable: Set<string>,
  taken: ReadonlySet<string>,
): boolean {
  for (const [dx, dy] of MOVE_DIRECTIONS) {
    if (!diagonalOpen((p) => !isBlocked(board, p.x, p.y), pos.x, pos.y, dx, dy)) continue;
    const key = tileKey(pos.x + dx, pos.y + dy);
    if (taken.has(key)) continue;
    if (!isBlocked(board, pos.x + dx, pos.y + dy) && reachable.has(key)) return true;
  }
  return false;
}

export function spawnPlacements(
  encounter: EncounterSlot[],
  playerStart: GridPos,
  board: TileKind[][],
  rng: () => number,
  zone?: SpawnZone,
): SpawnPlacement[] {
  const reachable = reachableFightSpace(board, playerStart);
  const open: GridPos[] = [];
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board[y]!.length; x++) {
      const pos = { x, y };
      if (!isBlocked(board, x, y) && reachable.has(tileKey(x, y)) && chebyshev(pos, playerStart) > 1) {
        open.push(pos);
      }
    }
  }
  let candidates = open;
  if (zone) {
    const inside = open.filter((p) => inRect(p, zone.rect));
    candidates = inside.length >= encounter.length
      ? inside
      : [
          ...inside,
          ...open.filter(
            (p) => !inRect(p, zone.rect) && chebyshev(p, zone.center) <= SPAWN_FALLBACK_RADIUS,
          ),
        ];
  }
  if (candidates.length < encounter.length) {
    throw new Error('not enough open tiles for the encounter');
  }
  const order = [...candidates];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const picked: GridPos[] = [];
  const placements: SpawnPlacement[] = [];
  for (const slot of encounter) {
    const pos = pickSpawnTile(order, picked, playerStart, board, reachable, zone?.center ?? playerStart);
    picked.push(pos);
    placements.push({
      typeId: slot.typeId,
      pos,
      elite: slot.elite,
      facing: facingFromDelta(playerStart.x - pos.x, playerStart.y - pos.y),
      affix: slot.affix,
    });
  }
  return placements;
}

function pickSpawnTile(
  order: GridPos[],
  picked: GridPos[],
  playerStart: GridPos,
  board: TileKind[][],
  reachable: Set<string>,
  center: GridPos,
): GridPos {
  const taken = new Set(picked.map((p) => tileKey(p.x, p.y)));
  taken.add(tileKey(playerStart.x, playerStart.y));
  let bestIndex = -1;
  let bestSpread = -1;
  for (let i = 0; i < order.length; i++) {
    if (!hasReachableExit(board, order[i]!, reachable, taken)) continue;
    const spread = spreadOf(order[i]!, picked, playerStart);
    if (spread > bestSpread) {
      bestSpread = spread;
      bestIndex = i;
    }
  }
  if (bestIndex >= 0) return order.splice(bestIndex, 1)[0]!;
  return nearestConnected(order, reachable, center);
}

function nearestConnected(order: GridPos[], reachable: Set<string>, center: GridPos): GridPos {
  let bestIndex = 0;
  let bestDistance = Infinity;
  for (let i = 0; i < order.length; i++) {
    if (!reachable.has(tileKey(order[i]!.x, order[i]!.y))) continue;
    const distance = chebyshev(order[i]!, center);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = i;
    }
  }
  return order.splice(bestIndex, 1)[0]!;
}

function spreadOf(pos: GridPos, picked: GridPos[], playerStart: GridPos): number {
  let min = chebyshev(pos, playerStart);
  for (const p of picked) min = Math.min(min, chebyshev(pos, p));
  return min;
}
