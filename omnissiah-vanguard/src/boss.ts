import { isBlocked, type TileKind } from './board';
import { chebyshev, type CombatState, type Fighter } from './combat';
import { CARDS, type DamageShape } from './cards';
import { ENEMY_TYPES, type EnemyTypeId } from './enemies';
import type { GridPos } from './projection';
import type { Reward } from './run';
import { RELICS } from './relics';
import { statusStacks } from './statuses';
import { tileKey } from './threat';

export const SENTINEL_PHASE2_HP = 30;
export const SENTINEL_SWEEP_DAMAGE = 5;
export const SENTINEL_SWEEP_WIDTH_1 = 3;
export const SENTINEL_SWEEP_WIDTH_2 = 4;
export const SENTINEL_APPROACH_DISTANCE = 4;
export const SENTINEL_SUMMON_EVERY = 3;
export const SENTINEL_MUTATE_EVERY = 2;
export const LIVING_METAL_REPAIR = 2;
export const SENTINEL_REPRISE_HP_BONUS = 0;
export const SENTINEL_REPRISE_DAMAGE_BONUS = 1;

export const COMMANDER_MAX_HP = 30;
export const COMMANDER_CROSS_DAMAGE = 4;
export const COMMANDER_CLAW_DAMAGE = 3;
export const COMMANDER_CROSS_DISTANCE = 3;
export const COMMANDER_SHIFT_DISTANCE = 6;
export const COMMANDER_BONUS_PARTS = 10;

export const CONGREGATION_PHASE2_HP = 35;
export const CONGREGATION_APPROACH_DISTANCE = 4;
export const ECHO_COUNT = 3;
export const ECHO_DAMAGE = 2;
export const ECHO_CORE_REPAIR = 2;
export const ECHO_SATELLITE_ARMOR = 1;
export const ECHO_VEIL_STACKS = 1;

export const SENTINEL_VARIANT_SUMMON_EVERY = 2;
export const COMMANDER_VARIANT_ESCORTS = 2;
export const COMMANDER_VARIANT_VOLLEY_CYCLE = 3;
export const BOSS_VARIANT_ROLL_PERCENT = 35;

export type BossVariant = 'prime' | 'supreme' | 'deep';

export const BOSS_VARIANT_NAMES: Record<BossVariant, string> = {
  prime: 'SENTINEL PRIME',
  supreme: 'CADRE SUPREME',
  deep: 'DEEP CHOIR',
};

export function bossPlateName(variant: BossVariant | undefined, unitName: string): string {
  return variant === undefined ? unitName : `${BOSS_VARIANT_NAMES[variant]} - ${unitName}`;
}

export function bossVariantRoll(key: string): boolean {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100 < BOSS_VARIANT_ROLL_PERCENT;
}

export type BossPattern = 'sweep' | 'claw' | 'shift' | 'rise';
export type CommanderPattern = 'cross' | 'claw' | 'plasma' | 'shift';

export interface BossAttack {
  kind: 'sweep' | 'claw' | 'cross';
  tiles: string[];
  damage: number;
  hit: boolean;
}

export interface BossSummon {
  typeId: EnemyTypeId;
  pos: GridPos;
}

export interface BossPlan {
  pattern: BossPattern;
  telegraphTiles: string[];
  attacks: BossAttack[];
  shiftTo: GridPos | null;
  summons: BossSummon[];
  mutations: string[];
  repair: number;
}

export interface CommanderPlan {
  pattern: CommanderPattern;
  telegraphTiles: string[];
  attacks: BossAttack[];
  shiftTo: GridPos | null;
  plasmaStrike: boolean;
  escorts: BossSummon[];
}

export type CongregationPattern = 'sweep' | 'claw' | 'shift' | 'cranz';

export interface CongregationPlan {
  pattern: CongregationPattern;
  telegraphTiles: string[];
  attacks: BossAttack[];
  shiftTo: GridPos | null;
  mutations: string[];
}

export type EchoEffect =
  | { kind: 'strike'; shape: DamageShape; range: number }
  | { kind: 'repair'; amount: number }
  | { kind: 'armor'; amount: number }
  | { kind: 'veil'; stacks: number }
  | { kind: 'reface' };

export function sentinelMaxHp(sentinel: Fighter): number {
  return ENEMY_TYPES[sentinel.typeId as EnemyTypeId].maxHp
    + (sentinel.reprise === true ? SENTINEL_REPRISE_HP_BONUS : 0);
}

