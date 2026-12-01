import { isBlocked, type TileKind } from './board';
import { CARDS, type CardDef, type CardEffect } from './cards';
import { ENEMY_TYPES, type EnemyTypeId, type EnemyType } from './enemies';
import { hasRelicHook } from './relics';
import type { GridPos } from './projection';
import { tileKey } from './threat';

export type Facing = 0 | 1 | 2 | 3;

export type StatusId = 'blessing' | 'corrupted' | 'scrambled' | 'malfunctioning';

export interface Fighter {
  id: string;
  typeId: 'techpriest' | EnemyTypeId;
  pos: GridPos;
  hp: number;
  facing: Facing;
  armor: number;
  statuses: StatusId[];
  elite?: boolean;
  reanimated?: boolean;
}

export interface Turret {
  id: string;
  pos: GridPos;
}

export interface CombatState {
  board: TileKind[][];
  sanctified: string[];
  player: Fighter;
  enemies: Fighter[];
  turrets: Turret[];
  turn: 'player' | 'enemy' | 'won' | 'lost';
  turnCount: number;
  energy: number;
  deck: string[];
  hand: string[];
  discard: string[];
  scannedTurns: number;
  stasisNext: boolean;
  nextUnitId: number;
  relics: string[];
  firstRiteUsed: boolean;
}

export type CombatEvent =
  | { type: 'move'; unitId: string; path: GridPos[] }
  | { type: 'attack'; attackerId: string; targetId: string; from: GridPos; damage: number; rear: boolean; killed: boolean }
  | { type: 'damage'; unitId: string; amount: number; killed: boolean }
  | { type: 'status'; unitId: string; status: StatusId }
  | { type: 'tile'; key: string; kind: 'sanctify' }
  | { type: 'summon'; unitId: string; pos: GridPos }
  | { type: 'spawn'; typeId: EnemyTypeId; unitId: string; pos: GridPos }
  | { type: 'push'; unitId: string; from: GridPos; to: GridPos }
  | { type: 'reassemble'; unitId: string; pos: GridPos; hp: number }
  | { type: 'turnEnd'; turn: CombatState['turn'] };

export const MOVE_RANGE = 3;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const HAZARD_DAMAGE = 2;
export const RAISED_RANGE_BONUS = 1;
export const SANCTIFIED_BONUS = 2;
export const PLAYER_MAX_HP = 30;
export const TURRET_CAP = 3;
export const TURRET_PLACE_RANGE = 2;
export const TURRET_RANGE = 3;
export const TURRET_DAMAGE = 2;

const REAR_MULTIPLIER = 1.5;
const CORRUPTED_DAMAGE = 2;
const ELITE_HP_MULTIPLIER = 1.5;
const ELITE_DAMAGE_BONUS = 1;
const REANIMATE_CHANCE = 0.5;
const REANIMATE_MIN_HP = 3;
const KILL_HEAL = 2;
const REAPABLE_TYPES: ReadonlySet<string> = new Set(['warrior', 'immortal']);

const FACING_DELTAS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 0], [0, -1], [-1, 0],
];

export const STARTER_DECK: string[] = [
  'las-prayer', 'las-prayer', 'las-prayer',
  'cog-step', 'cog-step',
  'binharic-lash', 'binharic-lash',
  'servo-skull',
  'machine-blessing', 'machine-blessing',
];

export function chebyshev(a: GridPos, b: GridPos): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function facingFromDelta(dx: number, dy: number): Facing {
  if (dx === 0 && dy === 0) return 0;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 1 : 3;
  return dy > 0 ? 0 : 2;
}

export function isRear(attackerPos: GridPos, target: Fighter): boolean {
  switch (target.facing) {
    case 0: return attackerPos.y < target.pos.y;
    case 1: return attackerPos.x < target.pos.x;
    case 2: return attackerPos.y > target.pos.y;
    case 3: return attackerPos.x > target.pos.x;
  }
}

export function losClear(board: TileKind[][], from: GridPos, to: GridPos): boolean {
  let x = from.x;
  let y = from.y;
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  const sx = from.x < to.x ? 1 : -1;
  const sy = from.y < to.y ? 1 : -1;
  let err = dx - dy;
  while (x !== to.x || y !== to.y) {
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
    if (x === to.x && y === to.y) break;
    if (isBlocked(board, x, y)) return false;
  }
  return !isBlocked(board, to.x, to.y);
}

export function reach(
  board: TileKind[][],
  from: GridPos,
  range: number,
  occupied: GridPos[],
  phaseWalls = false,
): GridPos[] {
  const isOccupied = (p: GridPos) => occupied.some((o) => o.x === p.x && o.y === p.y);
  const passable = phaseWalls
    ? (p: GridPos) => board[p.y]?.[p.x] !== undefined
    : (p: GridPos) => !isBlocked(board, p.x, p.y);
  const reached = new Map<string, GridPos>([[tileKey(from.x, from.y), from]]);
  let frontier: GridPos[] = [from];
  for (let step = 0; step < range && frontier.length > 0; step++) {
    const next: GridPos[] = [];
    for (const p of frontier) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const q = { x: p.x + dx, y: p.y + dy };
          const key = tileKey(q.x, q.y);
          if (reached.has(key) || !passable(q)) continue;
          reached.set(key, q);
          if (!isOccupied(q)) next.push(q);
        }
      }
    }
    frontier = next;
  }
  return [...reached.values()];
}

export function createCombat(
  board: TileKind[][],
  playerPos: GridPos,
  enemyPlacements: { typeId: EnemyTypeId; pos: GridPos; elite?: boolean; facing?: Facing }[],
  deck: string[],
  relics: string[] = [],
): CombatState {
  const state: CombatState = {
    board,
    sanctified: [],
    player: {
      id: 'player',
      typeId: 'techpriest',
      pos: { ...playerPos },
      hp: 0,
      facing: 0,
      armor: 0,
      statuses: [],
      elite: false,
      reanimated: false,
    },
    enemies: enemyPlacements.map((placement, i) => ({
      id: `e${i + 1}`,
      typeId: placement.typeId,
      pos: { ...placement.pos },
      hp: enemyMaxHp(placement.typeId, placement.elite === true),
      facing: placement.facing ?? 2,
      armor: 0,
      statuses: [],
      elite: placement.elite === true,
      reanimated: false,
    })),
    turrets: [],
    turn: 'player',
    turnCount: 1,
    energy: 0,
    deck: [...deck],
    hand: [],
    discard: [],
    scannedTurns: 0,
    stasisNext: false,
    nextUnitId: enemyPlacements.length + 1,
    relics: [...relics],
    firstRiteUsed: false,
  };
  state.player.hp = playerMaxHp(state);
  state.energy = energyPerTurn(state);
  return state;
}

export function energyPerTurn(state: CombatState): number {
  return ENERGY_PER_TURN + (hasRelicHook(state.relics, 'maxEnergy+1') ? 1 : 0);
}

export function handSize(state: CombatState): number {
  return HAND_SIZE + (hasRelicHook(state.relics, 'handSize+1') ? 1 : 0);
}

export function playerMaxHp(state: CombatState): number {
  return PLAYER_MAX_HP + (hasRelicHook(state.relics, 'maxHp+3') ? 3 : 0);
}

export function enemyMaxHp(typeId: EnemyTypeId, elite: boolean): number {
  return elite ? Math.ceil(ENEMY_TYPES[typeId].maxHp * ELITE_HP_MULTIPLIER) : ENEMY_TYPES[typeId].maxHp;
}

export function fighterName(f: Fighter): string {
  return (f.elite === true ? 'Elite ' : '') + ENEMY_TYPES[f.typeId as EnemyTypeId].name;
}

function cloneFighter(fighter: Fighter): Fighter {
  return { ...fighter, pos: { ...fighter.pos }, statuses: [...fighter.statuses] };
}

function cloneState(state: CombatState): CombatState {
  return {
    ...state,
    sanctified: [...state.sanctified],
    player: cloneFighter(state.player),
    enemies: state.enemies.map(cloneFighter),
    turrets: state.turrets.map((t) => ({ id: t.id, pos: { ...t.pos } })),
    deck: [...state.deck],
    hand: [...state.hand],
    discard: [...state.discard],
  };
}

function findFighter(state: CombatState, id: string): Fighter | undefined {
  return state.player.id === id ? state.player : state.enemies.find((e) => e.id === id);
}

function isOccupied(state: CombatState, pos: GridPos, selfId: string): boolean {
  return [state.player, ...state.enemies].some(
    (f) => f.id !== selfId && f.hp > 0 && f.pos.x === pos.x && f.pos.y === pos.y,
  ) || state.turrets.some((t) => t.pos.x === pos.x && t.pos.y === pos.y);
}

export function isTileFree(state: CombatState, pos: GridPos): boolean {
  if (isBlocked(state.board, pos.x, pos.y)) return false;
  return !isOccupied(state, pos, 'none');
}

function tileAt(board: TileKind[][], pos: GridPos): TileKind | undefined {
  return board[pos.y]?.[pos.x];
}

export function castRange(state: CombatState, range: number): number {
  return range
    + (tileAt(state.board, state.player.pos) === 'raised' ? RAISED_RANGE_BONUS : 0)
    + (hasRelicHook(state.relics, 'castRange+1') ? 1 : 0);
}