export function sentinelRepair(state: CombatState, sentinel: Fighter): number {
  if (sentinel.reprise !== true) return 0;
  if (statusStacks(sentinel, 'entropic') > 0) return 0;
  if (state.sanctified.includes(tileKey(sentinel.pos.x, sentinel.pos.y))) return 0;
  return Math.min(LIVING_METAL_REPAIR, sentinelMaxHp(sentinel) - sentinel.hp);
}

export function bossPlateMaxHp(boss: Fighter): number {
  if (boss.commander === true) return COMMANDER_MAX_HP;
  if (boss.typeId === 'sentinel') return sentinelMaxHp(boss);
  return ENEMY_TYPES[boss.typeId as EnemyTypeId].maxHp;
}

export function bossPlan(state: CombatState, sentinel: Fighter, rng: () => number): BossPlan {
  const repriseDamage = sentinel.reprise === true ? SENTINEL_REPRISE_DAMAGE_BONUS : 0;
  const attacks = pendingAttacks(
    state,
    ENEMY_TYPES.sentinel.attackDamage + repriseDamage,
    SENTINEL_SWEEP_DAMAGE + repriseDamage,
  );
  const repair = sentinelRepair(state, sentinel);
  const phase2 = sentinel.hp <= SENTINEL_PHASE2_HP;
  if (phase2 && sentinel.awakened !== true) {
    return { pattern: 'rise', telegraphTiles: [], attacks, shiftTo: null, summons: [], mutations: [], repair };
  }
  const player = state.player.pos;
  const dist = chebyshev(sentinel.pos, player);
  let pattern: BossPattern;
  let telegraphTiles: string[] = [];
  let shiftTo: GridPos | null = null;
  if (dist<= 1) {
    pattern = 'claw';
    telegraphTiles = clawTiles(state.board, sentinel.pos);
  } else if (dist > SENTINEL_APPROACH_DISTANCE) {
    pattern = 'shift';
    shiftTo = shiftStep(state, sentinel);
  } else {
    pattern = 'sweep';
    telegraphTiles = sweepTiles(
      state.board,
      player,
      rng() < 0.5 ? 'row' : 'column',
      phase2 || sentinel.variant === 'prime' ? SENTINEL_SWEEP_WIDTH_2 : SENTINEL_SWEEP_WIDTH_1,
    );
  }
  const summonCadence = sentinel.variant === 'prime'
    ? SENTINEL_VARIANT_SUMMON_EVERY
    : SENTINEL_SUMMON_EVERY;
  return {
    pattern,
    telegraphTiles,
    attacks,
    shiftTo,
    summons: phase2 && state.turnCount % summonCadence === 0
      ? summonTiles(state, sentinel.pos, 'scarab-half', 2)
      : [],
    mutations: phase2 && state.turnCount % SENTINEL_MUTATE_EVERY === 0
      ? mutationTiles(state, rng)
      : [],
    repair,
  };
}

function pendingAttacks(state: CombatState, meleeDamage: number, sweepDamage: number): BossAttack[] {
  const pending = state.pendingTelegraph;
  if (!pending || pending.owner === 'commander') return [];
  if (pending.pattern !== 'sweep' && pending.pattern !== 'claw') return [];
  if (!pending.tiles.includes(tileKey(state.player.pos.x, state.player.pos.y))) return [];
  return [{
    kind: pending.pattern,
    tiles: [...pending.tiles],
    damage: pending.pattern === 'claw' ? meleeDamage : sweepDamage,
    hit: true,
  }];
}

function commanderAttacks(state: CombatState): BossAttack[] {
  const pending = state.pendingTelegraph;
  if (!pending || pending.owner !== 'commander') return [];
  if (pending.pattern !== 'cross' && pending.pattern !== 'claw') return [];
  if (!pending.tiles.includes(tileKey(state.player.pos.x, state.player.pos.y))) return [];
  return [{
    kind: pending.pattern,
    tiles: [...pending.tiles],
    damage: pending.pattern === 'cross' ? COMMANDER_CROSS_DAMAGE : COMMANDER_CLAW_DAMAGE,
    hit: true,
  }];
}

export function crossTiles(board: TileKind[][], center: GridPos): string[] {
  const tiles = new Set<string>();
  for (let x = 0; x < board[0]!.length; x++) {
    if (!isBlocked(board, x, center.y)) tiles.add(tileKey(x, center.y));
  }
  for (let y = 0; y < board.length; y++) {
    if (!isBlocked(board, center.x, y)) tiles.add(tileKey(center.x, y));
  }
  return [...tiles];
}