function enemyStats(typeId: Fighter['typeId']): EnemyType {
  return ENEMY_TYPES[typeId as EnemyTypeId];
}

export function coneTiles(pos: GridPos, facing: Facing): GridPos[] {
  const [fx, fy] = FACING_DELTAS[facing]!;
  const ahead = { x: pos.x + fx, y: pos.y + fy };
  const sx = fx === 0 ? 1 : 0;
  const sy = fy === 0 ? 1 : 0;
  return [
    ahead,
    { x: ahead.x + sx, y: ahead.y + sy },
    { x: ahead.x - sx, y: ahead.y - sy },
  ];
}

export function lineTiles(board: TileKind[][], from: GridPos, range: number): GridPos[] {
  const tiles: GridPos[] = [];
  for (const [dx, dy] of FACING_DELTAS) {
    for (let i = 1; i <= range; i++) {
      const tile = { x: from.x + dx * i, y: from.y + dy * i };
      if (isBlocked(board, tile.x, tile.y)) break;
      tiles.push(tile);
    }
  }
  return tiles;
}

export function tilesWithin(center: GridPos, radius: number): GridPos[] {
  const tiles: GridPos[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      tiles.push({ x: center.x + dx, y: center.y + dy });
    }
  }
  return tiles;
}

export function movePlayer(state: CombatState, path: GridPos[]): CombatState {
  if (state.turn !== 'player' || path.length === 0 || path.length > MOVE_RANGE) return state;
  if (state.energy < path.length) return state;
  let from = state.player.pos;
  let facing = state.player.facing;
  for (const step of path) {
    if (chebyshev(from, step) !== 1) return state;
    if (isBlocked(state.board, step.x, step.y)) return state;
    if (isOccupied(state, step, 'player')) return state;
    facing = facingFromDelta(step.x - from.x, step.y - from.y);
    from = step;
  }
  const next = cloneState(state);
  next.player.pos = { ...from };
  next.player.facing = facing;
  next.energy -= path.length;
  return next;
}

function drawOne(state: CombatState, rng: () => number): boolean {
  if (state.deck.length === 0) {
    if (state.discard.length === 0) return false;
    const reshuffled: string[] = [];
    while (state.discard.length > 0) {
      const index = Math.floor(rng() * state.discard.length);
      reshuffled.push(state.discard.splice(index, 1)[0]!);
    }
    state.deck = reshuffled;
  }
  const index = Math.floor(rng() * state.deck.length);
  state.hand.push(...state.deck.splice(index, 1));
  return true;
}

export function drawCards(state: CombatState, rng: () => number): CombatState {
  const next = cloneState(state);
  while (next.hand.length < handSize(next) && drawOne(next, rng)) {
  }
  return next;
}

export function castRite(
  state: CombatState,
  cardId: string,
  targetUnitId: string | null,
  targetTile: GridPos | null,
  rng: () => number = Math.random,
): { state: CombatState; events: CombatEvent[] } {
  if (state.turn !== 'player') return { state, events: [] };
  if (!state.hand.includes(cardId)) return { state, events: [] };
  const card = CARDS.find((c) => c.id === cardId);
  if (!card || state.energy < riteCost(state, card)) return { state, events: [] };

  const applied = applyEffect(state, card, targetUnitId, targetTile, rng);
  if (!applied) return { state, events: [] };

  const next = applied.state;
  const handIndex = next.hand.indexOf(cardId);
  if (handIndex !== -1) {
    next.hand.splice(handIndex, 1);
    next.discard.push(cardId);
  }
  next.energy -= riteCost(next, card);
  if (card.kind === 'Rite') next.firstRiteUsed = true;
  if (card.hpCost) {
    next.player.hp = Math.max(0, next.player.hp - card.hpCost);
    applied.events.push({
      type: 'damage',
      unitId: 'player',
      amount: card.hpCost,
      killed: next.player.hp === 0,
    });
    if (next.player.hp === 0) next.turn = 'lost';
  }
  return { state: next, events: applied.events };
}

function riteCost(state: CombatState, card: CardDef): number {
  const discount = card.kind === 'Rite'
    && !state.firstRiteUsed
    && hasRelicHook(state.relics, 'firstRiteDiscount1')
    ? 1
    : 0;
  return Math.max(0, card.cost - discount);
}

function applyEffect(
  state: CombatState,
  card: CardDef,
  targetUnitId: string | null,
  targetTile: GridPos | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const effect = card.effect;
  switch (effect.kind) {
    case 'damage': return applyDamageEffect(state, effect, targetUnitId, rng);
    case 'heal': {
      const next = cloneState(state);
      next.player.hp = Math.min(playerMaxHp(next), next.player.hp + effect.amount);
      return { state: next, events: [] };
    }
    case 'armor': {
      const next = cloneState(state);
      next.player.armor += effect.amount;
      return { state: next, events: [] };
    }
    case 'energy': {
      const next = cloneState(state);
      next.energy += effect.amount;
      return { state: next, events: [] };
    }
    case 'draw': {
      const next = cloneState(state);
      for (let i = 0; i < effect.amount && drawOne(next, rng); i++) {
      }
      return { state: next, events: [] };
    }
    case 'scan': {
      const next = cloneState(state);
      next.scannedTurns = effect.turns;
      return { state: next, events: [] };
    }
    case 'sanctify': return applySanctify(state, effect, targetTile);
    case 'summonTurret': return applySummonTurret(state, targetTile);
    case 'pull': return applyPull(state, effect, targetUnitId);
    case 'stasis': {
      const next = cloneState(state);
      next.stasisNext = true;
      return { state: next, events: [] };
    }
    case 'moveStep': return applyMoveStep(state, targetTile);
  }
}

function applyDamageEffect(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'damage' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  if (effect.shape === 'single') {
    const enemy = targetUnitId
      ? state.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
      : undefined;
    if (!enemy) return null;
    if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
    if (effect.los && !losClear(state.board, state.player.pos, enemy.pos)) return null;
    return strike(state, enemy, effect, rng);
  }
  let cur = cloneState(state);
  const events: CombatEvent[] = [];
  for (const snapshot of state.enemies) {
    if (!inDamageShape(state, effect, snapshot.pos)) continue;
    const enemy = cur.enemies.find((e) => e.id === snapshot.id);
    if (!enemy || enemy.hp <= 0) continue;
    const result = strike(cur, enemy, effect, rng);
    cur = result.state;
    events.push(...result.events);
  }
  return { state: cur, events };
}

function inDamageShape(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'damage' }>,
  pos: GridPos,
): boolean {
  const player = state.player.pos;
  switch (effect.shape) {
    case 'single':
      return false; 
    case 'line': {
      if (pos.x !== player.x && pos.y !== player.y) return false;
      if (chebyshev(player, pos) > castRange(state, effect.range)) return false;
      return losClear(state.board, player, pos);
    }
    case 'cone':
      return coneTiles(player, state.player.facing).some((t) => t.x === pos.x && t.y === pos.y);
    case 'arc1':
      return chebyshev(player, pos) === 1;
  }
}

function strike(
  cur: CombatState,
  enemy: Fighter,
  effect: Extract<CardEffect, { kind: 'damage' }>,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const result = resolveAttack(cur, cur.player, enemy, effect.amount, rng, {
    ignoreArmor: effect.ignoreArmor,
  });
  if (effect.corrupt) {
    const survivor = result.state.enemies.find((e) => e.id === enemy.id);
    if (survivor) {
      survivor.statuses.push('corrupted');
      result.events.push({ type: 'status', unitId: survivor.id, status: 'corrupted' });
    }
  }
  return result;
}

function applySanctify(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'sanctify' }>,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  let centers: GridPos[];
  if (effect.shape === 'tile') {
    if (!targetTile) return null;
    if (chebyshev(state.player.pos, targetTile) > castRange(state, effect.range)) return null;
    if (isBlocked(state.board, targetTile.x, targetTile.y)) return null;
    centers = [targetTile];
  } else {
    centers = tilesWithin(state.player.pos, effect.range);
  }
  const next = cloneState(state);
  const events: CombatEvent[] = [];
  for (const tile of centers) {
    if (isBlocked(state.board, tile.x, tile.y)) continue;
    const key = tileKey(tile.x, tile.y);
    if (next.sanctified.includes(key)) continue;
    next.sanctified.push(key);
    events.push({ type: 'tile', key, kind: 'sanctify' });
  }
  if (events.length === 0) return null;
  return { state: next, events };
}

function applySummonTurret(
  state: CombatState,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  if (!targetTile) return null;
  if (state.turrets.length >= TURRET_CAP) return null;
  if (chebyshev(state.player.pos, targetTile) > castRange(state, TURRET_PLACE_RANGE)) return null;
  if (!isTileFree(state, targetTile)) return null;
  const next = cloneState(state);
  const turret: Turret = { id: `turret-${next.turrets.length + 1}`, pos: { ...targetTile } };
  next.turrets.push(turret);
  return { state: next, events: [{ type: 'summon', unitId: turret.id, pos: { ...turret.pos } }] };
}