export function sweepTiles(
  board: TileKind[][],
  center: GridPos,
  axis: 'row' | 'column',
  width: number,
): string[] {
  const back = Math.floor((width - 1) / 2);
  const forth = width - 1 - back;
  const tiles: string[] = [];
  for (let i = -back; i <= forth; i++) {
    const pos = axis === 'row'
      ? { x: center.x + i, y: center.y }
      : { x: center.x, y: center.y + i };
    if (isBlocked(board, pos.x, pos.y)) continue;
    tiles.push(tileKey(pos.x, pos.y));
  }
  return tiles;
}

export function clawTiles(board: TileKind[][], center: GridPos): string[] {
  const tiles: string[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (!isBlocked(board, center.x + dx, center.y + dy)) {
        tiles.push(tileKey(center.x + dx, center.y + dy));
      }
    }
  }
  return tiles;
}

function occupiedByOthers(state: CombatState, pos: GridPos, selfId: string): boolean {
  return [state.player, ...state.enemies].some(
    (f) => f.id !== selfId && f.hp > 0 && f.pos.x === pos.x && f.pos.y === pos.y,
  ) || state.turrets.some((t) => t.pos.x === pos.x && t.pos.y === pos.y);
}

function summonTiles(state: CombatState, center: GridPos, typeId: EnemyTypeId, count: number): BossSummon[] {
  const free: GridPos[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const tile = { x: center.x + dx, y: center.y + dy };
      if (!isBlocked(state.board, tile.x, tile.y) && !occupiedByOthers(state, tile, '')) {
        free.push(tile);
      }
    }
  }
  free.sort((a, b) => a.y - b.y || a.x - b.x);
  return free.slice(0, count).map((pos) => ({ typeId, pos }));
}

function mutationTiles(state: CombatState, rng: () => number): string[] {
  const occupied = new Set(
    [state.player, ...state.enemies, ...state.turrets.map((t) => ({ pos: t.pos }))]
      .map((f) => tileKey(f.pos.x, f.pos.y)),
  );
  const candidates: string[] = [];
  for (let y = 0; y < state.board.length; y++) {
    for (let x = 0; x < state.board[y]!.length; x++) {
      const key = tileKey(x, y);
      if (state.board[y]![x] === 'floor' && !occupied.has(key)) candidates.push(key);
    }
  }
  const picked: string[] = [];
  while (picked.length < 2 && candidates.length > 0) {
    picked.push(candidates.splice(Math.floor(rng() * candidates.length), 1)[0]!);
  }
  return picked;
}

export function shiftStep(state: CombatState, sentinel: Fighter): GridPos | null {
  const player = state.player.pos;
  const dist = chebyshev(sentinel.pos, player);
  let best: GridPos | null = null;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const q = { x: sentinel.pos.x + dx, y: sentinel.pos.y + dy };
      if (isBlocked(state.board, q.x, q.y) || occupiedByOthers(state, q, sentinel.id)) continue;
      if (chebyshev(q, player) >= dist) continue;
      if (best === null || q.y < best.y || (q.y === best.y && q.x < best.x)) best = q;
    }
  }
  return best;
}

function commanderEscorts(state: CombatState, suit: Fighter): BossSummon[] {
  if (suit.commanderReinforced === true) return [];
  if (suit.hp * 2 > COMMANDER_MAX_HP) return [];
  return summonTiles(
    state,
    suit.pos,
    'gun-drone',
    suit.variant === 'supreme' ? COMMANDER_VARIANT_ESCORTS : 1,
  );
}