function applyPull(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'pull' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = targetUnitId
    ? state.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
    : undefined;
  if (!enemy) return null;
  if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
  if (!losClear(state.board, state.player.pos, enemy.pos)) return null;

  const next = cloneState(state);
  const pulled = next.enemies.find((e) => e.id === enemy.id)!;
  const step = dominantStep(next.player.pos.x - pulled.pos.x, next.player.pos.y - pulled.pos.y);
  const dest = { x: pulled.pos.x + step.x, y: pulled.pos.y + step.y };
  if (!isTileFree(next, dest)) return { state: next, events: [] };
  pulled.facing = facingFromDelta(step.x, step.y);
  pulled.pos = dest;
  return { state: next, events: [{ type: 'move', unitId: pulled.id, path: [{ ...dest }] }] };
}

function applyMoveStep(
  state: CombatState,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  if (!targetTile) return null;
  if (chebyshev(state.player.pos, targetTile) !== 1) return null;
  if (!isTileFree(state, targetTile)) return null;
  const next = cloneState(state);
  next.player.pos = { ...targetTile };
  next.player.facing = facingFromDelta(targetTile.x - state.player.pos.x, targetTile.y - state.player.pos.y);
  return { state: next, events: [{ type: 'move', unitId: 'player', path: [{ ...targetTile }] }] };
}

export interface AttackOptions {
  ignoreArmor?: boolean;
}

export function resolveAttack(
  state: CombatState,
  attacker: Fighter,
  target: Fighter,
  base: number,
  rng: () => number = Math.random,
  opts: AttackOptions = {},
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  const attackerRef = findFighter(next, attacker.id);
  const targetRef = findFighter(next, target.id);
  if (!attackerRef || !targetRef || attackerRef.hp <= 0 || targetRef.hp <= 0) {
    return { state, events: [] };
  }

  let actualTarget = targetRef;
  if (attackerRef.statuses.includes('malfunctioning') && rng() < 0.5) {
    const allies = attackerRef.id === 'player'
      ? []
      : next.enemies.filter(
          (e) => e.id !== attackerRef.id && e.hp > 0 && chebyshev(e.pos, attackerRef.pos) === 1,
        );
    if (allies.length > 0) {
      actualTarget = allies[Math.floor(rng() * allies.length)]!;
    }
  }

  const rear = isRear(attackerRef.pos, actualTarget);
  let damage = Math.floor(base * (rear ? REAR_MULTIPLIER : 1));
  if (
    attackerRef.id === 'player'
    && next.sanctified.includes(tileKey(attackerRef.pos.x, attackerRef.pos.y))
  ) {
    damage += SANCTIFIED_BONUS + (hasRelicHook(next.relics, 'formulaBonus+1') ? 1 : 0);
  }
  const wound = applyWound(next, actualTarget, damage, opts.ignoreArmor ?? false, rng);
  if (wound.killed && attackerRef.id === 'player' && hasRelicHook(next.relics, 'killHeal2')) {
    next.player.hp = Math.min(playerMaxHp(next), next.player.hp + KILL_HEAL);
  }
  if (next.enemies.length === 0) {
    next.turn = 'won';
  }
  const events: CombatEvent[] = [{
    type: 'attack',
    attackerId: attackerRef.id,
    targetId: actualTarget.id,
    from: { ...attackerRef.pos },
    damage,
    rear,
    killed: wound.killed,
  }, ...wound.events];
  return { state: next, events };
}

function applyWound(
  state: CombatState,
  target: Fighter,
  damage: number,
  ignoreArmor: boolean,
  rng: () => number = Math.random,
): { killed: boolean; events: CombatEvent[] } {
  const absorbed = ignoreArmor ? 0 : Math.min(target.armor, damage);
  target.armor -= absorbed;
  target.hp = Math.max(0, target.hp - (damage - absorbed));
  const events: CombatEvent[] = [];
  const killed = target.hp === 0;
  if (killed && target.id !== 'player') reapEnemy(state, target, events, rng);
  return { killed, events };
}

function reapEnemy(state: CombatState, dead: Fighter, events: CombatEvent[], rng: () => number): void {
  if (
    REAPABLE_TYPES.has(dead.typeId)
    && dead.reanimated !== true
    && rng() < REANIMATE_CHANCE
  ) {
    const ref = state.enemies.find((e) => e.id === dead.id)!;
    ref.reanimated = true;
    ref.statuses = [];
    ref.hp = Math.max(
      REANIMATE_MIN_HP,
      Math.floor(enemyMaxHp(ref.typeId as EnemyTypeId, ref.elite === true) / 2),
    );
    events.push({ type: 'reassemble', unitId: ref.id, pos: { ...ref.pos }, hp: ref.hp });
    return;
  }
  state.enemies = state.enemies.filter((e) => e.id !== dead.id);
  if (dead.typeId === 'scarab') fissionScarab(state, dead, events);
}

function fissionScarab(state: CombatState, dead: Fighter, events: CombatEvent[]): void {
  const free: GridPos[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const tile = { x: dead.pos.x + dx, y: dead.pos.y + dy };
      if (isTileFree(state, tile)) free.push(tile);
    }
  }
  free.sort((a, b) => a.y - b.y || a.x - b.x);
  const fragmentHp = hasRelicHook(state.relics, 'fragmentHp1')
    ? 1
    : ENEMY_TYPES['scarab-half'].maxHp;
  for (const tile of free.slice(0, 2)) {
    const unitId = `e${state.nextUnitId}`;
    state.nextUnitId += 1;
    state.enemies.push({
      id: unitId,
      typeId: 'scarab-half',
      pos: { ...tile },
      hp: fragmentHp,
      facing: facingFromDelta(state.player.pos.x - tile.x, state.player.pos.y - tile.y),
      armor: 0,
      statuses: [],
    });
    events.push({ type: 'spawn', typeId: 'scarab-half', unitId, pos: { ...tile } });
  }
}

function nearestTurretTarget(state: CombatState, from: GridPos): Fighter | null {
  let best: Fighter | null = null;
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    if (chebyshev(enemy.pos, from) > TURRET_RANGE) continue;
    if (!losClear(state.board, from, enemy.pos)) continue;
    if (!best || betterCandidate(enemy.pos, best.pos, from) === enemy.pos) best = enemy;
  }
  return best;
}

function dominantStep(dx: number, dy: number): GridPos {
  return Math.abs(dx) >= Math.abs(dy)
    ? { x: Math.sign(dx), y: 0 }
    : { x: 0, y: Math.sign(dy) };
}

function reapPush(state: CombatState, attacker: Fighter): CombatEvent[] {
  if (state.player.hp <= 0 || hasRelicHook(state.relics, 'pushImmune')) return [];
  const step = dominantStep(
    state.player.pos.x - attacker.pos.x,
    state.player.pos.y - attacker.pos.y,
  );
  const dest = { x: state.player.pos.x + step.x, y: state.player.pos.y + step.y };
  if (!isTileFree(state, dest)) return [];
  const from = { ...state.player.pos };
  state.player.pos = dest;
  return [{ type: 'push', unitId: 'player', from, to: { ...dest } }];
}

function overwatchStep(state: CombatState, enemy: Fighter): CombatEvent[] {
  const player = state.player;
  if (player.hp <= 0 || chebyshev(enemy.pos, player.pos) !== 1) return [];
  let best: GridPos | null = null;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const q = { x: enemy.pos.x + dx, y: enemy.pos.y + dy };
      if (isBlocked(state.board, q.x, q.y) || isOccupied(state, q, enemy.id)) continue;
      if (chebyshev(q, player.pos) <= 1) continue;
      if (!best || fartherCandidate(best, q, player.pos) === q) best = q;
    }
  }
  if (!best) return [];
  const facing = facingFromDelta(player.pos.x - best.x, player.pos.y - best.y);
  const fresh = state.enemies.find((e) => e.id === enemy.id)!;
  fresh.pos = { ...best };
  fresh.facing = facing;
  return [{ type: 'move', unitId: fresh.id, path: [{ ...best }] }];
}

function fartherCandidate(a: GridPos, b: GridPos, playerPos: GridPos): GridPos {
  const da = chebyshev(a, playerPos);
  const db = chebyshev(b, playerPos);
  if (da !== db) return da > db ? a : b;
  if (a.y !== b.y) return a.y < b.y ? a : b;
  return a.x < b.x ? a : b;
}

export function endPlayerTurn(
  state: CombatState,
  rng: () => number = Math.random,
): { state: CombatState; events: CombatEvent[] } {
  if (state.turn !== 'player') return { state, events: [] };
  const next = cloneState(state);
  next.turn = 'enemy';
  next.discard.push(...next.hand);
  next.hand = [];
  const events: CombatEvent[] = [{ type: 'turnEnd', turn: 'enemy' }];

  if (tileAt(next.board, next.player.pos) === 'hazard') {
    next.player.hp = Math.max(0, next.player.hp - HAZARD_DAMAGE);
    events.push({ type: 'damage', unitId: next.player.id, amount: HAZARD_DAMAGE, killed: next.player.hp === 0 });
  }
  for (const fighter of [next.player, ...next.enemies]) {
    if (fighter.statuses.includes('corrupted')) {
      fighter.hp = Math.max(0, fighter.hp - CORRUPTED_DAMAGE);
      events.push({ type: 'damage', unitId: fighter.id, amount: CORRUPTED_DAMAGE, killed: fighter.hp === 0 });
      if (fighter.hp === 0 && fighter.id !== 'player') reapEnemy(next, fighter, events, rng);
    }
  }
  if (next.player.hp <= 0) {
    next.turn = 'lost';
  }
  return { state: next, events };
}