export function commanderPlan(state: CombatState, suit: Fighter): CommanderPlan {
  const player = state.player.pos;
  const dist = chebyshev(suit.pos, player);
  let pattern: CommanderPattern;
  let telegraphTiles: string[] = [];
  let shiftTo: GridPos | null = null;
  let plasmaStrike = false;
  if (dist > COMMANDER_SHIFT_DISTANCE) {
    pattern = 'shift';
    shiftTo = shiftStep(state, suit);
  } else if (dist >= COMMANDER_CROSS_DISTANCE) {
    pattern = 'cross';
    telegraphTiles = crossTiles(state.board, player);
  } else if (suit.variant === 'supreme') {
    const step = (suit.commanderVolleys ?? 0) % COMMANDER_VARIANT_VOLLEY_CYCLE;
    if (step === 2) {
      pattern = 'cross';
      telegraphTiles = crossTiles(state.board, player);
    } else if (step === 0) {
      pattern = 'plasma';
      plasmaStrike = true;
    } else {
      pattern = 'claw';
      telegraphTiles = clawTiles(state.board, suit.pos);
    }
  } else if ((suit.commanderVolleys ?? 0) % 2 === 0) {
    pattern = 'plasma';
    plasmaStrike = true;
  } else {
    pattern = 'claw';
    telegraphTiles = clawTiles(state.board, suit.pos);
  }
  return {
    pattern,
    telegraphTiles,
    attacks: commanderAttacks(state),
    shiftTo,
    plasmaStrike,
    escorts: commanderEscorts(state, suit),
  };
}

export function drawEchoes(deck: readonly string[], rng: () => number): string[] {
  const distinct = [...new Set (deck)];
  const picked: string[] = [];
  while (picked.length < ECHO_COUNT && distinct.length > 0) {
    picked.push(distinct.splice(Math.floor(rng() * distinct.length), 1)[0]!);
  }
  return picked;
}

export function distortVerb(verb: string): EchoEffect {
  const card = CARDS.find((candidate) => candidate.id === verb);
  const effect = card?.effect;
  if (effect) {
    if (effect.kind === 'damage') {
      return { kind: 'strike', shape: effect.shape, range: effect.range };
    }
    if (effect.kind === 'heal') return { kind: 'repair', amount: ECHO_CORE_REPAIR };
    if (effect.kind === 'armor') return { kind: 'armor', amount: ECHO_SATELLITE_ARMOR };
    if (effect.kind === 'scan' || effect.kind === 'veil') {
      return { kind: 'veil', stacks: ECHO_VEIL_STACKS };
    }
    if (effect.kind === 'stance') return { kind: 'reface' };
  }
  return { kind: 'strike', shape: 'single', range: 0 };
}

export function inversionTiles(state: CombatState): string[] {
  const tiles: string[] = [];
  for (const key of state.sanctified) {
    const [xs, ys] = key.split(',');
    if (state.board[Number(ys)]?.[Number(xs)] === 'floor') tiles.push(key);
  }
  return tiles;
}

export function congregationPlan(state: CombatState, core: Fighter, rng: () => number): CongregationPlan {
  const coreDamage = ENEMY_TYPES['congregation-core'].attackDamage;
  const attacks = pendingAttacks(state, coreDamage, coreDamage);
  if (core.hp <= CONGREGATION_PHASE2_HP && core.cranzSung !== true) {
    return { pattern: 'cranz', telegraphTiles: [], attacks, shiftTo: null, mutations: inversionTiles(state) };
  }
  const player = state.player.pos;
  const dist = chebyshev(core.pos, player);
  let pattern: CongregationPattern;
  let telegraphTiles: string[] = [];
  let shiftTo: GridPos | null = null;
  if (dist <= 1) {
    pattern = 'claw';
    telegraphTiles = clawTiles(state.board, core.pos);
  } else if (dist > CONGREGATION_APPROACH_DISTANCE) {
    pattern = 'shift';
    shiftTo = shiftStep(state, core);
  } else {
    pattern = 'sweep';
    telegraphTiles = sweepTiles(
      state.board,
      player,
      rng() < 0.5 ? 'row' : 'column',
      core.cranzSung === true ? SENTINEL_SWEEP_WIDTH_2 : SENTINEL_SWEEP_WIDTH_1,
    );
  }
  return { pattern, telegraphTiles, attacks, shiftTo, mutations: [] };
}

export function commanderSpoils(rolled: Reward[], ownedRelics: readonly string[], rng: () => number): Reward[] {
  if (rolled.some((pick) => pick.kind === 'relic')) return rolled;
  const unowned = Object.keys(RELICS).filter((id) => !ownedRelics.includes(id));
  if (unowned.length === 0) return rolled;
  const relic: Reward = { kind: 'relic', id: unowned[Math.floor(rng() * unowned.length)]! };
  const cardIndex = rolled.map((pick) => pick.kind === 'card').lastIndexOf(true);
  if (cardIndex === -1) return [relic, ...rolled];
  const spoils = [...rolled];
  spoils[cardIndex] = relic;
  return spoils;
}