export function enemyTurn(
  state: CombatState,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  if (state.turn !== 'enemy') return { state, events: [] };
  let cur = cloneState(state);
  const events: CombatEvent[] = [];
  const stasis = cur.stasisNext;
  cur.stasisNext = false;

  for (const snapshot of state.enemies) {
    const enemy = cur.enemies.find((e) => e.id === snapshot.id);
    if (!enemy || enemy.hp <= 0) continue;
    if (enemy.statuses.includes('scrambled')) {
      enemy.statuses = enemy.statuses.filter((s) => s !== 'scrambled');
      events.push({ type: 'status', unitId: enemy.id, status: 'scrambled' });
      continue;
    }
    const plan = planEnemy(cur, enemy, stasis);
    if (plan.attackTarget) {
      const damage = enemyStats(enemy.typeId).attackDamage + (enemy.elite === true ? ELITE_DAMAGE_BONUS : 0);
      const result = resolveAttack(cur, enemy, cur.player, damage, rng);
      cur = result.state;
      events.push(...result.events);
      if (enemy.typeId === 'warrior') events.push(...reapPush(cur, enemy));
      if (enemy.typeId === 'immortal') events.push(...overwatchStep(cur, enemy));
    } else {
      if (plan.movePath.length > 0) {
        const path = plan.movePath;
        enemy.pos = path[path.length - 1]!;
        enemy.facing = facingFromDelta(cur.player.pos.x - enemy.pos.x, cur.player.pos.y - enemy.pos.y);
        events.push({ type: 'move', unitId: enemy.id, path });
      }
      if (tileAt(cur.board, enemy.pos) === 'hazard') {
        enemy.hp = Math.max(0, enemy.hp - HAZARD_DAMAGE);
        events.push({ type: 'damage', unitId: enemy.id, amount: HAZARD_DAMAGE, killed: enemy.hp === 0 });
        if (enemy.hp === 0) reapEnemy(cur, enemy, events, rng);
      }
    }
    if (cur.player.hp <= 0 || cur.enemies.length === 0) break;
  }

  if (cur.player.hp > 0) {
    for (const turret of cur.turrets) {
      const target = nearestTurretTarget(cur, turret.pos);
      if (!target) continue;
      const next = cloneState(cur);
      const victim = next.enemies.find((e) => e.id === target.id)!;
      const wound = applyWound(next, victim, TURRET_DAMAGE, false, rng);
      if (wound.killed && hasRelicHook(next.relics, 'killHeal2')) {
        next.player.hp = Math.min(playerMaxHp(next), next.player.hp + KILL_HEAL);
      }
      events.push({
        type: 'attack',
        attackerId: turret.id,
        targetId: victim.id,
        from: { ...turret.pos },
        damage: TURRET_DAMAGE,
        rear: false,
        killed: wound.killed,
      }, ...wound.events);
      cur = next;
      if (cur.enemies.length === 0) break;
    }
  }

  if (cur.player.hp <= 0) {
    cur.turn = 'lost';
  } else if (cur.enemies.length === 0) {
    cur.turn = 'won';
  } else {
    cur.turn = 'player';
    cur.turnCount += 1;
    cur.energy = energyPerTurn(cur);
    cur.player.armor = 0;
    if (hasRelicHook(cur.relics, 'armorPerTurn+1')) cur.player.armor = 1;
    cur.firstRiteUsed = false;
    cur.scannedTurns = Math.max(0, cur.scannedTurns - 1);
  }
  return { state: cur, events };
}

export interface EnemyPlan {
  movePath: GridPos[];
  attackTarget: string | null;
}

function stasised(stats: EnemyType, stasis: boolean): EnemyType {
  return stasis ? { ...stats, moveRange: Math.max(1, stats.moveRange - 1) } : stats;
}

function planEnemy(cur: CombatState, enemy: Fighter, stasis: boolean): EnemyPlan {
  if (enemy.statuses.includes('scrambled')) return { movePath: [], attackTarget: null };
  const stats = stasised(enemyStats(enemy.typeId), stasis);
  const dist = chebyshev(enemy.pos, cur.player.pos);
  if (dist <= stats.attackRange && (stats.attackRange === 1 || losClear(cur.board, enemy.pos, cur.player.pos))) {
    return { movePath: [], attackTarget: cur.player.id };
  }
  return { movePath: approach(cur, enemy, stats), attackTarget: null };
}

export function planEnemyTurn(state: CombatState, enemy: Fighter): EnemyPlan { 
  return planEnemy(state, enemy, state.stasisNext);
}

function approach(cur: CombatState, enemy: Fighter, stats: EnemyType): GridPos[] {
  const path: GridPos[] = [];
  let pos = enemy.pos;
  for (let step = 0; step < stats.moveRange; step++) {
    if (inAttackPosition(cur, pos, stats)) break;
    const candidate = greedyStep(cur, enemy.id, pos, cur.player.pos, stats.phases === true);
    if (!candidate || (candidate.x === pos.x && candidate.y === pos.y)) break;
    path.push(candidate);
    pos = candidate;
  }
  while (path.length > 0 && isBlocked(cur.board, path[path.length - 1]!.x, path[path.length - 1]!.y)) {
    path.pop();
  }
  return path;
}

function inAttackPosition(cur: CombatState, pos: GridPos, stats: EnemyType): boolean {
  if (chebyshev(pos, cur.player.pos) > stats.attackRange) return false;
  return stats.attackRange === 1 || losClear(cur.board, pos, cur.player.pos);
}

function opensApproach(
  cur: CombatState,
  selfId: string,
  q: GridPos,
  playerPos: GridPos,
  homeDist: number,
  phaseWalls: boolean,
): boolean {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const r = { x: q.x + dx, y: q.y + dy };
      const passable = phaseWalls
        ? cur.board[r.y]?.[r.x] !== undefined
        : !isBlocked(cur.board, r.x, r.y);
      if (!passable || isOccupied(cur, r, selfId)) continue;
      if (chebyshev(r, playerPos) < homeDist) return true;
    }
  }
  return false;
}

function betterStep(
  a: GridPos,
  aOpens: boolean,
  b: GridPos,
  bOpens: boolean,
  playerPos: GridPos,
): boolean {
  const da = chebyshev(a, playerPos);
  const db = chebyshev(b, playerPos);
  if (da !== db) return db < da;
  if (aOpens !== bOpens) return bOpens;
  if (a.y !== b.y) return b.y < a.y;
  return b.x < a.x;
}

function greedyStep(cur: CombatState, selfId: string, from: GridPos, playerPos: GridPos, phaseWalls: boolean): GridPos | null {
  const homeDist = chebyshev(from, playerPos);
  let best: GridPos = { ...from };
  let bestOpens = false;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const q = { x: from.x + dx, y: from.y + dy };
      const passable = phaseWalls
        ? cur.board[q.y]?.[q.x] !== undefined
        : !isBlocked(cur.board, q.x, q.y);
      if (!passable || isOccupied(cur, q, selfId)) continue;
      const opens = opensApproach(cur, selfId, q, playerPos, homeDist, phaseWalls);
      if (betterStep(best, bestOpens, q, opens, playerPos)) {
        best = q;
        bestOpens = opens;
      }
    }
  }
  return best;
}

function betterCandidate(a: GridPos, b: GridPos, playerPos: GridPos): GridPos {
  const da = chebyshev(a, playerPos);
  const db = chebyshev(b, playerPos);
  if (da !== db) return da < db ? a : b;
  if (a.y !== b.y) return a.y < b.y ? a : b;
  return a.x < b.x ? a : b;
}

export function threatFor(state: CombatState, enemy: Fighter): Set<string> {
  const stats = enemyStats(enemy.typeId);
  const moveRange = state.stasisNext ? Math.max(1, stats.moveRange - 1) : stats.moveRange;
  const occupied = [state.player, ...state.enemies.filter((e) => e.id !== enemy.id)]
    .filter((f) => f.hp > 0)
    .map((f) => f.pos);
  const threat = new Set<string>();
  for (const source of reach(state.board, enemy.pos, moveRange, occupied, stats.phases === true)) {
    for (let dy = -stats.attackRange; dy <= stats.attackRange; dy++) {
      for (let dx = -stats.attackRange; dx <= stats.attackRange; dx++) {
        const tile = { x: source.x + dx, y: source.y + dy };
        if (isBlocked(state.board, tile.x, tile.y)) continue;
        if (stats.attackRange > 1 && !losClear(state.board, source, tile)) continue;
        threat.add(tileKey(tile.x, tile.y));
      }
    }
  }
  return threat;
}

export function computeThreatCounts(state: CombatState): Map<string, number> {
  const counts = new Map<string, number>();
  for (const enemy of state.enemies) {
    for (const key of threatFor(state, enemy)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

export function computeAllThreat(state: CombatState): Set<string> {
  return new Set(computeThreatCounts(state).keys());
}
