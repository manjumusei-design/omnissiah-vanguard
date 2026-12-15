import { isBlocked, type TileKind } from './board';
import type { AffixId } from './affixes';
import type { CrusadeId } from './run';
import {
  MAX_STACKS,
  applyStatus,
  consumeStatus,
  decayStatus,
  hasStatus,
  removeStatus,
  statusStacks,
  tickStatuses,
  type StatusId,
  type StatusInstance,
} from './statuses';
import {
  COMMANDER_CLAW_DAMAGE,
  COMMANDER_CROSS_DISTANCE,
  COMMANDER_MAX_HP,
  ECHO_DAMAGE,
  bossPlan,
  commanderPlan,
  congregationPlan,
  distortVerb,
  drawEchoes,
  sweepTiles,
  type BossVariant,
  type EchoEffect,
} from './boss';
import { type CardDef, type CardEffect } from './cards';
import { DOCTRINES, doctrineSynergies, type DoctrineId } from './run';
import { ENEMY_TYPES, CHAOS_IDS, ORK_IDS, type EnemyTypeId, type EnemyType } from './enemies';
import type { ModifierId } from './modifiers';
import { hasRelicHook } from './relics';
import type { GridPos } from './projection';
import { tileKey } from './threat';
import {
  boostedCardEffects,
  effectiveCost,
  effectTargetNeed,
  effectTileNeeds,
  resolveCard,
  upgradeBonus,
  type FusedCardDef,
  type UpgradeMap,
} from './upgrades';

export type Facing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type { StatusId, StatusInstance } from './statuses';

export type StanceId = 'standard' | 'zealot' | 'aegis' | 'lumen';

export interface Fighter {
  id: string;
  typeId: 'techpriest' | EnemyTypeId;
  pos: GridPos;
  hp: number;
  facing: Facing;
  armor: number;
  statuses: StatusInstance[];
  elite?: boolean;
  affix?: AffixId;
  affixShield?: number;
  phasing?: boolean;
  reanimated?: boolean;
  awakened?: boolean;
  reprise?: boolean;
  commander?: boolean;
  commanderVolleys?: number;
  commanderReinforced?: boolean;
  activationCount?: number;
  rearmTurns?: number;
  mementoSpent?: boolean;
  woundsDealt?: number;
  echoes?: string[];
  cranzSung?: boolean;
  reassembling?: boolean;
  reassemblyTurns?: number;
  echoCasts?: number;
  variant?: BossVariant;
  phaseLock?: number;
  waaghDampen?: number;
  gasFilter?: number;
}

export interface Telegraph {
  tiles: string[];
  pattern: 'sweep' | 'claw' | 'barrage' | 'cross' | 'echo' | 'scream';
  owner?: 'sentinel' | 'commander' | 'cantor';
  escapable?: boolean;
}

export interface PendingEcho {
  id: string;
  casterId: string;
  effect: EchoEffect;
  tiles: string[];
  damage: number;
}

export interface Turret {
  id: string;
  pos: GridPos;
  cantorHeal?: number;
}

export interface TimedHazard {
  tile: string;
  turnsLeft: number;
}

export interface GravWell {
  center: GridPos;
  turnsLeft: number;
}

export interface PendingCharge {
  id: string;
  targetUnitId: string;
  damage: number;
  turnsLeft: number;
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
  nextUnitId: number;
  relics: string[];
  firstRiteUsed: boolean;
  crusade: CrusadeId | null;
  upgrades: UpgradeMap;
  stasisTurns: number;
  pendingTelegraph: Telegraph | null;
  kills: number;
  killsByType: Partial<Record<EnemyTypeId, number>>;
  timedHazards: TimedHazard[];
  moveBonus: number;
  gravWell: GravWell | null;
  stance: StanceId;
  kindsCastThisTurn: string[];
  overwatchArmed: boolean;
  pendingCharges: PendingCharge[];
  pendingEchoes: PendingEcho[];
  scrambledLocks: string[];
  congregationCoreWounded: boolean;
  floorModifier: ModifierId | null;
  synergies: DoctrineId[];
  wardenCardCount: number;
  fusedCards: FusedCardDef[];
  overclockArmed: boolean;
  endedBelowHalf: boolean;
  debtDiscount: number;
  turretBattery: number;
  turretFightBonus: number;
  turretDoubleFire: boolean;
  firstTurretUsed: boolean;
  canticlesCast: number;
}

export type CombatEvent =
  | { type: 'move'; unitId: string; path: GridPos[] }
  | { type: 'attack'; attackerId: string; targetId: string; from: GridPos; damage: number; rear: boolean; killed: boolean; absorbed?: number; nominal?: number; entropic?: number; rust?: number; memento?: number; strike?: 'lash' | 'turret' | 'overwatch'; mirrored?: boolean }
  | { type: 'damage'; unitId: string; amount: number; killed: boolean; sourceId?: string; absorbed?: number; nominal?: number; rust?: number; mirrored?: boolean }
  | { type: 'status'; unitId: string; status: StatusId }
  | { type: 'tile'; key: string; kind: 'sanctify' }
  | { type: 'summon'; unitId: string; pos: GridPos }
  | { type: 'spawn'; typeId: EnemyTypeId; unitId: string; pos: GridPos }
  | { type: 'push'; unitId: string; from: GridPos; to: GridPos }
  | { type: 'reassemble'; unitId: string; pos: GridPos; hp: number }
  | { type: 'repair'; unitId: string; amount: number }
  | { type: 'plate'; unitId: string; amount: number }
  | { type: 'telegraph'; tiles: string[]; pattern: Telegraph['pattern'] }
  | { type: 'boardMutate'; tiles: string[] }
  | { type: 'hazardIgnite'; tile: string }
  | { type: 'parts'; amount: number }
  | { type: 'chargeStrike'; chargeId: string; targetUnitId: string; amount: number; killed: boolean }
  | { type: 'chargeFizzle'; chargeId: string; targetUnitId: string }
  | { type: 'armorGain'; amount: number; sources: string[] }
  | { type: 'turnEnd'; turn: CombatState['turn'] };

export const MOVE_RANGE = 3;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const HAZARD_DAMAGE = 2;
export const VENT_DAMAGE = 2;
export const VENT_CADENCE = 2;
export const SANCTIFIED_BONUS = 2;
export const PLAYER_MAX_HP = 30;
export const TURRET_CAP = 3;
export const TURRET_PLACE_RANGE = 2;
export const TURRET_RANGE = 3;
export const TURRET_DAMAGE = 2;
export const GRAV_WELL_RADIUS = 2;
export const VOLLEY_BONUS = 1;
export const CRISIS_BARRAGE_DAMAGE = 4;
export const CRISIS_BARRAGE_RANGE = 3;
export const CRISIS_BARRAGE_WIDTH = 3;
export const OVERWATCH_DAMAGE = 3;
export const COLLAPSE_CADENCE = 2;

export function gravWellTiles(center: GridPos): Set<string> {
  const tiles = new Set<string>();
  for (let dy = -GRAV_WELL_RADIUS; dy <= GRAV_WELL_RADIUS; dy++) {
    for (let dx = -GRAV_WELL_RADIUS; dx <= GRAV_WELL_RADIUS; dx++) {
      tiles.add(tileKey(center.x + dx, center.y + dy));
    }
  }
  return tiles;
}

const REASSEMBLY_CYCLES = 2;
const REAR_MULTIPLIER = 1.5;
const CORRUPTED_DAMAGE = 2;
const ELITE_HP_MULTIPLIER = 1.05;
const ELITE_DAMAGE_BONUS = 1;
export const NECRODERMIS_SHIELD = 3;
export const PHASE_SHIFT_CADENCE = 2;
export const GAS_CLOUD_TURNS = 2;
export const ZEALOT_DAMAGE_CAP = 3;
const REANIMATE_CHANCE = 0.35;
const REANIMATE_MIN_HP = 3;
const SPAWN_CLEARANCE = 2;
const KILL_HEAL = 2;
export const REAPABLE_TYPES: ReadonlySet<string> = new Set(['warrior', 'immortal']);
const PARTS_PER_KILL = 1;
const PARTS_PER_ELITE = 2;
const SENTINEL_PARTS = 8;
const TELEGRAPH_REARM_TURNS = 1;

const FACING_DELTAS: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1],
];

const ORTHOGONAL_DELTAS: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [0, 1], [-1, 0], [0, -1],
];

export const STARTER_DECK: string[] = [
  'las-prayer', 'las-prayer',
  'severance',
  'binharic-lash',
  'machine-blessing', 'machine-blessing',
  'shield-breaker-rite', 'shield-breaker-rite',
  'servo-skull',
];

export function chebyshev(a: GridPos, b: GridPos): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function facingFromDelta(dx: number, dy: number): Facing {
  if (dx === 0 && dy === 0) return 0;
  const deg = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
  return (Math.round(deg / 45) % 8) as Facing;
}

export function octantDistance(a: Facing, b: Facing): number {
  const diff = Math.abs(a - b) % 8;
  return Math.min(diff, 8 - diff);
}

export function isRear(attackerPos: GridPos, target: Fighter): boolean {
  const fromTarget = facingFromDelta(attackerPos.x - target.pos.x, attackerPos.y - target.pos.y);
  return octantDistance(fromTarget, target.facing) >= 3;
}

export function losClear(board: TileKind[][], from: GridPos, to: GridPos): boolean {
  if (isBlocked(board, from.x, from.y) || isBlocked(board, to.x, to.y)) return false;
  const start = from.x < to.x || (from.x === to.x && from.y <= to.y) ? from : to;
  const end = start === from ? to : from;
  let x = start.x;
  let y = start.y;
  const dx = Math.abs(end.x - start.x);
  const dy = Math.abs(end.y - start.y);
  const sy = start.y < end.y ? 1 : -1;
  let err = dx - dy;
  while (x !== end.x || y !== end.y) {
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += 1;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
    if (x === end.x && y === end.y) break;
    if (isBlocked(board, x, y)) return false;
  }
  return true;
}

export function diagonalOpen(
  passable: (p: GridPos) => boolean,
  x: number,
  y: number,
  dx: number,
  dy: number,
): boolean {
  if (dx === 0 || dy === 0) return true;
  return passable({ x: x + dx, y }) && passable({ x, y: y + dy });
}

export function reach(
  board: TileKind[][],
  from: GridPos,
  range: number,
  occupied: GridPos[],
  phaseWalls = false,
  leapThrough?: (p: GridPos) => boolean,
): GridPos[] {
  const isOccupied = (p: GridPos) => occupied.some((o) => o.x === p.x && o.y === p.y);
  const passable = phaseWalls
    ? (p: GridPos) => board[p.y]?.[p.x] !== undefined
    : (p: GridPos) => !isBlocked(board, p.x, p.y);
  const leaps = leapThrough ?? null;
  const leaped = leaps ? new Set<string>() : null;
  const reached = new Map<string, GridPos>([[tileKey(from.x, from.y), from]]);
  let frontier: GridPos[] = [from];
  for (let step = 0; step < range && frontier.length > 0; step++) {
    const next: GridPos[] = [];
    for (const p of frontier) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (!diagonalOpen(passable, p.x, p.y, dx, dy)) continue;
          const q = { x: p.x + dx, y: p.y + dy };
          const key = tileKey(q.x, q.y);
          if (reached.has(key) || !passable(q)) continue;
          reached.set(key, q);
          if (leaps && leaps(q)) {
            leaped!.add(key);
            next.push(q);
            continue;
          }
          if (!isOccupied(q)) next.push(q);
        }
      }
    }
    frontier = next;
  }
  return leaped
    ? [...reached.values()].filter((p) => !leaped.has(tileKey(p.x, p.y)))
    : [...reached.values()];
}

export function createCombat(
  board: TileKind[][],
  playerPos: GridPos,
  enemyPlacements: { typeId: EnemyTypeId; pos: GridPos; elite?: boolean; facing?: Facing; commander?: boolean; reprise?: boolean; affix?: AffixId; variant?: BossVariant; hp?: number }[],
  deck: string[],
  relics: string[] = [],
  initialHp?: number,
  upgrades: UpgradeMap = {},
  fusedCards: FusedCardDef[] = [],
  crusade: CrusadeId | null = null,
): CombatState {
  const state: CombatState = {
    board,
    sanctified: [],
    player: {
      id: 'player',
      typeId: 'techpriest',
      pos: { ...playerPos },
      hp: 0,
      facing: 2,
      armor: 0,
      statuses: [],
      elite: false,
      reanimated: false,
    },
    enemies: enemyPlacements.map((placement, i) => ({
      id: `e${i + 1}`,
      typeId: placement.typeId,
      pos: { ...placement.pos },
      hp: placement.hp
        ?? (placement.commander === true
          ? COMMANDER_MAX_HP
          : enemyMaxHp(placement.typeId, placement.elite === true)),
      facing: placement.facing ?? 6,
      armor: 0,
      statuses: [],
      elite: placement.elite === true,
      affix: placement.affix,
      affixShield: placement.affix === 'necrodermis' ? NECRODERMIS_SHIELD : undefined,
      reanimated: false,
      commander: placement.commander === true || undefined,
      reprise: placement.reprise === true || undefined,
      variant: placement.variant,
    })),
    turrets: [],
    turn: 'player',
    turnCount: 1,
    energy: 0,
    deck: [...deck],
    hand: [],
    discard: [],
    scannedTurns: 0,
    stasisTurns: 0,
    nextUnitId: enemyPlacements.length + 1,
    relics: [...relics],
    firstRiteUsed: false,
    crusade,
    upgrades: { ...upgrades },
    pendingTelegraph: null,
    kills: 0,
    killsByType: {},
    timedHazards: [],
    moveBonus: 0,
    gravWell: null,
    stance: 'standard',
    kindsCastThisTurn: [],
    overwatchArmed: false,
    pendingCharges: [],
    pendingEchoes: [],
    scrambledLocks: [],
    congregationCoreWounded: false,
    floorModifier: null,
    synergies: doctrineSynergies(deck),
    wardenCardCount: deck.filter((id) => DOCTRINES[id] === 'warden').length,
    fusedCards: [...fusedCards],
    overclockArmed: false,
    endedBelowHalf: false,
    debtDiscount: 0,
    turretBattery: 0,
    turretFightBonus: 0,
    turretDoubleFire: false,
    firstTurretUsed: false,
    canticlesCast: hasRelicHook(relics, 'choirOverture') ? 1 : 0,
  };
  state.player.hp = initialHp === undefined ? playerMaxHp(state) : Math.min(initialHp, playerMaxHp(state));
  state.energy = energyPerTurn(state);
  return state;
}

export function energyPerTurn(state: CombatState): number {
  return ENERGY_PER_TURN
    + (hasRelicHook(state.relics, 'maxEnergy+1') ? 1 : 0)
    + (hasRelicHook(state.relics, 'potentiaCoil') ? 1 : 0);
}

export function handSize(state: CombatState): number {
  return HAND_SIZE
    + (state.synergies.includes('skirmisher') ? 1 : 0)
    + (hasRelicHook(state.relics, 'handSize+1') ? 1 : 0);
}

export function maxHpForRelics(relics: string[]): number {
  return Math.max(
    1,
    PLAYER_MAX_HP
      + (hasRelicHook(relics, 'maxHp+3') ? 3 : 0)
      - (hasRelicHook(relics, 'potentiaCoil') ? 3 : 0),
  );
}

export function playerMaxHp(state: CombatState): number {
  return maxHpForRelics(state.relics);
}

export function turretDamage(state: CombatState): number {
  return TURRET_DAMAGE
    + upgradeBonus(state.upgrades, 'servitor-turret')
    + upgradeBonus(state.upgrades, 'servitor-pack')
    + upgradeBonus(state.upgrades, 'servitor-drill')
    + state.turretBattery
    + state.turretFightBonus
    + (hasRelicHook(state.relics, 'turretEcho')
      && state.sanctified.includes(tileKey(state.player.pos.x, state.player.pos.y)) ? 1 : 0);
}

export function turretRange(state: CombatState): number {
  return TURRET_RANGE + (state.synergies.includes('datasmith') ? 1 : 0);
}

export function enemyMaxHp(typeId: EnemyTypeId, elite: boolean): number {
  return elite ? Math.ceil(ENEMY_TYPES[typeId].maxHp * ELITE_HP_MULTIPLIER) : ENEMY_TYPES[typeId].maxHp;
}

export function fighterName(f: Fighter): string {
  const base = (f.elite === true ? 'Elite ' : '') + ENEMY_TYPES[f.typeId as EnemyTypeId].name;
  if (f.affix === 'necrodermis') return `${base} - NECRODERMIS`;
  if (f.affix === 'zealot-protocol') return `${base} - ZEALOT PROTOCOL`;
  if (f.affix === 'phase-shift' && f.phasing === true) return `${base} - PHASE`;
  if (f.affix === 'gas-vents') return `${base} - GAS VENTS`;
  return base;
}

export function scanRevealed(state: CombatState): boolean {
  return state.scannedTurns > 0 || hasRelicHook(state.relics, 'affixReveal');
}

function cloneFighter(fighter: Fighter): Fighter {
  return { ...fighter, pos: { ...fighter.pos }, statuses: fighter.statuses.map((s) => ({ ...s })) };
}

function cloneState(state: CombatState): CombatState {
  return {
    ...state,
    sanctified: [...state.sanctified],
    player: cloneFighter(state.player),
    enemies: state.enemies.map(cloneFighter),
    turrets: state.turrets.map((t) => ({ id: t.id, pos: { ...t.pos }, cantorHeal: t.cantorHeal })),
    deck: [...state.deck],
    hand: [...state.hand],
    discard: [...state.discard],
    upgrades: { ...state.upgrades },
    pendingTelegraph: state.pendingTelegraph
      ? {
          tiles: [...state.pendingTelegraph.tiles],
          pattern: state.pendingTelegraph.pattern,
          owner: state.pendingTelegraph.owner,
          escapable: state.pendingTelegraph.escapable,
        }
      : null,
    kills: state.kills,
    killsByType: { ...state.killsByType },
    timedHazards: state.timedHazards.map((h) => ({ ...h })),
    moveBonus: state.moveBonus,
    gravWell: state.gravWell ? { center: { ...state.gravWell.center }, turnsLeft: state.gravWell.turnsLeft } : null,
    stance: state.stance,
    kindsCastThisTurn: [...state.kindsCastThisTurn],
    overwatchArmed: state.overwatchArmed,
    pendingCharges: state.pendingCharges.map((c) => ({ ...c })),
    pendingEchoes: state.pendingEchoes.map((c) => ({ ...c })),
    scrambledLocks: [...state.scrambledLocks],
    congregationCoreWounded: state.congregationCoreWounded,
    floorModifier: state.floorModifier,
    synergies: [...state.synergies],
    fusedCards: [...state.fusedCards],
    overclockArmed: state.overclockArmed,
    endedBelowHalf: state.endedBelowHalf,
    debtDiscount: state.debtDiscount,
    turretBattery: state.turretBattery,
    turretFightBonus: state.turretFightBonus,
    turretDoubleFire: state.turretDoubleFire,
    firstTurretUsed: state.firstTurretUsed,
    canticlesCast: state.canticlesCast,
  };
}

function findFighter(state: CombatState, id: string): Fighter | undefined {
  return state.player.id === id ? state.player : state.enemies.find((e) => e.id === id);
}

export function setFacing(state: CombatState, unitId: string, facing: Facing): CombatState {
  const fighter = findFighter(state, unitId);
  if (!fighter) return state;
  const next = cloneState(state);
  findFighter(next, unitId)!.facing = facing;
  return next;
}

export function setStance(state: CombatState, stance: Exclude<StanceId, 'standard'>): CombatState {
  return applyStanceState(state, stance);
}

function applyStanceState(state: CombatState, stance: StanceId): CombatState {
  const next = cloneState(state);
  next.stance = stance;
  if (stance === 'lumen') next.scannedTurns = next.scannedTurns + 2;
  return next;
}

export function stageCharge(
  state: CombatState,
  effect: { damage: number; range: number; turns: number },
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = targetUnitId
    ? state.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
    : undefined;
  if (!enemy) return null;
  if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
  if (!losClear(state.board, state.player.pos, enemy.pos)) return null;
  const next = cloneState(state);
  next.pendingCharges.push({
    id: nextChargeId(next),
    targetUnitId: enemy.id,
    damage: effect.damage,
    turnsLeft: effect.turns,
  });
  return { state: next, events: [] };
}

function nextChargeId(state: CombatState): string {
  const max = state.pendingCharges.reduce(
    (m, c) => Math.max(m, Number(c.id.slice('charge-'.length)) || 0),
    0,
  );
  return `charge-${max + 1}`;
}

function resolvePendingCharges(state: CombatState, events: CombatEvent[], rng: () => number): void {
  const resolved = new Set<string>();
  for (const charge of state.pendingCharges) {
    charge.turnsLeft -= 1;
    const target = state.enemies.find((e) => e.id === charge.targetUnitId);
    if (!target || target.hp <= 0) {
      events.push({ type: 'chargeFizzle', chargeId: charge.id, targetUnitId: charge.targetUnitId });
      resolved.add(charge.id);
      continue;
    }
    if (charge.turnsLeft > 0) continue;
    resolved.add(charge.id);
    const wound = applyWound(state, target, charge.damage, false, rng);
    events.push({
      type: 'chargeStrike',
      chargeId: charge.id,
      targetUnitId: target.id,
      amount: wound.dealt,
      killed: wound.killed,
    }, ...wound.events);
  }
  state.pendingCharges = state.pendingCharges.filter((c) => !resolved.has(c.id));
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

function isHazardTile(state: CombatState, pos: GridPos): boolean {
  return tileAt(state.board, pos) === 'hazard'
    || state.timedHazards.some((h) => h.tile === tileKey(pos.x, pos.y));
}

export function ventArmed(turnCount: number): boolean {
  return turnCount % VENT_CADENCE === 0;
}

export function armedVentTiles(state: CombatState): string[] {
  if (!ventArmed(state.turnCount)) return [];
  const tiles: string[] = [];
  for (let y = 0; y < state.board.length; y++) {
    for (let x = 0; x < state.board[y]!.length; x++) {
      if (state.board[y]![x] === 'vent') tiles.push(tileKey(x, y));
    }
  }
  return tiles;
}

function terrainTickDamage(state: CombatState, pos: GridPos): number {
  if (tileAt(state.board, pos) === 'vent') return ventArmed(state.turnCount) ? VENT_DAMAGE : 0;
  return isHazardTile(state, pos) ? HAZARD_DAMAGE : 0;
}

export function castRange(state: CombatState, range: number): number {
  return range
    + (hasRelicHook(state.relics, 'castRange+1') ? 1 : 0);
}

function enemyStats(typeId: Fighter['typeId']): EnemyType {
  return ENEMY_TYPES[typeId as EnemyTypeId];
}

export function coneTiles(pos: GridPos, facing: Facing): GridPos[] {
  return [facing, (facing + 7) % 8, (facing + 1) % 8].map((octant) => {
    const [dx, dy] = FACING_DELTAS[octant]!;
    return { x: pos.x + dx, y: pos.y + dy };
  });
}

export function screamConeTiles(board: TileKind[][], from: GridPos, facing: Facing): string[] {
  const tiles: string[] = [];
  for (const octant of [facing, (facing + 7) % 8, (facing + 1) % 8] as const) {
    const [dx, dy] = FACING_DELTAS[octant]!;
    for (let i = 1; i <= CANTOR_SCREAM_RANGE; i++) {
      const tile = { x: from.x + dx * i, y: from.y + dy * i };
      if (isBlocked(board, tile.x, tile.y)) break;
      tiles.push(tileKey(tile.x, tile.y));
    }
  }
  return tiles;
}

export function lineTiles(board: TileKind[][], from: GridPos, range: number): GridPos[] {
  const tiles: GridPos[] = [];
  for (const [dx, dy] of ORTHOGONAL_DELTAS) {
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

export function nearestFighterTo(from: GridPos, foes: readonly Fighter[]): Fighter | null {
  let best: Fighter | null = null;
  let bestDist = 0;
  for (const foe of foes) {
    if (foe.hp <= 0) continue;
    const dist = chebyshev(from, foe.pos);
    if (best === null || dist < bestDist) {
      best = foe;
      bestDist = dist;
    }
  }
  return best;
}

function nearestFoe(state: CombatState): Fighter | null {
  return nearestFighterTo(state.player.pos, state.enemies);
}

export function aimAtNearestVisibleFoe(state: CombatState, visible: Set<string>): void {
  const foe = nearestFighterTo(
    state.player.pos,
    state.enemies.filter((e) => e.hp > 0 && visible.has(tileKey(e.pos.x, e.pos.y))),
  );
  if (!foe) return;
  state.player.facing = facingFromDelta(foe.pos.x - state.player.pos.x, foe.pos.y - state.player.pos.y);
}

export function movePlayer(state: CombatState, path: GridPos[]): CombatState {
  const reachLimit = MOVE_RANGE + state.moveBonus;
  if (state.turn !== 'player' || path.length === 0 || path.length > reachLimit) return state;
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
  const foe = nearestFoe(next);
  if (foe) {
    next.player.facing = facingFromDelta(foe.pos.x - next.player.pos.x, foe.pos.y - next.player.pos.y);
  }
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

export function scrambleHand(state: CombatState, rng: () => number): CombatState {
  const next = cloneState(state);
  const stacks = Math.min(statusStacks(next.player, 'scrambled'), MAX_STACKS.scrambled);
  if (stacks <= 0) return next;
  const count = Math.min(stacks, next.hand.length);
  const pool = [...next.hand];
  const locked: string[] = [];
  while (locked.length < count) {
    locked.push(...pool.splice(Math.floor(rng() * pool.length), 1));
  }
  next.scrambledLocks = locked;
  removeStatus(next.player, 'scrambled');
  return next;
}

function allCopiesLocked(state: CombatState, cardId: string): boolean {
  const locked = state.scrambledLocks.filter((id) => id === cardId).length;
  if (locked === 0) return false;
  const inHand = state.hand.filter((id) => id === cardId).length;
  return inHand <= locked;
}

export function healCastDoesNothing(state: CombatState, card: CardDef): boolean {
  if (state.player.hp < playerMaxHp(state)) return false;
  const effects = boostedCardEffects(card, upgradeBonus(state.upgrades, card.id));
  if (!effects.some((effect) => effect.kind === 'heal')) return false;
  return effects.every((effect) => effectIsInertAtFullIntegrity(state, effect));
}

function effectIsInertAtFullIntegrity(state: CombatState, effect: CardEffect): boolean {
  if (effect.kind === 'heal') return true;
  if (effect.kind === 'cleanseSelf') {
    return effect.stacks <= 0 || !hasStatus(state.player, 'corrupted');
  }
  return false;
}

export function castRite(
  state: CombatState,
  cardId: string,
  targetUnitId: string | null,
  targetTile: GridPos | null,
  rng: () => number = Math.random,
  extraTile: GridPos | null = null,
  extraUnitId: string | null = null,
): { state: CombatState; events: CombatEvent[] } {
  if (state.turn !== 'player') return { state, events: [] };
  if (!state.hand.includes(cardId)) return { state, events: [] };
  if (allCopiesLocked(state, cardId)) return { state, events: [] };
  const card = resolveCard(cardId, state.fusedCards);
  if (!card) return { state, events: [] };
  const cost = riteCost(state, card);
  if (state.energy < cost) return { state, events: [] };

  const blessingHeldBeforeCast = statusStacks(state.player, 'blessing');
  const applied = applyEffect(state, card, targetUnitId, targetTile, rng, extraTile, extraUnitId);
  if (!applied) return { state, events: [] };

  const next = applied.state;
  const handIndex = next.hand.lastIndexOf(cardId);
  if (handIndex !== -1) {
    next.hand.splice(handIndex, 1);
    next.discard.push(cardId);
  }
  next.energy -= cost;
  next.kindsCastThisTurn.push(card.kind);
  if (card.canticle) next.canticlesCast += 1;
  if (card.kind === 'Rite') {
    next.firstRiteUsed = true;
    if (blessingHeldBeforeCast > 0) consumeStatus(next.player, 'blessing');
  }
  if (deploysTurret(card)) next.firstTurretUsed = true;
  if (card.hpCost) {
    next.player.hp = Math.max(0, next.player.hp - card.hpCost);
    applied.events.push({
      type: 'damage',
      unitId: 'player',
      amount: card.hpCost,
      killed: next.player.hp === 0,
    });
    if (next.synergies.includes('transcendent')) {
      for (let paid = 0; paid < card.hpCost; paid++) {
        if (hasStatus(next.player, 'corrupted')) {
          consumeStatus(next.player, 'corrupted');
          applied.events.push({ type: 'status', unitId: 'player', status: 'corrupted' });
        } else if (hasStatus(next.player, 'entropic')) {
          consumeStatus(next.player, 'entropic');
          applied.events.push({ type: 'status', unitId: 'player', status: 'entropic' });
        }
      }
    }
    if (next.player.hp === 0) next.turn = 'lost';
  }
  return { state: next, events: applied.events };
}

function deploysTurret(card: CardDef): boolean {
  return card.effect.kind === 'summonTurret' || card.effect.kind === 'summonCantor';
}

export function riteCost(state: CombatState, card: CardDef): number {
  const price = effectiveCost(card, state);
  const relicDiscount = card.kind === 'Rite'
    && !state.firstRiteUsed
    && hasRelicHook(state.relics, 'firstRiteDiscount1')
    ? 1
    : 0;
  const turretDiscount = deploysTurret(card)
    && !state.firstTurretUsed
    && hasRelicHook(state.relics, 'firstTurretFree')
    ? price
    : 0;
  const comboDiscount = state.crusade !== 'silent-rites' && state.kindsCastThisTurn.includes(card.kind) ? 1 : 0;
  return Math.max(0, price - relicDiscount - comboDiscount - state.debtDiscount - turretDiscount);
}

function boostRiteDamage(effect: CardEffect, bonus: number): CardEffect {
  switch (effect.kind) {
    case 'damage':
    case 'turretVerdict':
    case 'canticleStrike':
    case 'shieldBreak':
      return { ...effect, amount: effect.amount + bonus };
    case 'sanctifiedStrike':
      return { ...effect, bonus: (effect.bonus ?? 0) + bonus };
    case 'timedHazard':
    case 'implode':
    case 'charge':
    case 'entropicDetonate':
      return { ...effect, damage: effect.damage + bonus };
    default:
      return effect;
  }
}

function blessingBonus(state: CombatState, card: CardDef): number {
  if (card.kind !== 'Rite') return 0;
  const pool = state.player.statuses.find((status) => status.id === 'blessing');
  if (!pool) return 0;
  return pool.stackBonus?.[0] ?? 1;
}

function boostedEffectsFor(state: CombatState, card: CardDef): CardEffect[] {
  const bonus = upgradeBonus(state.upgrades, card.id);
  const blessing = blessingBonus(state, card);
  return boostedCardEffects(card, bonus).map((effect) => {
    let boosted = card.kind === 'Rite' && state.synergies.includes('lash-dancer')
      ? boostRiteDamage(effect, 1)
      : effect;
    if (blessing > 0) boosted = boostRiteDamage(boosted, blessing);
    return boosted;
  });
}

export function sanctifiedStrikeDamage(state: CombatState, card: CardDef): number {
  const effect = boostedEffectsFor(state, card)
    .find((candidate): candidate is Extract<CardEffect, { kind: 'sanctifiedStrike' }> =>
      candidate.kind === 'sanctifiedStrike');
  return effect ? sanctifiedStrikePower(state, effect) : 0;
}

function sanctifiedStrikePower(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'sanctifiedStrike' }>,
): number {
  return effect.per * state.sanctified.length + (effect.bonus ?? 0);
}

function applyEffect(
  state: CombatState,
  card: CardDef,
  targetUnitId: string | null,
  targetTile: GridPos | null,
  rng: () => number,
  extraTile: GridPos | null,
  extraUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const effects = boostedEffectsFor(state, card);
  const unitQueue: string[] = [targetUnitId, extraUnitId].filter(
    (id): id is string => id !== null,
  );
  const tileQueue: GridPos[] = [targetTile, extraTile].filter(
    (tile): tile is GridPos => tile !== null,
  );
  let cur = state;
  const events: CombatEvent[] = [];
  for (const effect of effects) {
    const need = effectTargetNeed(effect);
    if (need === 'unit') {
      const unitId = unitQueue.shift() ?? null;
      if (unitId === null) return null;
      const result = applySingleEffect(cur, effect, unitId, null, rng);
      if (!result) return null;
      cur = result.state;
      events.push(...result.events);
    } else if (need === 'tile') {
      const tiles = effectTileNeeds(effect);
      if (tileQueue.length < tiles) return null;
      for (let i = 0; i < tiles; i++) {
        const result = applySingleEffect(cur, effect, null, tileQueue.shift()!, rng);
        if (!result) return null;
        cur = result.state;
        events.push(...result.events);
      }
    } else {
      const result = applySingleEffect(cur, effect, null, null, rng);
      if (!result) return null;
      cur = result.state;
      events.push(...result.events);
    }
  }
  return { state: cur, events };
}

function applySingleEffect(
  state: CombatState,
  effect: CardEffect,
  targetUnitId: string | null,
  targetTile: GridPos | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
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
    case 'summonTurret': return applySummonTurret(state, effect, targetTile);
    case 'summonCantor': return applySummonTurret(state, { kind: 'summonTurret', damage: 0 }, targetTile, effect.heal);
    case 'turretConqueror': return applyTurretConqueror(state, effect);
    case 'turretProtector': return applyTurretProtector(state);
    case 'turretVerdict': return applyTurretVerdict(state, effect, targetUnitId, rng);
    case 'pull': return applyPull(state, effect, targetUnitId);
    case 'stasis': {
      const next = cloneState(state);
      next.stasisTurns = effect.turns;
      return { state: next, events: [] };
    }
    case 'moveStep': return applyMoveStep(state, effect.distance, targetTile);
    case 'timedHazard': return applyTimedHazard(state, effect, targetUnitId, rng);
    case 'weaken': return applyWeaken(state, effect, targetUnitId);
    case 'implode': return applyImplode(state, effect, rng);
    case 'moveBonus': {
      const next = cloneState(state);
      next.moveBonus += effect.amount;
      return { state: next, events: [] };
    }
    case 'veil': {
      const next = cloneState(state);
      for (let i = 0; i < effect.hits; i++) applyStatus(next.player, 'veiled', 1);
      return { state: next, events: [] };
    }
    case 'gravWell': return applyGravWell(state, effect, targetTile);
    case 'stance': {
      const next = setStance(state, effect.stance);
      return { state: next, events: [] };
    }
    case 'overwatch': {
      const next = cloneState(state);
      next.overwatchArmed = true;
      return { state: next, events: [] };
    }
    case 'charge': return stageCharge(state, effect, targetUnitId);
    case 'armorHeal': {
      const next = cloneState(state);
      next.player.armor += effect.armor;
      next.player.hp = Math.min(playerMaxHp(next), next.player.hp + effect.heal);
      return { state: next, events: [] };
    }
    case 'entropicApply': return applyEntropicApply(state, effect, targetUnitId);
    case 'entropicWave': return applyEntropicWave(state, effect);
    case 'entropicDetonate': return applyEntropicDetonate(state, effect, targetUnitId, rng);
    case 'firewall': return applyFirewall(state, effect, rng);
    case 'brand': return applyBrand(state, effect, targetUnitId);
    case 'sanctifiedStrike': return applySanctifiedStrike(state, effect, targetUnitId, rng);
    case 'ventArmor': return applyVentArmor(state, effect);
    case 'overclock': return applyOverclock(state);
    case 'suppressRepair': return applySuppressRepair(state, effect, targetUnitId);
    case 'bless': return applyBless(state, effect);
    case 'shieldBreak': return applyShieldBreak(state, effect, targetUnitId, rng);
    case 'phaseLock': return applyPhaseLock(state, effect, targetUnitId);
    case 'gasFilter': return applyGasFilter(state, effect);
    case 'waaghDampen': return applyWaaghDampen(state, effect, targetUnitId);
    case 'momentumDenial': return applyMomentumDenial(state, effect, targetUnitId);
    case 'corruptionConversion': return applyCorruptionConversion(state, effect, rng);
    case 'choirCounterSong': return applyChoirCounterSong(state, effect, rng);
    case 'gainParts': return applyGainParts(state, effect);
    case 'debtLedger': return applyDebtLedger(state);
    case 'cleanseSelf': return applyCleanseSelf(state, effect);
    case 'turretBattery': return applyTurretBattery(state, effect);
    case 'canticleStrike': return applyCanticleStrike(state, effect, targetUnitId, rng);
    case 'canticleWard': return applyCanticleWard(state, effect);
    case 'canticleSanctify': return applyCanticleSanctify(state, effect, targetTile);
    case 'raiseChoir': return applyRaiseChoir(state, effect);
  }
}

function applyBless(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'bless' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  const pool = next.player.statuses.find((status) => status.id === 'blessing');
  const incoming = Array.from({ length: effect.stacks }, () => effect.bonus ?? 1);
  if (pool && pool.duration < 0 && !effect.untilConsumed) {
    const existing = pool.stackBonus ?? Array.from({ length: pool.stacks }, () => 1);
    pool.stacks = Math.min(MAX_STACKS.blessing, pool.stacks + effect.stacks);
    pool.stackBonus = [...existing, ...incoming].slice(0, pool.stacks);
  } else {
    const existing = pool?.stackBonus ?? Array.from({ length: pool?.stacks ?? 0 }, () => 1);
    applyStatus(next.player, 'blessing', effect.stacks, effect.untilConsumed ? -1 : undefined);
    const blessed = next.player.statuses.find((status) => status.id === 'blessing')!;
    blessed.stackBonus = [...existing, ...incoming].slice(0, blessed.stacks);
  }
  return { state: next, events: [{ type: 'status', unitId: 'player', status: 'blessing' }] };
}

function purgationWeaken(target: Fighter): CombatEvent {
  applyStatus(target, 'weakened', 1);
  return { type: 'status', unitId: target.id, status: 'weakened' };
}

function applyShieldBreak(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'shieldBreak' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  if (target.affix === 'necrodermis' && (target.affixShield ?? 0) > 0) {
    target.affixShield = (target.affixShield ?? 0) - 1;
  }
  const result = resolveAttack(next, next.player, target, effect.amount, rng, { pierceShield: true });
  const survivor = result.state.enemies.find((e) => e.id === enemy.id);
  if (result.state.synergies.includes('purgation') && survivor && survivor.hp > 0) {
    result.events.push(purgationWeaken(survivor));
  }
  return result;
}

function applyPhaseLock(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'phaseLock' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  target.phaseLock = effect.turns;
  target.phasing = false;
  next.player.facing = facingFromDelta(target.pos.x - next.player.pos.x, target.pos.y - next.player.pos.y);
  return { state: next, events: [] };
}

function applyGasFilter(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'gasFilter' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  next.player.gasFilter = effect.turns;
  return { state: next, events: [] };
}

function applyWaaghDampen(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'waaghDampen' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy || !ORK_TYPES.has(enemy.typeId)) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  target.waaghDampen = effect.turns;
  next.player.facing = facingFromDelta(target.pos.x - next.player.pos.x, target.pos.y - next.player.pos.y);
  return { state: next, events: [] };
}

function applyMomentumDenial(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'momentumDenial' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy || enemy.typeId !== 'ork-nob') return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  target.woundsDealt = 0;
  next.player.facing = facingFromDelta(target.pos.x - next.player.pos.x, target.pos.y - next.player.pos.y);
  const events: CombatEvent[] = [];
  if (next.synergies.includes('purgation')) events.push(purgationWeaken(target));
  return { state: next, events };
}

function nearestLivingEnemy(state: CombatState): Fighter | null {
  let best: Fighter | null = null;
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    if (!best || chebyshev(enemy.pos, state.player.pos) < chebyshev(best.pos, state.player.pos)) {
      best = enemy;
    }
  }
  return best;
}

function applyCorruptionConversion(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'corruptionConversion' }>,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const stacks = statusStacks(state.player, 'corrupted');
  const nearest = nearestLivingEnemy(state);
  if (stacks === 0 || !nearest) return null;
  const next = cloneState(state);
  removeStatus(next.player, 'corrupted');
  const events: CombatEvent[] = [{ type: 'status', unitId: 'player', status: 'corrupted' }];
  const target = next.enemies.find((e) => e.id === nearest.id)!;
  const damage = effect.perStack * stacks;
  const wound = applyWound(next, target, damage, false, rng);
  events.push(
    { type: 'damage', unitId: target.id, amount: wound.dealt, killed: wound.killed },
    ...wound.events,
  );
  if (next.synergies.includes('purgation') && target.hp > 0) events.push(purgationWeaken(target));
  if (next.enemies.length === 0 || congregationVictory(next)) next.turn = 'won';
  return { state: next, events };
}

function applyChoirCounterSong(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'choirCounterSong' }>,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const stacks = statusStacks(state.player, 'scrambled');
  const hasLock = state.scrambledLocks.length > 0;
  if (stacks === 0 && !hasLock) return null;
  const next = cloneState(state);
  if (hasLock) next.scrambledLocks = next.scrambledLocks.slice(1);
  if (stacks > 0) consumeStatus(next.player, 'scrambled');
  const events: CombatEvent[] = [{ type: 'status', unitId: 'player', status: 'scrambled' }];
  if (stacks === 0) return { state: next, events };
  const damage = effect.perStack * stacks;
  for (const snapshot of state.enemies) {
    if (snapshot.hp <= 0) continue;
    const enemy = next.enemies.find((e) => e.id === snapshot.id)!;
    const wound = applyWound(next, enemy, damage, false, rng);
    events.push(
      { type: 'damage', unitId: enemy.id, amount: wound.dealt, killed: wound.killed },
      ...wound.events,
    );
    if (next.synergies.includes('purgation') && enemy.hp > 0) events.push(purgationWeaken(enemy));
  }
  if (next.enemies.length === 0 || congregationVictory(next)) next.turn = 'won';
  return { state: next, events };
}

function applyGainParts(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'gainParts' }>,
): { state: CombatState; events: CombatEvent[] } {
  return { state: cloneState(state), events: [{ type: 'parts', amount: effect.amount }] };
}

function applyDebtLedger(state: CombatState): { state: CombatState; events: CombatEvent[] } | null {
  if (state.crusade !== 'litany-of-debt') return null;
  const next = cloneState(state);
  next.debtDiscount = 1;
  return { state: next, events: [] };
}

function applyCleanseSelf(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'cleanseSelf' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  const events: CombatEvent[] = [];
  for (let i = 0; i < effect.stacks && hasStatus(next.player, 'corrupted'); i++) {
    consumeStatus(next.player, 'corrupted');
    events.push({ type: 'status', unitId: 'player', status: 'corrupted' });
  }
  return { state: next, events };
}

function applyTurretBattery(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'turretBattery' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  next.turretBattery += effect.bonus;
  return { state: next, events: [] };
}

function applyCanticleStrike(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'canticleStrike' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  return applyDamageEffect(
    state,
    {
      kind: 'damage',
      amount: effect.amount + state.canticlesCast,
      range: effect.range,
      los: effect.los,
      shape: 'single',
    },
    targetUnitId,
    rng,
  );
}

function applyCanticleWard(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'canticleWard' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  next.player.armor += effect.amount + state.canticlesCast;
  return { state: next, events: [] };
}

function applyCanticleSanctify(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'canticleSanctify' }>,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  return applySanctify(
    state,
    { kind: 'sanctify', shape: 'tile', range: effect.range + Math.floor(state.canticlesCast / 2) },
    targetTile,
  );
}

function applyRaiseChoir(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'raiseChoir' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  next.canticlesCast += effect.amount;
  return { state: next, events: [] };
}

function litanistBonus(state: CombatState): number {
  return state.synergies.includes('litanist') ? 1 : 0;
}

function reachableEnemy(
  state: CombatState,
  effect: { range: number; los: boolean },
  targetUnitId: string | null,
): Fighter | null {
  const enemy = targetUnitId
    ? state.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
    : undefined;
  if (!enemy) return null;
  if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
  if (effect.los && !losClear(state.board, state.player.pos, enemy.pos)) return null;
  return enemy;
}

function applyEntropicApply(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'entropicApply' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  applyStatus(target, 'entropic', effect.stacks + litanistBonus(next));
  return { state: next, events: [{ type: 'status', unitId: target.id, status: 'entropic' }] };
}

function applyEntropicWave(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'entropicWave' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  const events: CombatEvent[] = [];
  for (const enemy of next.enemies) {
    if (enemy.hp <= 0) continue;
    applyStatus(enemy, 'entropic', effect.stacks + litanistBonus(next));
    events.push({ type: 'status', unitId: enemy.id, status: 'entropic' });
  }
  return { state: next, events };
}

function applyEntropicDetonate(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'entropicDetonate' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy) return null;
  const stacks = statusStacks(enemy, 'entropic');
  if (stacks === 0) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  removeStatus(target, 'entropic');
  const damage = stacks + effect.damage;
  const wound = applyWound(next, target, damage, false, rng);
  resolveFightOutcome(next);
  return {
    state: next,
    events: [
      { type: 'damage', unitId: target.id, amount: damage, killed: wound.killed },
      ...wound.events,
    ],
  };
}

function applyFirewall(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'firewall' }>,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const stacks = statusStacks(state.player, 'marked');
  if (stacks === 0) return null;
  const next = cloneState(state);
  removeStatus(next.player, 'marked');
  const damage = effect.perStack * stacks;
  const events: CombatEvent[] = [{ type: 'status', unitId: 'player', status: 'marked' }];
  for (const snapshot of state.enemies) {
    if (snapshot.hp <= 0) continue;
    const enemy = next.enemies.find((e) => e.id === snapshot.id);
    if (!enemy) continue;
    const wound = applyWound(next, enemy, damage, false, rng);
    events.push(
      { type: 'damage', unitId: enemy.id, amount: damage, killed: wound.killed },
      ...wound.events,
    );
  }
  resolveFightOutcome(next);
  return { state: next, events };
}

function applyBrand(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'brand' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  applyStatus(target, 'branded');
  return { state: next, events: [{ type: 'status', unitId: target.id, status: 'branded' }] };
}

function applySanctifiedStrike(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'sanctifiedStrike' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const damage = sanctifiedStrikePower(state, effect);
  if (damage <= 0) return null;
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy) return null;
  return resolveAttack(state, state.player, enemy, damage, rng);
}

function applyVentArmor(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'ventArmor' }>,
): { state: CombatState; events: CombatEvent[] } | null {
  if (tileAt(state.board, state.player.pos) !== 'vent') return null;
  const next = cloneState(state);
  next.player.armor += effect.amount;
  return { state: next, events: [] };
}

function applyOverclock(state: CombatState): { state: CombatState; events: CombatEvent[] } | null {
  if (tileAt(state.board, state.player.pos) !== 'vent') return null;
  const next = cloneState(state);
  next.overclockArmed = true;
  return { state: next, events: [] };
}

const SUPPRESSIBLE_TYPES: ReadonlySet<string> = new Set(['sentinel', 'congregation-core']);

function applySuppressRepair(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'suppressRepair' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = reachableEnemy(state, effect, targetUnitId);
  if (!enemy || !SUPPRESSIBLE_TYPES.has(enemy.typeId)) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  applyStatus(target, 'suppressed');
  return { state: next, events: [{ type: 'status', unitId: target.id, status: 'suppressed' }] };
}

function applyDamageEffect(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'damage' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  let cur = state;
  let effective = effect;
  if (cur.overclockArmed) {
    const next = cloneState(cur);
    next.overclockArmed = false;
    cur = next;
    effective = { ...effect, amount: effect.amount * 2 };
  }
  if (effective.shape === 'single') {
    const enemy = targetUnitId
      ? cur.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
      : undefined;
    if (!enemy) return null;
    if (chebyshev(cur.player.pos, enemy.pos) > castRange(cur, effective.range)) return null;
    if (effective.los && !losClear(cur.board, cur.player.pos, enemy.pos)) return null;
    return strike(cur, enemy, effective, rng);
  }
  const events: CombatEvent[] = [];
  if (cur === state) cur = cloneState(state);
  for (const snapshot of state.enemies) {
    if (!inDamageShape(state, effective, snapshot.pos)) continue;
    const enemy = cur.enemies.find((e) => e.id === snapshot.id);
    if (!enemy || enemy.hp <= 0) continue;
    const result = strike(cur, enemy, effective, rng);
    cur = result.state;
    events.push(...result.events);
  }
  if (events.length === 0) return null;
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
  const entropic = effect.entropicBonus !== undefined && hasStatus(enemy, 'entropic')
    ? effect.entropicBonus
    : 0;
  const result = resolveAttack(cur, cur.player, enemy, effect.amount + entropic, rng, {
    ignoreArmor: effect.ignoreArmor,
  });
  const attack = result.events.find(
    (event): event is Extract<CombatEvent, { type: 'attack' }> => event.type === 'attack',
  );
  if (entropic > 0 && attack) attack.entropic = entropic;
  const survivor = result.state.enemies.find((e) => e.id === enemy.id);
  if (effect.corrupt && survivor) {
    applyStatus(survivor, 'corrupted', 1 + litanistBonus(result.state));
    result.events.push({ type: 'status', unitId: survivor.id, status: 'corrupted' });
  }
  if (effect.scramble && survivor && attack && attack.mirrored !== true) {
    applyStatus(survivor, 'scrambled', 1 + litanistBonus(result.state));
    result.events.push({ type: 'status', unitId: survivor.id, status: 'scrambled' });
  }
  return result;
}

function forecastHitsTarget(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'damage' }>,
  target: Fighter,
): boolean {
  if (effect.shape === 'single') {
    if (chebyshev(state.player.pos, target.pos) > castRange(state, effect.range)) return false;
    return !effect.los || losClear(state.board, state.player.pos, target.pos);
  }
  return inDamageShape(state, effect, target.pos);
}

export function damageBoostSources(state: CombatState, card: CardDef): string[] {
  const sources: string[] = [];
  if (card.kind === 'Rite' && state.synergies.includes('lash-dancer')) {
    sources.push('LASH-DANCER +1');
  }
  const blessing = blessingBonus(state, card);
  if (blessing > 0) sources.push(`BLESSING +${blessing}`);
  const upgrade = upgradeBonus(state.upgrades, card.id);
  if (upgrade > 0) sources.push(`UPGRADE +${upgrade}`);
  if (state.sanctified.includes(tileKey(state.player.pos.x, state.player.pos.y))) {
    sources.push(`SANCTIFIED GROUND +${SANCTIFIED_BONUS}`);
    if (state.synergies.includes('sanctifier')) sources.push('SANCTIFIER +1');
    if (hasRelicHook(state.relics, 'formulaBonus+1')) sources.push('SANCTIFIED BARRELS +1');
  }
  if (state.stance === 'zealot') sources.push('ZEALOT +1');
  return sources;
}

export function forecastCastDamage(
  state: CombatState,
  card: CardDef,
  targetUnitId: string,
): { base: number; total: number; rear: boolean } | null {
  if (state.turn !== 'player') return null;
  const target = state.enemies.find((e) => e.id === targetUnitId && e.hp > 0);
  if (!target) return null;
  const blessing = blessingBonus(state, card);
  const rear = target.typeId !== 'sentinel' && isRear(state.player.pos, target);
  const sanctified = state.sanctified.includes(tileKey(state.player.pos.x, state.player.pos.y))
    ? SANCTIFIED_BONUS
      + (state.synergies.includes('sanctifier') ? 1 : 0)
      + (hasRelicHook(state.relics, 'formulaBonus+1') ? 1 : 0)
    : 0;
  let base = 0;
  let total = 0;
  let found = false;
  let shield = target.affix === 'necrodermis' ? target.affixShield ?? 0 : 0;
  for (const raw of boostedCardEffects(card, upgradeBonus(state.upgrades, card.id))) {
    let effect = card.kind === 'Rite' && state.synergies.includes('lash-dancer')
      ? boostRiteDamage(raw, 1)
      : raw;
    if (blessing > 0) effect = boostRiteDamage(effect, blessing);
    if (effect.kind !== 'damage') continue;
    if (!forecastHitsTarget(state, effect, target)) continue;
    const entropic = effect.entropicBonus !== undefined && hasStatus(target, 'entropic')
      ? effect.entropicBonus
      : 0;
    const amount = effect.amount * (state.overclockArmed ? 2 : 1) + entropic;
    let damage = Math.floor(amount * (rear ? REAR_MULTIPLIER : 1)) + sanctified;
    if (state.stance === 'zealot') damage += 1;
    if (state.stance === 'aegis') damage = Math.max(0, damage - 1);
    let nominal = amount;
    if (shield > 0) {
      damage = Math.ceil(damage / 2);
      nominal = Math.ceil(nominal / 2);
      shield -= 1;
    }
    base += nominal;
    total += damage;
    found = true;
  }
  if (!found) return null;
  return { base, total, rear };
}

function applySanctify(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'sanctify' }>,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  let centers: GridPos[];
  let directedTile: GridPos | null = null;
  if (effect.shape === 'tile') {
    if (!targetTile) return null;
    if (chebyshev(state.player.pos, targetTile) > castRange(state, effect.range)) return null;
    if (isBlocked(state.board, targetTile.x, targetTile.y)) return null;
    centers = [targetTile];
    directedTile = targetTile;
  } else {
    centers = tilesWithin(state.player.pos, effect.range);
  }
  const next = cloneState(state);
  if (directedTile
    && (directedTile.x !== state.player.pos.x || directedTile.y !== state.player.pos.y)) {
    next.player.facing = facingFromDelta(
      directedTile.x - state.player.pos.x,
      directedTile.y - state.player.pos.y,
    );
  }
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
  effect: Extract<CardEffect, { kind: 'summonTurret' }>,
  targetTile: GridPos | null,
  cantorHeal?: number,
): { state: CombatState; events: CombatEvent[] } | null {
  if (!targetTile) return null;
  if (state.turrets.length + 1 > TURRET_CAP) return null;
  if (chebyshev(state.player.pos, targetTile) > castRange(state, effect.placeRange ?? TURRET_PLACE_RANGE)) return null;
  if (!isTileFree(state, targetTile)) return null;
  const next = cloneState(state);
  if (targetTile.x !== next.player.pos.x || targetTile.y !== next.player.pos.y) {
    next.player.facing = facingFromDelta(targetTile.x - next.player.pos.x, targetTile.y - next.player.pos.y);
  }
  const turret: Turret = cantorHeal === undefined
    ? { id: `turret-${next.turrets.length + 1}`, pos: { ...targetTile } }
    : { id: `turret-${next.turrets.length + 1}`, pos: { ...targetTile }, cantorHeal };
  next.turrets.push(turret);
  return { state: next, events: [{ type: 'summon', unitId: turret.id, pos: { ...turret.pos } }] };
}

function applyTurretConqueror(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'turretConqueror' }>,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  next.turretFightBonus += effect.bonus;
  return { state: next, events: [] };
}

function applyTurretProtector(state: CombatState): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  next.turretDoubleFire = true;
  return { state: next, events: [] };
}

function applyTurretVerdict(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'turretVerdict' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  return applyDamageEffect(
    state,
    {
      kind: 'damage',
      amount: effect.amount + state.turrets.length,
      range: effect.range,
      los: effect.los,
      shape: 'single',
    },
    targetUnitId,
    rng,
  );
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
  if (enemy.typeId === 'sentinel') return null;
  if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
  if (!losClear(state.board, state.player.pos, enemy.pos)) return null;

  const next = cloneState(state);
  const pulled = next.enemies.find((e) => e.id === enemy.id)!;
  return { state: next, events: pullToward(next, pulled, next.player.pos, pushDistance(state, effect.distance)) };
}

function pushDistance(state: CombatState, base: number): number {
  return base + (state.floorModifier === 'gravOff' ? 1 : 0);
}

function pullToward(state: CombatState, enemy: Fighter, toward: GridPos, distance: number): CombatEvent[] {
  const path: GridPos[] = [];
  for (let step = 0; step < distance; step++) {
    const delta = dominantStep(toward.x - enemy.pos.x, toward.y - enemy.pos.y);
    const dest = { x: enemy.pos.x + delta.x, y: enemy.pos.y + delta.y };
    if (!isTileFree(state, dest)) break;
    enemy.facing = facingFromDelta(delta.x, delta.y);
    enemy.pos = dest;
    path.push({ ...dest });
  }
  if (path.length === 0) return [];
  return [{ type: 'move', unitId: enemy.id, path }];
}

export function canMoveStep(state: CombatState, distance: number, target: GridPos): boolean {
  const dist = chebyshev(state.player.pos, target);
  if (dist < 1 || dist > distance) return false;
  if (!isTileFree(state, target)) return false;
  if (dist === 1) return true;
  const occupied = [
    ...state.enemies.filter((e) => e.hp > 0).map((e) => e.pos),
    ...state.turrets.map((t) => t.pos),
  ];
  return reach(state.board, state.player.pos, distance, occupied)
    .some((p) => p.x === target.x && p.y === target.y);
}

function applyMoveStep(
  state: CombatState,
  distance: number,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  if (!targetTile) return null;
  if (!canMoveStep(state, distance, targetTile)) return null;
  const next = cloneState(state);
  next.player.pos = { ...targetTile };
  next.player.facing = facingFromDelta(targetTile.x - state.player.pos.x, targetTile.y - state.player.pos.y);
  return { state: next, events: [{ type: 'move', unitId: 'player', path: [{ ...targetTile }] }] };
}

function applyTimedHazard(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'timedHazard' }>,
  targetUnitId: string | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = targetUnitId
    ? state.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
    : undefined;
  if (!enemy) return null;
  if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
  if (!losClear(state.board, state.player.pos, enemy.pos)) return null;
  const burnTile = { ...enemy.pos };
  const key = tileKey(burnTile.x, burnTile.y);
  if (isBlocked(state.board, burnTile.x, burnTile.y)) return null;
  if (tileAt(state.board, burnTile) === 'hazard') return null;
  if (state.timedHazards.some((h) => h.tile === key)) return null;

  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  const result = strike(
    next,
    target,
    { kind: 'damage', amount: effect.damage, range: effect.range, los: true, shape: 'single' },
    rng,
  );
  result.state.timedHazards.push({ tile: key, turnsLeft: effect.turns });
  result.events.push({ type: 'hazardIgnite', tile: key });
  return result;
}

function applyWeaken(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'weaken' }>,
  targetUnitId: string | null,
): { state: CombatState; events: CombatEvent[] } | null {
  const enemy = targetUnitId
    ? state.enemies.find((e) => e.id === targetUnitId && e.hp > 0)
    : undefined;
  if (!enemy) return null;
  if (chebyshev(state.player.pos, enemy.pos) > castRange(state, effect.range)) return null;
  if (!losClear(state.board, state.player.pos, enemy.pos)) return null;
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === enemy.id)!;
  for (let i = 0; i < effect.amount + litanistBonus(next); i++) {
    applyStatus(target, 'weakened', 1);
  }
  next.player.facing = facingFromDelta(enemy.pos.x - next.player.pos.x, enemy.pos.y - next.player.pos.y);
  return { state: next, events: [{ type: 'status', unitId: target.id, status: 'weakened' }] };
}

function applyImplode(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'implode' }>,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  let cur = cloneState(state);
  const events: CombatEvent[] = [];
  for (const snapshot of state.enemies) {
    if (snapshot.hp <= 0) continue;
    const enemy = cur.enemies.find((e) => e.id === snapshot.id);
    if (!enemy) continue;
    if (enemy.typeId !== 'sentinel') {
      events.push(...pullToward(cur, enemy, cur.player.pos, pushDistance(state, 1)));
    }
    const result = resolveAttack(cur, cur.player, enemy, effect.damage, rng);
    cur = result.state;
    events.push(...result.events);
  }
  return { state: cur, events };
}

function applyGravWell(
  state: CombatState,
  effect: Extract<CardEffect, { kind: 'gravWell' }>,
  targetTile: GridPos | null,
): { state: CombatState; events: CombatEvent[] } | null {
  if (!targetTile) return null;
  if (isBlocked(state.board, targetTile.x, targetTile.y)) return null;
  if (chebyshev(state.player.pos, targetTile) > castRange(state, effect.range)) return null;
  const next = cloneState(state);
  next.gravWell = { center: { ...targetTile }, turnsLeft: effect.turns };
  if (targetTile.x !== next.player.pos.x || targetTile.y !== next.player.pos.y) {
    next.player.facing = facingFromDelta(
      targetTile.x - next.player.pos.x,
      targetTile.y - next.player.pos.y,
    );
  }
  return { state: next, events: [] };
}

function weakenCount(fighter: Fighter): number {
  return statusStacks(fighter, 'weakened');
}

function volleyBonus(state: CombatState, attacker: Fighter): number {
  if (attacker.typeId !== 'fire-warrior') return 0;
  const packed = state.enemies.some(
    (e) => e.hp > 0 && e.id !== attacker.id && e.typeId === 'fire-warrior'
      && chebyshev(e.pos, attacker.pos) === 1,
  );
  return packed ? VOLLEY_BONUS : 0;
}

export const BRAND_DAMAGE_BONUS = 1;

function takeBrand(state: CombatState, enemy: Fighter): number {
  if (!hasStatus(enemy, 'branded')) return 0;
  removeStatus(enemy, 'branded');
  return BRAND_DAMAGE_BONUS;
}

const MARKERLIGHT_TYPES: ReadonlySet<Fighter['typeId']> = new Set([
  'fire-warrior',
  'gun-drone',
  'xv8-crisis-suit',
  'tau-pathfinder',
]);

export const MARKERLIGHT_BONUS = 1;
const SPYDER_SUMMON_EVERY = 2;
const DEATHMARK_CRITICAL = 2;
const WAAGH_HORDE = 2;
export const WAAGH_BONUS = 1;
export const NOB_MOMENTUM_CAP = 3;
const ORK_TYPES: ReadonlySet<string> = new Set(ORK_IDS);
const CANTOR: EnemyTypeId = 'possessed-cantor';
const CANTOR_SCREAM_RANGE = 3;
const CANTOR_SUMMON_EVERY = 3;
const SPAWN_REGENERATION = 1;
const CORRUPT_ON_HIT: ReadonlySet<string> = new Set(['corrupted-servitor', CANTOR]);
const SCRAMBLE_ON_HIT: ReadonlySet<string> = new Set(['heretek-husk']);
const CHAOS_STATUS_TYPES: ReadonlySet<string> = new Set(CHAOS_IDS);

function markerlightBonus(state: CombatState, attacker: Fighter): number {
  if (!MARKERLIGHT_TYPES.has(attacker.typeId)) return 0;
  const networked = state.enemies.some((e) => e.hp > 0 && e.typeId === 'tau-pathfinder');
  return networked ? MARKERLIGHT_BONUS : 0;
}

function zealotBonus(state: CombatState, enemy: Fighter): number {
  if (enemy.affix !== 'zealot-protocol') return 0;
  const pack = state.enemies.filter((e) => e.hp > 0 && e.id !== enemy.id).length;
  return Math.min(ZEALOT_DAMAGE_CAP, pack);
}

function waaghBonus(state: CombatState, enemy: Fighter): number {
  if (enemy.typeId !== 'ork-boy') return 0;
  if (hasRelicHook(state.relics, 'waaghImmune')) return 0;
  if ((enemy.waaghDampen ?? 0) > 0) return 0;
  const horde = state.enemies.filter((e) => e.hp > 0 && ORK_TYPES.has(e.typeId)).length;
  return horde >= WAAGH_HORDE ? WAAGH_BONUS : 0;
}

function momentumBonus(enemy: Fighter): number {
  if (enemy.typeId !== 'ork-nob') return 0;
  return Math.min(enemy.woundsDealt ?? 0, NOB_MOMENTUM_CAP);
}

function orkBloodSpilled(state: CombatState): boolean {
  return ORK_IDS.some((id) => (state.killsByType[id] ?? 0) > 0);
}

function chaosOnHitStatus(state: CombatState, enemy: Fighter, landed: boolean): CombatEvent[] {
  if (state.player.hp <= 0) return [];
  if (CORRUPT_ON_HIT.has(enemy.typeId)) {
    if (hasRelicHook(state.relics, 'corruptedImmune')) return [];
    applyStatus(state.player, 'corrupted', 1);
    return [{ type: 'status', unitId: 'player', status: 'corrupted' }];
  }
  if (SCRAMBLE_ON_HIT.has(enemy.typeId)) {
    if (!landed) return [];
    applyStatus(state.player, 'scrambled', 1);
    return [{ type: 'status', unitId: 'player', status: 'scrambled' }];
  }
  return [];
}

function mementoArmed(enemy: Fighter): boolean {
  return enemy.typeId === 'deathmark' && hasStatus(enemy, 'marked');
}

function enemyStrikeDamage(state: CombatState, enemy: Fighter, markedBonus = 0): number {
  const stats = enemyStats(enemy.typeId);
  const damage = Math.max(
    0,
    stats.attackDamage + (enemy.elite === true ? ELITE_DAMAGE_BONUS : 0)
      + volleyBonus(state, enemy)
      + markerlightBonus(state, enemy)
      + zealotBonus(state, enemy)
      + waaghBonus(state, enemy)
      + momentumBonus(enemy)
      + markedBonus
      + (hasStatus(enemy, 'branded') ? BRAND_DAMAGE_BONUS : 0)
      - weakenCount(enemy),
  );
  return mementoArmed(enemy) ? damage * DEATHMARK_CRITICAL : damage;
}

function gasTrailTiles(state: CombatState, enemy: Fighter, path: GridPos[]): string[] {
  if (enemy.affix !== 'gas-vents') return [];
  const trail: string[] = [];
  for (const tile of [enemy.pos, ...path.slice(0, -1)]) {
    const key = tileKey(tile.x, tile.y);
    if (!state.timedHazards.some((h) => h.tile === key)) trail.push(key);
  }
  return trail;
}

export interface AttackOptions {
  ignoreArmor?: boolean;
  ignoreRear?: boolean;
  pierceShield?: boolean;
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

  if (actualTarget.pos.x !== attackerRef.pos.x || actualTarget.pos.y !== attackerRef.pos.y) {
    attackerRef.facing = facingFromDelta(
      actualTarget.pos.x - attackerRef.pos.x,
      actualTarget.pos.y - attackerRef.pos.y,
    );
  }

  const rear = actualTarget.typeId !== 'sentinel'
    && opts.ignoreRear !== true
    && isRear(attackerRef.pos, actualTarget);
  let damage = Math.floor(base * (rear ? REAR_MULTIPLIER : 1));
  if (
    attackerRef.id === 'player'
    && next.sanctified.includes(tileKey(attackerRef.pos.x, attackerRef.pos.y))
  ) {
    damage += SANCTIFIED_BONUS
      + (next.synergies.includes('sanctifier') ? 1 : 0)
      + (hasRelicHook(next.relics, 'formulaBonus+1') ? 1 : 0);
  }
  if (attackerRef.id === 'player') {
    if (next.stance === 'zealot') damage += 1;
    if (next.stance === 'aegis') damage = Math.max(0, damage - 1);
  }
  const wound = applyWound(next, actualTarget, damage, opts.ignoreArmor ?? false, rng, opts);
  if (wound.killed && attackerRef.id === 'player' && hasRelicHook(next.relics, 'killHeal2')) {
    next.player.hp = Math.min(playerMaxHp(next), next.player.hp + KILL_HEAL);
  }
  const entropicHit = attackerRef.id === 'player'
    && actualTarget.id !== 'player'
    && actualTarget.hp > 0
    && hasRelicHook(next.relics, 'entropicOnHit');
  if (entropicHit) applyStatus(actualTarget, 'entropic', 1);
  resolveFightOutcome(next);
  const events: CombatEvent[] = [{
    type: 'attack',
    attackerId: attackerRef.id,
    targetId: actualTarget.id,
    from: { ...attackerRef.pos },
    damage: wound.dealt,
    rear,
    killed: wound.killed,
    ...woundNotes(wound),
  }, ...wound.events];
  if (entropicHit) events.push({ type: 'status', unitId: actualTarget.id, status: 'entropic' });
  return { state: next, events };
}

function rustNotes(stacks: number): { rust?: number } {
  return stacks > 0 ? { rust: stacks } : {};
}

function woundNotes(wound: { dealt: number; absorbed: number; nominal: number; mirrored?: boolean }): {
  absorbed?: number;
  nominal?: number;
  mirrored?: boolean;
} {
  return {
    ...(wound.absorbed > 0 ? { absorbed: wound.absorbed } : {}),
    ...(wound.nominal > wound.dealt ? { nominal: wound.nominal } : {}),
    ...(wound.mirrored === true ? { mirrored: true } : {}),
  };
}

function necrodermisAbsorb(target: Fighter, damage: number): number {
  if (target.affix !== 'necrodermis' || (target.affixShield ?? 0) <= 0) return damage;
  target.affixShield = (target.affixShield ?? 0) - 1;
  return Math.ceil(damage / 2);
}

function applyWound(
  state: CombatState,
  target: Fighter,
  damage: number,
  ignoreArmor: boolean,
  rng: () => number = Math.random,
  opts: { pierceShield?: boolean } = {},
): { killed: boolean; events: CombatEvent[]; mirrored?: boolean; dealt: number; absorbed: number; nominal: number } {
  if (hasStatus(target, 'veiled')) {
    consumeStatus(target, 'veiled');
    return { killed: false, events: [], mirrored: true, dealt: 0, absorbed: 0, nominal: damage };
  }
  const struck = opts.pierceShield === true ? damage : necrodermisAbsorb(target, damage);
  const absorbed = ignoreArmor ? 0 : Math.min(target.armor, struck);
  target.armor -= absorbed;
  const hpBefore = target.hp;
  target.hp = Math.max(0, target.hp - (struck - absorbed));
  if (target.typeId === 'congregation-core' && target.hp < hpBefore) {
    state.congregationCoreWounded = true;
  }
  const events: CombatEvent[] = [];
  const killed = target.hp === 0;
  if (killed && target.id !== 'player') reapEnemy(state, target, events, rng);
  return { killed, events, dealt: struck - absorbed, absorbed, nominal: damage };
}

function congregationVictory(state: CombatState): boolean {
  const chorusPresent = state.enemies.some(
    (e) => e.typeId === 'congregation-core' || e.typeId === 'congregation-satellite',
  );
  if (!chorusPresent) return false;
  return !state.enemies.some((e) => e.typeId === 'congregation-core' && e.hp > 0);
}

function resolveFightOutcome(state: CombatState): void {
  if (state.player.hp <= 0) state.turn = 'lost';
  else if (state.enemies.length === 0 || congregationVictory(state)) state.turn = 'won';
}

function countKill(state: CombatState, typeId: Fighter['typeId']): void {
  const id = typeId as EnemyTypeId;
  state.killsByType[id] = (state.killsByType[id] ?? 0) + 1;
  if (id === 'scarab') {
    state.killsByType['scarab-half'] = (state.killsByType['scarab-half'] ?? 0) + 1;
  } else if (id === 'scarab-half') {
    state.killsByType['scarab'] = (state.killsByType['scarab'] ?? 0) + 1;
  }
}

function partsEvent(dead: Fighter): CombatEvent {
  return { type: 'parts', amount: dead.elite === true ? PARTS_PER_ELITE : PARTS_PER_KILL };
}

function reapEnemy(state: CombatState, dead: Fighter, events: CombatEvent[], rng: () => number): void {
  if (dead.typeId === 'congregation-core') {
    state.enemies = state.enemies.filter((e) => e.id !== dead.id);
    state.kills += 1;
    countKill(state, dead.typeId);
    events.push(partsEvent(dead));
    state.pendingTelegraph = null;
    state.pendingEchoes = [];
    return;
  }
  if (dead.typeId === 'congregation-satellite') {
    state.pendingEchoes = state.pendingEchoes.filter((e) => e.casterId !== dead.id);
    if (dead.reanimated === true || state.congregationCoreWounded === true) {
      state.enemies = state.enemies.filter((e) => e.id !== dead.id);
      state.kills += 1;
      countKill(state, dead.typeId);
      events.push(partsEvent(dead));
      return;
    }
    const fallen = state.enemies.find((e) => e.id === dead.id)!;
    fallen.hp = 0;
    fallen.reassembling = true;
    fallen.reassemblyTurns = REASSEMBLY_CYCLES;
    fallen.statuses = [];
    return;
  }
  if (dead.typeId === 'sentinel') {
    events.push({ type: 'parts', amount: SENTINEL_PARTS });
    for (const legion of state.enemies) {
      countKill(state, legion.typeId);
      if (legion.typeId !== 'sentinel') events.push(partsEvent(legion));
    }
    state.kills += state.enemies.length;
    state.enemies = [];
    state.pendingTelegraph = null;
    return;
  }
  if (dead.commander === true) {
    state.enemies = state.enemies.filter((e) => e.id !== dead.id);
    state.kills += 1;
    countKill(state, dead.typeId);
    events.push(partsEvent(dead));
    if (state.pendingTelegraph?.owner === 'commander') state.pendingTelegraph = null;
    for (const escort of state.enemies) {
      if (escort.typeId !== 'gun-drone') continue;
      state.kills += 1;
      countKill(state, escort.typeId);
      events.push(partsEvent(escort));
    }
    state.enemies = state.enemies.filter((e) => e.typeId !== 'gun-drone');
    return;
  }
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
    ref.pos = reassemblyPos(state, ref.pos);
    ref.facing = facingFromDelta(state.player.pos.x - ref.pos.x, state.player.pos.y - ref.pos.y);
    events.push({ type: 'reassemble', unitId: ref.id, pos: { ...ref.pos }, hp: ref.hp });
    return;
  }
  state.enemies = state.enemies.filter((e) => e.id !== dead.id);
  state.kills += 1;
  countKill(state, dead.typeId);
  events.push(partsEvent(dead));
  if (
    dead.typeId === 'tau-pathfinder'
    && !state.enemies.some((e) => e.hp > 0 && e.typeId === 'tau-pathfinder')
  ) {
    removeStatus(state.player, 'marked');
  }
  if (
    dead.typeId === 'xv8-crisis-suit'
    && (state.pendingTelegraph?.pattern === 'barrage' || state.pendingTelegraph?.owner === 'commander')
  ) {
    state.pendingTelegraph = null;
  }
  if (dead.typeId === CANTOR && state.pendingTelegraph?.pattern === 'scream') {
    state.pendingTelegraph = null;
  }
  if (dead.typeId === 'scarab') fissionScarab(state, dead, events);
}

function freeAdjacentTiles(state: CombatState, center: GridPos): GridPos[] {
  const free: GridPos[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const tile = { x: center.x + dx, y: center.y + dy };
      if (isTileFree(state, tile)) free.push(tile);
    }
  }
  return free.sort((a, b) => a.y - b.y || a.x - b.x);
}

function tilesClearOfPriest(state: CombatState, candidates: GridPos[]): GridPos[] {
  const clear = candidates.filter((t) => chebyshev(t, state.player.pos) >= SPAWN_CLEARANCE);
  return clear.length > 0 ? clear : candidates;
}

function freeBoardTiles(state: CombatState): GridPos[] {
  const tiles: GridPos[] = [];
  for (let y = 0; y < state.board.length; y++) {
    for (let x = 0; x < state.board[y]!.length; x++) {
      const pos = { x, y };
      if (isTileFree(state, pos)) tiles.push(pos);
    }
  }
  return tiles;
}

function reassemblyPos(state: CombatState, from: GridPos): GridPos {
  if (chebyshev(from, state.player.pos) >= SPAWN_CLEARANCE) return from;
  const clear = freeBoardTiles(state)
    .filter((t) => chebyshev(t, state.player.pos) >= SPAWN_CLEARANCE)
    .sort((a, b) => chebyshev(a, from) - chebyshev(b, from) || a.y - b.y || a.x - b.x);
  return clear[0] ?? from;
}

function spawnEnemy(state: CombatState, typeId: EnemyTypeId, pos: GridPos): CombatEvent {
  const unitId = `e${state.nextUnitId}`;
  state.nextUnitId += 1;
  state.enemies.push({
    id: unitId,
    typeId,
    pos: { ...pos },
    hp: ENEMY_TYPES[typeId].maxHp,
    facing: facingFromDelta(state.player.pos.x - pos.x, state.player.pos.y - pos.y),
    armor: 0,
    statuses: [],
    reanimated: false,
  });
  return { type: 'spawn', typeId, unitId, pos: { ...pos } };
}

function fissionScarab(state: CombatState, dead: Fighter, events: CombatEvent[]): void {
  const fragmentHp = hasRelicHook(state.relics, 'fragmentHp1')
    ? 1
    : ENEMY_TYPES['scarab-half'].maxHp;
  for (const tile of tilesClearOfPriest(state, freeAdjacentTiles(state, dead.pos)).slice(0, 2)) {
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

export function applyBoardMutation(
  board: TileKind[][],
  event: Extract<CombatEvent, { type: 'boardMutate' }>,
): void {
  for (const key of event.tiles) {
    const [xs, ys] = key.split(',');
    const row = board[Number(ys)];
    if (row && row[Number(xs)] === 'floor') row[Number(xs)] = 'hazard';
  }
}

function collapseMutation(state: CombatState, rng: () => number): string | null {
  if (state.floorModifier !== 'collapse' || state.turnCount % COLLAPSE_CADENCE !== 0) return null;
  const live = state.enemies.filter((e) => e.hp > 0);
  const occupied = new Set(
    [state.player, ...live].map((f) => tileKey(f.pos.x, f.pos.y))
      .concat(state.turrets.map((t) => tileKey(t.pos.x, t.pos.y))),
  );
  const room = reach(state.board, state.player.pos, Infinity, [
    state.player.pos,
    ...live.map((e) => e.pos),
    ...state.turrets.map((t) => t.pos),
  ]);
  const candidates = room
    .filter((p) => tileAt(state.board, p) === 'floor' && !occupied.has(tileKey(p.x, p.y)))
    .map((p) => tileKey(p.x, p.y));
  if (candidates.length === 0) return null;
  return candidates[Math.floor(rng() * candidates.length)]!;
}

export function damageEnemy(
  state: CombatState,
  unitId: string,
  amount: number,
  rng: () => number = Math.random,
): { state: CombatState; events: CombatEvent[] } {
  const next = cloneState(state);
  const target = next.enemies.find((e) => e.id === unitId && e.hp > 0);
  if (!target) return { state, events: [] };
  const wound = applyWound(next, target, amount, true, rng);
  const events: CombatEvent[] = [
    { type: 'damage', unitId, amount: wound.dealt, killed: wound.killed },
    ...wound.events,
  ];
  resolveFightOutcome(next);
  return { state: next, events };
}

function nearestTurretTarget(state: CombatState, from: GridPos): Fighter | null {
  let best: Fighter | null = null;
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    if (chebyshev(enemy.pos, from) > turretRange(state)) continue;
    if (!losClear(state.board, from, enemy.pos)) continue;
    if (!best || betterCandidate(enemy.pos, best.pos, from) === enemy.pos) best = enemy;
  }
  return best;
}

function activateTurrets(
  state: CombatState,
  events: CombatEvent[],
  rng: () => number,
): CombatState {
  let cur = state;
  const passCount = cur.turretDoubleFire ? 2 : 1;
  for (let pass = 0; pass < passCount; pass++) {
    if (cur.enemies.length === 0) break;
    for (const turret of cur.turrets) {
      if (turret.cantorHeal !== undefined) {
        if (cur.player.hp * 2 >= playerMaxHp(cur)) continue;
        const healed = cloneState(cur);
        const amount = Math.min(playerMaxHp(healed) - healed.player.hp, turret.cantorHeal);
        healed.player.hp += amount;
        if (amount > 0) events.push({ type: 'repair', unitId: 'player', amount });
        cur = healed;
        continue;
      }
      const target = nearestTurretTarget(cur, turret.pos);
      if (!target) continue;
      const next = cloneState(cur);
      const victim = next.enemies.find((e) => e.id === target.id)!;
      const wound = applyWound(next, victim, turretDamage(next), false, rng);
      if (wound.killed && hasRelicHook(next.relics, 'killHeal2')) {
        next.player.hp = Math.min(playerMaxHp(next), next.player.hp + KILL_HEAL);
      }
      const tithe: CombatEvent[] = wound.killed && hasRelicHook(next.relics, 'turretParts')
        ? [{ type: 'parts', amount: 1 }]
        : [];
      events.push({
        type: 'attack',
        attackerId: turret.id,
        targetId: victim.id,
        from: { ...turret.pos },
        damage: wound.dealt,
        rear: false,
        killed: wound.killed,
        strike: 'turret',
      }, ...tithe, ...wound.events);
      cur = next;
      if (cur.enemies.length === 0) break;
    }
  }
  return cur;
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
  const from = { ...state.player.pos };
  let dest = from;
  for (let i = 0; i < pushDistance(state, 1); i++) {
    const next = { x: dest.x + step.x, y: dest.y + step.y };
    if (!isTileFree(state, next)) break;
    dest = next;
  }
  if (dest === from) return [];
  state.player.pos = dest;
  state.player.facing = facingFromDelta(step.x, step.y);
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
  const trail = gasTrailTiles(state, enemy, [best]);
  const facing = facingFromDelta(player.pos.x - best.x, player.pos.y - best.y);
  const fresh = state.enemies.find((e) => e.id === enemy.id)!;
  fresh.pos = { ...best };
  fresh.facing = facing;
  const events: CombatEvent[] = [{ type: 'move', unitId: fresh.id, path: [{ ...best }] }];
  for (const tile of trail) {
    state.timedHazards.push({ tile, turnsLeft: GAS_CLOUD_TURNS });
    events.push({ type: 'hazardIgnite', tile });
  }
  return events;
}

function fartherCandidate(a: GridPos, b: GridPos, playerPos: GridPos): GridPos {
  const da = chebyshev(a, playerPos);
  const db = chebyshev(b, playerPos);
  if (da !== db) return da > db ? a : b;
  if (a.y !== b.y) return a.y < b.y ? a : b;
  return a.x < b.x ? a : b;
}

function hitAndRunStep(state: CombatState, enemy: Fighter): CombatEvent[] {
  const player = state.player;
  if (player.hp <= 0 || chebyshev(enemy.pos, player.pos) !== 1) return [];
  const step = dominantStep(enemy.pos.x - player.pos.x, enemy.pos.y - player.pos.y);
  const dest = { x: enemy.pos.x + step.x, y: enemy.pos.y + step.y };
  if (!isTileFree(state, dest)) return [];
  const trail = gasTrailTiles(state, enemy, [dest]);
  const fresh = state.enemies.find((e) => e.id === enemy.id)!;
  fresh.pos = { ...dest };
  fresh.facing = facingFromDelta(player.pos.x - dest.x, player.pos.y - dest.y);
  const events: CombatEvent[] = [{ type: 'move', unitId: fresh.id, path: [{ ...dest }] }];
  for (const tile of trail) {
    state.timedHazards.push({ tile, turnsLeft: GAS_CLOUD_TURNS });
    events.push({ type: 'hazardIgnite', tile });
  }
  return events;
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
  next.scrambledLocks = [];
  next.moveBonus = 0;
  tickStatuses(next.player);
  const events: CombatEvent[] = [{ type: 'turnEnd', turn: 'enemy' }];

  let playerTick = terrainTickDamage(next, next.player.pos);
  if (
    playerTick > 0
    && (next.player.gasFilter ?? 0) > 0
    && tileAt(next.board, next.player.pos) !== 'vent'
    && tileAt(next.board, next.player.pos) !== 'hazard'
    && next.timedHazards.some((h) => h.tile === tileKey(next.player.pos.x, next.player.pos.y))
  ) {
    playerTick = 0;
  }
  if (playerTick > 0) {
    next.player.hp = Math.max(0, next.player.hp - playerTick);
    events.push({
      type: 'damage',
      unitId: next.player.id,
      amount: playerTick,
      killed: next.player.hp === 0,
      sourceId: isHazardTile(next, next.player.pos) ? 'hazard' : undefined,
    });
  }
  next.endedBelowHalf = next.player.hp > 0 && next.player.hp * 2 < playerMaxHp(next);
  for (const fighter of [next.player, ...next.enemies]) {
    if (hasStatus(fighter, 'corrupted')) {
      const hpBefore = fighter.hp;
      fighter.hp = Math.max(0, fighter.hp - CORRUPTED_DAMAGE);
      if (fighter.typeId === 'congregation-core' && fighter.hp < hpBefore) {
        next.congregationCoreWounded = true;
      }
      events.push({ type: 'damage', unitId: fighter.id, amount: CORRUPTED_DAMAGE, killed: fighter.hp === 0, sourceId: 'corrupted' });
      if (fighter.hp === 0 && fighter.id !== 'player') reapEnemy(next, fighter, events, rng);
    }
  }
  if (next.player.hp <= 0) {
    next.turn = 'lost';
  }
  return { state: next, events };
}

function applyHazardTick(state: CombatState, fighter: Fighter, events: CombatEvent[], rng: () => number): void {
  if (fighter.hp <= 0) return;
  if (enemyStats(fighter.typeId).hover === true) return;
  const tick = necrodermisAbsorb(fighter, terrainTickDamage(state, fighter.pos));
  if (tick === 0) return;
  const hpBefore = fighter.hp;
  fighter.hp = Math.max(0, fighter.hp - tick);
  if (fighter.typeId === 'congregation-core' && fighter.hp < hpBefore) {
    state.congregationCoreWounded = true;
  }
  events.push({ type: 'damage', unitId: fighter.id, amount: tick, killed: fighter.hp === 0, sourceId: 'hazard' });
  if (fighter.hp === 0) reapEnemy(state, fighter, events, rng);
}

function heldPlan(state: CombatState, enemy: Fighter, stasis: boolean): EnemyPlan {
  const stats = phasedStats(enemyStats(enemy.typeId), stasis, phaseShiftTurn(state, enemy));
  const dist = chebyshev(enemy.pos, state.player.pos);
  const strikes = dist <= stats.attackRange
    && (stats.attackRange === 1 || losClear(state.board, enemy.pos, state.player.pos));
  return { movePath: [], attackTarget: strikes ? state.player.id : null };
}

export function enemyTurn(
  state: CombatState,
  rng: () => number,
  holdGround = false,
): { state: CombatState; events: CombatEvent[] } {
  if (state.turn !== 'enemy') return { state, events: [] };
  let cur = cloneState(state);
  const events: CombatEvent[] = [];
  const collapse = collapseMutation(cur, rng);
  if (collapse !== null) events.push({ type: 'boardMutate', tiles: [collapse] });
  const stasis = cur.stasisTurns > 0;
  cur.stasisTurns = Math.max(0, cur.stasisTurns - 1);
  const well = cur.gravWell && cur.gravWell.turnsLeft > 0 ? cur.gravWell : null;

  for (const snapshot of state.enemies) {
    const enemy = cur.enemies.find((e) => e.id === snapshot.id);
    if (!enemy || enemy.hp <= 0) continue;
    if (enemy.typeId === 'chaos-spawn') {
      const cap = enemyMaxHp('chaos-spawn', enemy.elite === true);
      if (enemy.hp < cap) {
        enemy.hp = Math.min(cap, enemy.hp + SPAWN_REGENERATION);
        events.push({ type: 'repair', unitId: enemy.id, amount: SPAWN_REGENERATION });
      }
    }
    if (hasStatus(enemy, 'scrambled')) {
      removeStatus(enemy, 'scrambled');
      removeStatus(enemy, 'weakened');
      events.push({ type: 'status', unitId: enemy.id, status: 'scrambled' });
      continue;
    }
    const planner = plannerFor(enemy.typeId as EnemyTypeId);
    if (planner.runTurn) {
      const turn = planner.runTurn(cur, enemy, stasis, well, rng);
      cur = turn.state;
      events.push(...turn.events);
    } else {
      const plan = holdGround
        ? heldPlan(cur, enemy, stasis)
        : planner.plan!(cur, enemy, stasis, well);
      const acted = runEnemyActivation(cur, enemy, plan, rng);
      cur = acted.state;
      events.push(...acted.events);
      if (planner.afterAttack && plan.attackTarget && enemy.hp > 0) {
        events.push(...planner.afterAttack(cur, enemy));
      }
    }
    const acted = cur.enemies.find((e) => e.id === snapshot.id);
    if (acted) removeStatus(acted, 'weakened');
    if (cur.player.hp <= 0 || cur.enemies.length === 0 || congregationVictory(cur)) break;
  }

  if (cur.player.hp > 0) {
    cur = activateTurrets(cur, events, rng);
  }

  resolvePendingCharges(cur, events, rng);
  if (cur.player.hp > 0) tickReassembly(cur, events);
  for (const enemy of cur.enemies) removeStatus(enemy, 'suppressed');

  resolveFightOutcome(cur);
  if (cur.turn !== 'won' && cur.turn !== 'lost') {
    cur.turn = 'player';
    cur.turnCount += 1;
    decayStatus(cur.player, 'entropic');
    for (const enemy of cur.enemies) decayStatus(enemy, 'entropic');
    for (const enemy of cur.enemies) {
      enemy.phasing = phaseShiftTurn(cur, enemy);
      if (enemy.phaseLock !== undefined) enemy.phaseLock = Math.max(0, enemy.phaseLock - 1);
      if (enemy.waaghDampen !== undefined) enemy.waaghDampen = Math.max(0, enemy.waaghDampen - 1);
    }
    if (cur.player.gasFilter !== undefined) {
      cur.player.gasFilter = Math.max(0, cur.player.gasFilter - 1);
    }
    cur.debtDiscount = 0;
    cur.turretBattery = 0;
    cur.turretDoubleFire = false;
    cur.energy = energyPerTurn(cur);
    if (cur.synergies.includes('cantor') && cur.canticlesCast >= 5) cur.energy += 1;
    cur.congregationCoreWounded = false;
    cur.player.armor = 0;
    const armorSources: string[] = [];
    if (hasRelicHook(cur.relics, 'armorPerTurn+1')) {
      cur.player.armor = 1;
      armorSources.push('OSSIFIED ROBES');
    }
    if (cur.stance === 'aegis') {
      cur.player.armor += 1;
      armorSources.push('AEGIS STANCE');
    }
    if (cur.synergies.includes('warden')) {
      cur.player.armor += Math.floor(cur.wardenCardCount / 3);
      armorSources.push('WARDEN DOCTRINE');
    }
    if (cur.endedBelowHalf && cur.synergies.includes('entropy-weaver')) {
      cur.player.armor += 1;
      armorSources.push('ENTROPY-WEAVER DOCTRINE');
    }
    if (armorSources.length > 0) {
      events.push({ type: 'armorGain', amount: cur.player.armor, sources: armorSources });
    }
    cur.endedBelowHalf = false;
    cur.firstRiteUsed = false;
    cur.overwatchArmed = false;
    cur.kindsCastThisTurn = [];
    cur.scannedTurns = Math.max(0, cur.scannedTurns - 1);
    cur.timedHazards = cur.timedHazards
      .map((h) => ({ ...h, turnsLeft: h.turnsLeft - 1 }))
      .filter((h) => h.turnsLeft > 0);
    if (cur.gravWell) {
      cur.gravWell = { ...cur.gravWell, turnsLeft: cur.gravWell.turnsLeft - 1 };
      if (cur.gravWell.turnsLeft <= 0) cur.gravWell = null;
    }
    if (hasRelicHook(cur.relics, 'unguentHeal1')) {
      cur.player.hp = Math.min(playerMaxHp(cur), cur.player.hp + 1);
    }
    if (hasRelicHook(cur.relics, 'mechadendriteLash')) {
      const target = cur.enemies.find(
        (e) => e.hp > 0 && chebyshev(e.pos, cur.player.pos) === 1,
      );
      if (target) {
        const wound = applyWound(cur, target, 1, false, rng);
        if (wound.killed && hasRelicHook(cur.relics, 'killHeal2')) {
          cur.player.hp = Math.min(playerMaxHp(cur), cur.player.hp + KILL_HEAL);
        }
        events.push({
          type: 'attack',
          attackerId: 'player',
          targetId: target.id,
          from: { ...cur.player.pos },
          damage: wound.dealt,
          rear: false,
          killed: wound.killed,
          strike: 'lash',
          ...(wound.mirrored === true ? { mirrored: true, nominal: 1 } : {}),
        });
        resolveFightOutcome(cur);
      }
    }
  }
  return { state: cur, events };
}

export interface EnemyPlan {
  movePath: GridPos[];
  attackTarget: string | null;
}

export interface EnemyPlanner {
  plan?: (state: CombatState, enemy: Fighter, stasis: boolean, well: GravWell | null) => EnemyPlan;
  runTurn?: (
    state: CombatState,
    enemy: Fighter,
    stasis: boolean,
    well: GravWell | null,
    rng: () => number,
  ) => { state: CombatState; events: CombatEvent[] };
  afterAttack?: (state: CombatState, enemy: Fighter) => CombatEvent[];
}

export const ENEMY_PLANNERS: Partial<Record<EnemyTypeId, EnemyPlanner>> = {
  sentinel: {
    runTurn: (state, enemy, _stasis, _well, rng) => runBossTurn(state, enemy, rng),
  },
  'congregation-core': {
    runTurn: (state, enemy, _stasis, _well, rng) => runCongregationTurn(state, enemy, rng),
  },
  'congregation-satellite': {
    plan: satellitePlan,
    runTurn: (state, enemy, stasis, well, rng) => runSatelliteTurn(state, enemy, stasis, well, rng),
  },
  'xv8-crisis-suit': {
    runTurn: (state, enemy, stasis, well, rng) =>
      enemy.commander === true
        ? runCommanderTurn(state, enemy, stasis, well, rng)
        : runCrisisSuitTurn(state, enemy, stasis, well, rng),
  },
  warrior: { afterAttack: reapPush },
  immortal: { afterAttack: overwatchStep },
  'kroot-carnivore': { afterAttack: hitAndRunStep },
  'canoptek-spyder': {
    runTurn: (state, enemy, stasis, well, rng) => runSpyderTurn(state, enemy, stasis, well, rng),
  },
  'tomb-blade': {
    plan: (state, enemy, stasis, well) => tombBladePlan(state, enemy, stasis, well),
  },
  'tau-pathfinder': { afterAttack: markTarget },
  gretchin: { plan: gretchinPlan },
  'ork-kommando': { afterAttack: hitAndRunStep },
  'possessed-cantor': {
    runTurn: (state, enemy, stasis, well, rng) => runCantorTurn(state, enemy, stasis, well, rng),
  },
  deathmark: {
    runTurn: (state, enemy, stasis, well, rng) => runDeathmarkTurn(state, enemy, stasis, well, rng),
  },
};

export function plannerFor(typeId: EnemyTypeId): EnemyPlanner {
  return { ...DEFAULT_PLANNER, ...ENEMY_PLANNERS[typeId] };
}

const DEFAULT_PLANNER: EnemyPlanner = { plan: planEnemy };

function runBossTurn(
  cur: CombatState,
  sentinel: Fighter,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  applyHazardTick(state, sentinel, events, rng);
  if (sentinel.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  const plan = bossPlan(state, sentinel, rng);
  if (plan.repair > 0 && !hasStatus(sentinel, 'suppressed')) {
    sentinel.hp += plan.repair;
    events.push({ type: 'repair', unitId: sentinel.id, amount: plan.repair });
  }
  const reaction = overwatchReaction(
    state,
    sentinel,
    chebyshev(sentinel.pos, state.player.pos) === 1,
    plan.pattern === 'shift' && plan.shiftTo !== null,
    rng,
  );
  state = reaction.state;
  events.push(...reaction.events);
  if (sentinel.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  const weaken = weakenCount(sentinel);
  for (const attack of plan.attacks) {
    if (state.player.hp <= 0) break;
    const damage = Math.max(0, attack.damage + takeBrand(state, sentinel) - weaken);
    if (attack.kind === 'sweep') {
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'damage',
        unitId: 'player',
        amount: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(weaken),
        killed: state.player.hp === 0,
        sourceId: sentinel.id,
      });
    } else {
      const attacker = state.enemies.find((e) => e.id === sentinel.id)!;
      attacker.facing = facingFromDelta(
        state.player.pos.x - attacker.pos.x,
        state.player.pos.y - attacker.pos.y,
      );
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'attack',
        attackerId: attacker.id,
        targetId: 'player',
        from: { ...attacker.pos },
        damage: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(weaken),
        rear: false,
        killed: state.player.hp === 0,
      });
      if (state.player.hp > 0) events.push(...reapPush(state, attacker));
    }
  }
  const ref = state.enemies.find((e) => e.id === sentinel.id);
  if (!ref || state.player.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  if (plan.pattern === 'rise') {
    ref.awakened = true;
    events.push({ type: 'reassemble', unitId: ref.id, pos: { ...ref.pos }, hp: ref.hp });
  }
  if (plan.pattern === 'shift' && plan.shiftTo) {
    ref.pos = { ...plan.shiftTo };
    ref.facing = facingFromDelta(state.player.pos.x - ref.pos.x, state.player.pos.y - ref.pos.y);
    events.push({ type: 'move', unitId: ref.id, path: [{ ...plan.shiftTo }] });
  }
  if (plan.telegraphTiles.length > 0) {
    const pattern = plan.pattern === 'claw' ? 'claw' : 'sweep';
    state.pendingTelegraph = { tiles: [...plan.telegraphTiles], pattern };
    events.push({ type: 'telegraph', tiles: [...plan.telegraphTiles], pattern });
  } else {
    state.pendingTelegraph = null;
  }
  for (const summon of plan.summons) {
    const unitId = `e${state.nextUnitId}`;
    state.nextUnitId += 1;
    state.enemies.push({
      id: unitId,
      typeId: summon.typeId,
      pos: { ...summon.pos },
      hp: ENEMY_TYPES[summon.typeId].maxHp,
      facing: facingFromDelta(state.player.pos.x - summon.pos.x, state.player.pos.y - summon.pos.y),
      armor: 0,
      statuses: [],
      reanimated: false,
    });
    events.push({ type: 'spawn', typeId: summon.typeId, unitId, pos: { ...summon.pos } });
  }
  if (plan.mutations.length > 0) {
    events.push({ type: 'boardMutate', tiles: [...plan.mutations] });
  }
  return { state, events };
}

function runCongregationTurn(
  cur: CombatState,
  core: Fighter,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  const ref = state.enemies.find((e) => e.id === core.id);
  if (!ref) return { state, events };
  applyHazardTick(state, ref, events, rng);
  if (ref.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  if (ref.echoes === undefined) {
    ref.echoes = drawEchoes([...state.deck, ...state.hand, ...state.discard], rng);
  }
  const plan = congregationPlan(state, core, rng);
  const reaction = overwatchReaction(
    state,
    ref,
    chebyshev(ref.pos, state.player.pos) === 1,
    plan.pattern === 'shift' && plan.shiftTo !== null,
    rng,
  );
  state = reaction.state;
  events.push(...reaction.events);
  if (ref.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  const weaken = weakenCount(core);
  for (const attack of plan.attacks) {
    if (state.player.hp <= 0) break;
    const damage = Math.max(0, attack.damage + takeBrand(state, core) - weaken);
    if (attack.kind === 'sweep') {
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'damage',
        unitId: 'player',
        amount: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(weaken),
        killed: state.player.hp === 0,
        sourceId: core.id,
      });
    } else {
      const attacker = state.enemies.find((e) => e.id === core.id)!;
      attacker.facing = facingFromDelta(
        state.player.pos.x - attacker.pos.x,
        state.player.pos.y - attacker.pos.y,
      );
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'attack',
        attackerId: attacker.id,
        targetId: 'player',
        from: { ...attacker.pos },
        damage: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(weaken),
        rear: false,
        killed: state.player.hp === 0,
      });
      if (state.player.hp > 0) events.push(...reapPush(state, attacker));
    }
  }
  const live = state.enemies.find((e) => e.id === core.id);
  if (!live || state.player.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  if (plan.pattern === 'cranz') {
    live.cranzSung = true;
    if (!hasRelicHook(state.relics, 'sanctifiedPersist')) {
      state.sanctified = state.sanctified.filter((key) => !plan.mutations.includes(key));
    }
    events.push({ type: 'reassemble', unitId: live.id, pos: { ...live.pos }, hp: live.hp });
    if (plan.mutations.length > 0) {
      events.push({ type: 'boardMutate', tiles: [...plan.mutations] });
    }
    state.pendingTelegraph = null;
    return { state, events };
  }
  if (plan.pattern === 'shift' && plan.shiftTo) {
    live.pos = { ...plan.shiftTo };
    live.facing = facingFromDelta(state.player.pos.x - live.pos.x, state.player.pos.y - live.pos.y);
    events.push({ type: 'move', unitId: live.id, path: [{ ...plan.shiftTo }] });
  }
  if (plan.telegraphTiles.length > 0) {
    const pattern = plan.pattern === 'claw' ? 'claw' : 'sweep';
    state.pendingTelegraph = { tiles: [...plan.telegraphTiles], pattern };
    events.push({ type: 'telegraph', tiles: [...plan.telegraphTiles], pattern });
  } else {
    state.pendingTelegraph = null;
  }
  return { state, events };
}

function runSatelliteTurn(
  cur: CombatState,
  satellite: Fighter,
  stasis: boolean,
  well: GravWell | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  const ref = state.enemies.find((e) => e.id === satellite.id);
  if (!ref) return { state, events };
  ref.activationCount = (ref.activationCount ?? 0) + 1;
  const echoIndex = state.pendingEchoes.findIndex((e) => e.casterId === ref.id);
  if (echoIndex !== -1) {
    const echo = state.pendingEchoes.splice(echoIndex, 1)[0]!;
    events.push(...resolveEcho(state, ref, echo, rng));
    if (state.player.hp <= 0) return { state, events };
  }
  const core = state.enemies.find((e) => e.typeId === 'congregation-core' && e.hp > 0);
  const casting = core !== undefined
    && (core.echoes?.length ?? 0) > 0
    && (core!.cranzSung === true || core!.variant === 'deep' || (ref.activationCount ?? 0) % 2 === 1);
  if (casting) events.push(...castEcho(state, ref, core!));
  const acted = runEnemyActivation(state, ref, satellitePlan(state, ref, stasis, well), rng);
  state = acted.state;
  events.push(...acted.events);
  return { state, events };
}

function satellitePlan(
  cur: CombatState,
  enemy: Fighter,
  stasis: boolean,
  well: GravWell | null,
): EnemyPlan {
  const stats = stasised(enemyStats(enemy.typeId), stasis);
  if (hasStatus(enemy, 'scrambled')
    || well !== null
    || (stats.retreatBelowHp !== undefined && enemy.hp < stats.retreatBelowHp)) {
    return planEnemy(cur, enemy, stasis, well);
  }
  const dist = chebyshev(enemy.pos, cur.player.pos);
  if (dist <= stats.attackRange
    && (stats.attackRange === 1 || losClear(cur.board, enemy.pos, cur.player.pos))) {
    return { movePath: [], attackTarget: cur.player.id };
  }
  return { movePath: routeApproach(cur, enemy, stats), attackTarget: null };
}

function castEcho(state: CombatState, satellite: Fighter, core: Fighter): CombatEvent[] {
  const echoes = core.echoes ?? [];
  const effect = distortVerb(echoes[(satellite.echoCasts ?? 0) % echoes.length]!);
  satellite.echoCasts = (satellite.echoCasts ?? 0) + 1;
  const pending: PendingEcho = {
    id: nextEchoId(state),
    casterId: satellite.id,
    effect,
    tiles: echoTiles(state, satellite, effect),
    damage: ECHO_DAMAGE,
  };
  state.pendingEchoes.push(pending);
  return [{ type: 'telegraph', tiles: [...pending.tiles], pattern: 'echo' }];
}

function nextEchoId(state: CombatState): string {
  const max = state.pendingEchoes.reduce(
    (m, e) => Math.max(m, Number(e.id.slice('echo-'.length)) || 0),
    0,
  );
  return `echo-${max + 1}`;
}

function echoTiles(state: CombatState, satellite: Fighter, effect: EchoEffect): string[] {
  if (effect.kind !== 'strike') return [];
  const board = state.board;
  const blocked = (p: GridPos) => isBlocked(board, p.x, p.y);
  switch (effect.shape) {
    case 'single':
      return [tileKey(state.player.pos.x, state.player.pos.y)];
    case 'line':
      return lineTiles(board, satellite.pos, effect.range).map((p) => tileKey(p.x, p.y));
    case 'cone':
      return coneTiles(satellite.pos, satellite.facing)
        .filter((p) => !blocked(p))
        .map((p) => tileKey(p.x, p.y));
    case 'arc1':
      return tilesWithin(satellite.pos, 1)
        .filter((p) => (p.x !== satellite.pos.x || p.y !== satellite.pos.y) && !blocked(p))
        .map((p) => tileKey(p.x, p.y));
  }
}

function resolveEcho(
  state: CombatState,
  satellite: Fighter,
  echo: PendingEcho,
  rng: () => number,
): CombatEvent[] {
  const events: CombatEvent[] = [];
  switch (echo.effect.kind) {
    case 'strike': {
      if (state.player.hp <= 0) break;
      if (!echo.tiles.includes(tileKey(state.player.pos.x, state.player.pos.y))) break;
      const rust = weakenCount(satellite);
      let damage = Math.max(0, echo.damage - rust);
      if (damage > 0 && hasRelicHook(state.relics, 'echoWard')) damage = Math.max(1, damage - 1);
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'damage',
        unitId: 'player',
        amount: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(rust),
        killed: state.player.hp === 0,
        sourceId: satellite.id,
      });
      break;
    }
    case 'repair': {
      const core = state.enemies.find((e) => e.typeId === 'congregation-core' && e.hp > 0);
      if (!core || hasStatus(core, 'suppressed')) break;
      const cap = ENEMY_TYPES['congregation-core'].maxHp;
      const amount = Math.min(echo.effect.amount, cap - core.hp);
      if (amount <= 0) break;
      core.hp += amount;
      events.push({ type: 'repair', unitId: core.id, amount });
      break;
    }
    case 'armor': {
      satellite.armor += echo.effect.amount;
      events.push({ type: 'plate', unitId: satellite.id, amount: echo.effect.amount });
      break;
    }
    case 'veil': {
      applyStatus(satellite, 'veiled', echo.effect.stacks);
      events.push({ type: 'status', unitId: satellite.id, status: 'veiled' });
      break;
    }
    case 'reface': {
      satellite.facing = facingFromDelta(
        state.player.pos.x - satellite.pos.x,
        state.player.pos.y - satellite.pos.y,
      );
      break;
    }
  }
  return events;
}

function tickReassembly(state: CombatState, events: CombatEvent[]): void {
  for (const enemy of state.enemies) {
    if (enemy.reassembling !== true) continue;
    enemy.reassemblyTurns = (enemy.reassemblyTurns ?? 0) - 1;
    if (enemy.reassemblyTurns > 0) continue;
    enemy.reassembling = false;
    enemy.reanimated = true;
    enemy.hp = Math.floor(enemyMaxHp(enemy.typeId as EnemyTypeId, enemy.elite === true) / 2);
    enemy.statuses = [];
    enemy.pos = reassemblyPos(state, enemy.pos);
    enemy.facing = facingFromDelta(state.player.pos.x - enemy.pos.x, state.player.pos.y - enemy.pos.y);
    events.push({ type: 'reassemble', unitId: enemy.id, pos: { ...enemy.pos }, hp: enemy.hp });
  }
}

function runSpyderTurn(
  cur: CombatState,
  spyder: Fighter,
  stasis: boolean,
  well: GravWell | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  const ref = state.enemies.find((e) => e.id === spyder.id);
  if (!ref) return { state, events };
  ref.activationCount = (ref.activationCount ?? 0) + 1;
  const fabricating = ref.activationCount % SPYDER_SUMMON_EVERY === 0;
  const acted = runEnemyActivation(state, ref, planEnemy(state, ref, stasis, well), rng);
  state = acted.state;
  events.push(...acted.events);
  const fresh = state.enemies.find((e) => e.id === spyder.id);
  if (!fresh || state.player.hp <= 0 || !fabricating) return { state, events };
  const count = 1 + (rng() < 0.5 ? 1 : 0);
  for (const tile of tilesClearOfPriest(state, freeAdjacentTiles(state, fresh.pos)).slice(0, count)) {
    events.push(spawnEnemy(state, 'scarab-half', tile));
  }
  return { state, events };
}

function runDeathmarkTurn(
  cur: CombatState,
  deathmark: Fighter,
  stasis: boolean,
  well: GravWell | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  const ref = state.enemies.find((e) => e.id === deathmark.id);
  if (!ref) return { state, events };
  if (
    state.player.hp > 0
    && ref.mementoSpent !== true
    && !hasStatus(ref, 'marked')
    && losClear(state.board, ref.pos, state.player.pos)
  ) {
    applyStatus(ref, 'marked');
    events.push({ type: 'status', unitId: ref.id, status: 'marked' });
  }
  const acted = runEnemyActivation(state, ref, planEnemy(state, ref, stasis, well), rng);
  state = acted.state;
  events.push(...acted.events);
  return { state, events };
}

function resolveScream(state: CombatState, tiles: string[]): CombatEvent[] {
  const events: CombatEvent[] = [];
  for (const fighter of [state.player, ...state.enemies]) {
    if (fighter.hp <= 0) continue;
    if (!tiles.includes(tileKey(fighter.pos.x, fighter.pos.y))) continue;
    applyStatus(fighter, 'scrambled', 1);
    events.push({ type: 'status', unitId: fighter.id, status: 'scrambled' });
  }
  return events;
}

function runCantorTurn(
  cur: CombatState,
  cantor: Fighter,
  stasis: boolean,
  well: GravWell | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  const ref = state.enemies.find((e) => e.id === cantor.id);
  if (!ref) return { state, events };
  ref.activationCount = (ref.activationCount ?? 0) + 1;
  const pending = state.pendingTelegraph;
  if (pending && pending.pattern === 'scream') {
    events.push(...resolveScream(state, pending.tiles));
    state.pendingTelegraph = null;
    ref.rearmTurns = TELEGRAPH_REARM_TURNS;
  }
  const fresh = state.enemies.find((e) => e.id === cantor.id);
  if (!fresh || state.player.hp <= 0) return { state, events };
  const plan = planEnemy(state, fresh, stasis, well);
  const acted = runEnemyActivation(state, fresh, plan, rng);
  state = acted.state;
  events.push(...acted.events);
  const after = state.enemies.find((e) => e.id === cantor.id);
  if (!after || state.player.hp <= 0) return { state, events };
  if (ref.activationCount % CANTOR_SUMMON_EVERY === 0) {
    for (const tile of tilesClearOfPriest(state, freeAdjacentTiles(state, after.pos)).slice(0, 1)) {
      events.push(spawnEnemy(state, 'corrupted-servitor', tile));
    }
  }
  if (plan.attackTarget === null) {
    if (consumeRearm(after)) return { state, events };
    const tiles = screamConeTiles(
      state.board,
      after.pos,
      facingFromDelta(state.player.pos.x - after.pos.x, state.player.pos.y - after.pos.y),
    );
    state.pendingTelegraph = { tiles: [...tiles], pattern: 'scream', owner: 'cantor' };
    events.push({ type: 'telegraph', tiles: [...tiles], pattern: 'scream' });
  }
  return { state, events };
}

function markTarget(state: CombatState, _enemy: Fighter): CombatEvent[] {
  if (state.player.hp <= 0 || hasRelicHook(state.relics, 'markedImmune')) return [];
  applyStatus(state.player, 'marked', 1);
  return [{ type: 'status', unitId: 'player', status: 'marked' }];
}

export function overwatchReaction(
  state: CombatState,
  enemy: Fighter,
  startedAdjacent: boolean,
  moved: boolean,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  if (
    !moved
    || startedAdjacent
    || !state.overwatchArmed
    || state.player.hp <= 0
    || enemy.hp <= 0
    || chebyshev(enemy.pos, state.player.pos) !== 1
  ) {
    return { state, events: [] };
  }
  const reaction = resolveAttack(state, state.player, enemy, OVERWATCH_DAMAGE, rng);
  reaction.state.overwatchArmed = false;
  const strike = reaction.events.find(
    (event): event is Extract<CombatEvent, { type: 'attack' }> => event.type === 'attack',
  );
  if (strike) strike.strike = 'overwatch';
  return reaction;
}

function runEnemyActivation(
  cur: CombatState,
  enemy: Fighter,
  plan: EnemyPlan,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  if (plan.attackTarget) {
    applyHazardTick(state, enemy, events, rng);
    if (enemy.hp > 0) {
      const marked = MARKERLIGHT_TYPES.has(enemy.typeId)
        ? statusStacks(state.player, 'marked')
        : 0;
      const rust = weakenCount(enemy);
      const damage = enemyStrikeDamage(state, enemy, marked);
      takeBrand(state, enemy);
      if (marked > 0) removeStatus(state.player, 'marked');
      const memento = mementoArmed(enemy);
      if (memento) {
        removeStatus(enemy, 'marked');
        enemy.mementoSpent = true;
      }
      const result = resolveAttack(
        state,
        enemy,
        state.player,
        damage,
        rng,
        enemyStats(enemy.typeId).ignoresRearBonus === true ? { ignoreRear: true } : {},
      );
      state = result.state;
      const strike = result.events.find(
        (event): event is Extract<CombatEvent, { type: 'attack' }> =>
          event.type === 'attack' && event.attackerId === enemy.id,
      );
      if (strike) {
        Object.assign(strike, rustNotes(rust));
        if (memento) {
          strike.memento = DEATHMARK_CRITICAL;
          strike.nominal = strike.nominal ?? strike.damage;
        }
      }
      events.push(...result.events);
      events.push(...chaosOnHitStatus(state, enemy, strike !== undefined && strike.mirrored !== true));
      if (enemy.typeId === 'ork-nob') {
        const dealt = result.events.reduce(
          (sum, e) => e.type === 'attack' && e.attackerId === enemy.id ? sum + e.damage : sum,
          0,
        );
        const fresh = state.enemies.find((e) => e.id === enemy.id);
        if (fresh) fresh.woundsDealt = (fresh.woundsDealt ?? 0) + dealt;
      }
    }
  } else {
    const startedAdjacent = chebyshev(enemy.pos, state.player.pos) === 1;
    if (plan.movePath.length > 0) {
      const path = plan.movePath;
      const trail = gasTrailTiles(state, enemy, path);
      enemy.pos = path[path.length - 1]!;
      enemy.facing = facingFromDelta(state.player.pos.x - enemy.pos.x, state.player.pos.y - enemy.pos.y);
      events.push({ type: 'move', unitId: enemy.id, path });
      for (const tile of trail) {
        state.timedHazards.push({ tile, turnsLeft: GAS_CLOUD_TURNS });
        events.push({ type: 'hazardIgnite', tile });
      }
    }
    const reaction = overwatchReaction(state, enemy, startedAdjacent, plan.movePath.length > 0, rng);
    state = reaction.state;
    events.push(...reaction.events);
    const mover = state.enemies.find((e) => e.id === enemy.id);
    if (mover) applyHazardTick(state, mover, events, rng);
  }
  return { state, events };
}

function consumeRearm(enemy: Fighter): boolean {
  if ((enemy.rearmTurns ?? 0) <= 0) return false;
  enemy.rearmTurns = (enemy.rearmTurns ?? 0) - 1;
  return true;
}

function runCrisisSuitTurn(
  cur: CombatState,
  suit: Fighter,
  stasis: boolean,
  well: GravWell | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let state = cur;
  const pending = state.pendingTelegraph;
  const barrageStruck = pending !== null
    && pending.pattern === 'barrage'
    && pending.owner !== 'commander'
    && state.player.hp > 0
    && pending.tiles.includes(tileKey(state.player.pos.x, state.player.pos.y));
  if (barrageStruck) {
    const barrageRust = weakenCount(suit);
    const damage = Math.max(0, CRISIS_BARRAGE_DAMAGE + takeBrand(state, suit) - barrageRust);
    const wound = applyWound(state, state.player, damage, false, rng);
    events.push({
      type: 'damage',
      unitId: 'player',
      amount: wound.dealt,
      ...woundNotes(wound),
      ...rustNotes(barrageRust),
      killed: state.player.hp === 0,
      sourceId: suit.id,
    });
  }
  if (state.pendingTelegraph?.owner !== 'commander') state.pendingTelegraph = null;
  const suitRef = state.enemies.find((e) => e.id === suit.id);
  if (!suitRef || state.player.hp <= 0) return { state, events };
  if (barrageStruck) suitRef.rearmTurns = TELEGRAPH_REARM_TURNS;
  if (chebyshev(suitRef.pos, state.player.pos) >= CRISIS_BARRAGE_RANGE) {
    applyHazardTick(state, suitRef, events, rng);
    const live = state.enemies.find((e) => e.id === suit.id);
    if (live && !consumeRearm(live)) {
      const tiles = sweepTiles(
        state.board,
        state.player.pos,
        rng() < 0.5 ? 'row' : 'column',
        CRISIS_BARRAGE_WIDTH,
      );
      state.pendingTelegraph = { tiles: [...tiles], pattern: 'barrage' };
      events.push({ type: 'telegraph', tiles: [...tiles], pattern: 'barrage' });
    }
    return { state, events };
  }
  return runEnemyActivation(state, suitRef, planEnemy(state, suitRef, stasis, well), rng);
}

function telegraphEscapable(state: CombatState, tiles: string[]): boolean {
  const occupied = [...state.enemies.filter((e) => e.hp > 0), ...state.turrets].map((f) => f.pos);
  return reach(state.board, state.player.pos, MOVE_RANGE, occupied).some(
    (p) => !tiles.includes(tileKey(p.x, p.y)) && !isOccupied(state, p, 'player'),
  );
}

function runCommanderTurn(
  cur: CombatState,
  suit: Fighter,
  stasis: boolean,
  well: GravWell | null,
  rng: () => number,
): { state: CombatState; events: CombatEvent[] } {
  const plan = commanderPlan(cur, suit);
  const events: CombatEvent[] = [];
  let state = cur;
  if (!plan.plasmaStrike) applyHazardTick(state, suit, events, rng);
  if (suit.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  const reaction = overwatchReaction(
    state,
    suit,
    chebyshev(suit.pos, state.player.pos) === 1,
    plan.pattern === 'shift' && plan.shiftTo !== null,
    rng,
  );
  state = reaction.state;
  events.push(...reaction.events);
  if (suit.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  const weaken = weakenCount(suit);
  for (const attack of plan.attacks) {
    if (state.player.hp <= 0) break;
    const damage = Math.max(0, attack.damage + takeBrand(state, suit) - weaken);
    if (attack.kind === 'claw') {
      const attacker = state.enemies.find((e) => e.id === suit.id)!;
      attacker.facing = facingFromDelta(
        state.player.pos.x - attacker.pos.x,
        state.player.pos.y - attacker.pos.y,
      );
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'attack',
        attackerId: attacker.id,
        targetId: 'player',
        from: { ...attacker.pos },
        damage: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(weaken),
        rear: false,
        killed: state.player.hp === 0,
      });
      if (state.player.hp > 0) events.push(...reapPush(state, attacker));
    } else {
      const wound = applyWound(state, state.player, damage, false, rng);
      events.push({
        type: 'damage',
        unitId: 'player',
        amount: wound.dealt,
        ...woundNotes(wound),
        ...rustNotes(weaken),
        killed: state.player.hp === 0,
        sourceId: suit.id,
      });
    }
  }
  const ref = state.enemies.find((e) => e.id === suit.id);
  if (!ref || state.player.hp <= 0) {
    if (state.pendingTelegraph) state.pendingTelegraph = null;
    return { state, events };
  }
  if (plan.pattern === 'shift' && plan.shiftTo) {
    ref.pos = { ...plan.shiftTo };
    ref.facing = facingFromDelta(state.player.pos.x - ref.pos.x, state.player.pos.y - ref.pos.y);
    events.push({ type: 'move', unitId: ref.id, path: [{ ...plan.shiftTo }] });
  }
  if (plan.telegraphTiles.length > 0) {
    state.pendingTelegraph = {
      tiles: [...plan.telegraphTiles],
      pattern: plan.pattern === 'claw' ? 'claw' : 'cross',
      owner: 'commander',
      escapable: telegraphEscapable(state, plan.telegraphTiles),
    };
    events.push({
      type: 'telegraph',
      tiles: [...plan.telegraphTiles],
      pattern: plan.pattern === 'claw' ? 'claw' : 'cross',
    });
  } else {
    state.pendingTelegraph = null;
  }
  if (plan.pattern === 'plasma' || plan.pattern === 'claw'
    || (plan.pattern === 'cross' && suit.variant === 'supreme'
      && chebyshev(ref.pos, state.player.pos) < COMMANDER_CROSS_DISTANCE)) {
    ref.commanderVolleys = (ref.commanderVolleys ?? 0) + 1;
  }
  if (plan.plasmaStrike) {
    const acted = runEnemyActivation(state, ref, planEnemy(state, ref, stasis, well), rng);
    state = acted.state;
    events.push(...acted.events);
  }
  for (const summon of plan.escorts) {
    const fresh = state.enemies.find((e) => e.id === suit.id);
    if (!fresh) break;
    fresh.commanderReinforced = true;
    const unitId = `e${state.nextUnitId}`;
    state.nextUnitId += 1;
    state.enemies.push({
      id: unitId,
      typeId: summon.typeId,
      pos: { ...summon.pos },
      hp: ENEMY_TYPES[summon.typeId].maxHp,
      facing: facingFromDelta(state.player.pos.x - summon.pos.x, state.player.pos.y - summon.pos.y),
      armor: 0,
      statuses: [],
      reanimated: false,
    });
    events.push({ type: 'spawn', typeId: summon.typeId, unitId, pos: { ...summon.pos } });
  }
  return { state, events };
}

function stasised(stats: EnemyType, stasis: boolean): EnemyType {
  return stasis ? { ...stats, moveRange: Math.max(1, stats.moveRange - 1) } : stats;
}

function phaseShiftTurn(state: CombatState, enemy: Fighter): boolean {
  return enemy.affix === 'phase-shift'
    && (enemy.phaseLock ?? 0) <= 0
    && state.turnCount % PHASE_SHIFT_CADENCE === 0;
}

function phasedStats(stats: EnemyType, stasis: boolean, phasing: boolean): EnemyType {
  const base = stasised(stats, stasis);
  return phasing ? { ...base, phases: true } : base;
}

function planEnemy(cur: CombatState, enemy: Fighter, stasis: boolean, well: GravWell | null): EnemyPlan {
  if (hasStatus(enemy, 'scrambled')) return { movePath: [], attackTarget: null };
  const phasing = phaseShiftTurn(cur, enemy);
  const stats = phasedStats(enemyStats(enemy.typeId), stasis, phasing);
  const effectiveWell = phasing ? null : well;
  const dist = chebyshev(enemy.pos, cur.player.pos);
  if (stats.retreatBelowHp !== undefined && enemy.hp < stats.retreatBelowHp) {
    return { movePath: retreatPath(cur, enemy, stats, effectiveWell), attackTarget: null };
  }
  const trappedOutside = effectiveWell !== null && chebyshev(enemy.pos, effectiveWell.center) > GRAV_WELL_RADIUS;
  if (!trappedOutside && dist <= stats.attackRange && (stats.attackRange === 1 || losClear(cur.board, enemy.pos, cur.player.pos))) {
    return { movePath: [], attackTarget: cur.player.id };
  }
  return { movePath: approach(cur, enemy, stats, effectiveWell), attackTarget: null };
}

export function planEnemyTurn(state: CombatState, enemy: Fighter): EnemyPlan {
  const well = state.gravWell && state.gravWell.turnsLeft > 0 ? state.gravWell : null;
  const plan = plannerFor(enemy.typeId as EnemyTypeId).plan ?? planEnemy;
  return plan(state, enemy, state.stasisTurns > 0, well);
}

function gretchinPlan(cur: CombatState, enemy: Fighter, stasis: boolean, well: GravWell | null): EnemyPlan {
  if (hasStatus(enemy, 'scrambled')) return { movePath: [], attackTarget: null };
  const phasing = phaseShiftTurn(cur, enemy);
  if (orkBloodSpilled(cur)) {
    const stats = phasedStats(enemyStats('gretchin'), stasis, phasing);
    return { movePath: retreatPath(cur, enemy, stats, phasing ? null : well), attackTarget: null };
  }
  return planEnemy(cur, enemy, stasis, well);
}

function tombBladePlan(
  cur: CombatState,
  enemy: Fighter,
  stasis: boolean,
  well: GravWell | null,
): EnemyPlan {
  if (hasStatus(enemy, 'scrambled')) return { movePath: [], attackTarget: null };
  const phasing = phaseShiftTurn(cur, enemy);
  const stats = phasedStats(enemyStats(enemy.typeId), stasis, phasing);
  const flank = flankPath(cur, enemy, stats, phasing ? null : well);
  if (flank) return { movePath: flank, attackTarget: null };
  return planEnemy(cur, enemy, stasis, well);
}

function flankPath(
  cur: CombatState,
  enemy: Fighter,
  stats: EnemyType,
  well: GravWell | null,
): GridPos[] | null {
  if (well !== null) return null;
  const player = cur.player;
  if (chebyshev(enemy.pos, player.pos) <= stats.attackRange && isRear(enemy.pos, player)) return null;
  const cameFrom = new Map<string, GridPos | null>([[tileKey(enemy.pos.x, enemy.pos.y), null]]);
  let frontier: GridPos[] = [enemy.pos];
  for (let step = 0; step < stats.moveRange && frontier.length > 0; step++) {
    const next: GridPos[] = [];
    for (const p of frontier) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (!diagonalOpen((q) => !isBlocked(cur.board, q.x, q.y), p.x, p.y, dx, dy)) continue;
          const q = { x: p.x + dx, y: p.y + dy };
          const key = tileKey(q.x, q.y);
          if (cameFrom.has(key) || isBlocked(cur.board, q.x, q.y) || isOccupied(cur, q, enemy.id)) continue;
          cameFrom.set(key, p);
          if (chebyshev(q, player.pos) === 1 && isRear(q, player)) return flankCameFrom(cameFrom, q);
          next.push(q);
        }
      }
    }
    frontier = next;
  }
  return null;
}

function flankCameFrom(cameFrom: Map<string, GridPos | null>, end: GridPos): GridPos[] {
  const path: GridPos[] = [];
  let cursor: GridPos | null = end;
  while (cursor !== null) {
    path.unshift({ ...cursor });
    cursor = cameFrom.get(tileKey(cursor.x, cursor.y)) ?? null;
  }
  return path.slice(1);
}

function approach(cur: CombatState, enemy: Fighter, stats: EnemyType, well: GravWell | null): GridPos[] {
  const path: GridPos[] = [];
  let pos = enemy.pos;
  const outsideWell = () => well !== null && chebyshev(pos, well.center) > GRAV_WELL_RADIUS;
  for (let step = 0; step < stats.moveRange; step++) {
    if (!outsideWell() && inAttackPosition(cur, pos, stats)) break;
    const goal = outsideWell() ? well!.center : cur.player.pos;
    const candidate = greedyStep(cur, enemy.id, pos, goal, stats.phases === true, well);
    if (!candidate || (candidate.x === pos.x && candidate.y === pos.y)) break;
    path.push(candidate);
    pos = candidate;
  }
      while (
    path.length > 0
    && (isBlocked(cur.board, path[path.length - 1]!.x, path[path.length - 1]!.y)
      || (stats.leapsFriends === true && friendlyOccupied(cur, path[path.length - 1]!, enemy.id)))
  ) {
    path.pop();
  }
  return path;
}

function routeApproach(cur: CombatState, enemy: Fighter, stats: EnemyType): GridPos[] {
  const distance = routeDistance(cur, cur.player.pos);
  const path: GridPos[] = [];
  let pos = enemy.pos;
  for (let step = 0; step < stats.moveRange; step++) {
    if (inAttackPosition(cur, pos, stats)) break;
    const candidate = routeStep(cur, enemy.id, pos, distance);
    if (!candidate) break;
    path.push(candidate);
    pos = candidate;
  }
  return path;
}

function routeDistance(state: CombatState, from: GridPos): Map<string, number> {
  const distance = new Map([[tileKey(from.x, from.y), 0]]);
  let frontier: GridPos[] = [from];
  for (let dist = 1; frontier.length > 0; dist++) {
    const next: GridPos[] = [];
    for (const p of frontier) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const q = { x: p.x + dx, y: p.y + dy };
        const tile = state.board[q.y]?.[q.x];
        if (tile === undefined || tile === 'wall') continue;
        if (isHazardTile(state, q)) continue;
        const key = tileKey(q.x, q.y);
        if (distance.has(key)) continue;
        distance.set(key, dist);
        next.push(q);
      }
    }
    frontier = next;
  }
  return distance;
}

function routeStep(
  cur: CombatState,
  selfId: string,
  from: GridPos,
  distance: Map<string, number>,
): GridPos | null {
  let best: GridPos | null = null;
  let bestDist = distance.get(tileKey(from.x, from.y)) ?? Number.POSITIVE_INFINITY;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (!diagonalOpen((q) => !isBlocked(cur.board, q.x, q.y), from.x, from.y, dx, dy)) continue;
      const q = { x: from.x + dx, y: from.y + dy };
      if (isBlocked(cur.board, q.x, q.y) || isOccupied(cur, q, selfId)) continue;
      const dist = distance.get(tileKey(q.x, q.y));
      if (dist === undefined || dist >= bestDist) continue;
      best = q;
      bestDist = dist;
    }
  }
  return best;
}

function retreatPath(cur: CombatState, enemy: Fighter, stats: EnemyType, well: GravWell | null): GridPos[] {
  const path: GridPos[] = [];
  let pos = enemy.pos;
  for (let step = 0; step < stats.moveRange; step++) {
    const candidate = retreatStep(cur, enemy.id, pos, cur.player.pos, well);
    if (!candidate) break;
    path.push(candidate);
    pos = candidate;
  }
  return path;
}

function retreatStep(
  cur: CombatState,
  selfId: string,
  from: GridPos,
  playerPos: GridPos,
  well: GravWell | null,
): GridPos | null {
  const homeDist = chebyshev(from, playerPos);
  const passable = (p: GridPos) => !isBlocked(cur.board, p.x, p.y);
  let best: GridPos | null = null;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (!diagonalOpen(passable, from.x, from.y, dx, dy)) continue;
      const q = { x: from.x + dx, y: from.y + dy };
      if (!passable(q) || isOccupied(cur, q, selfId)) continue;
      if (well) {
        const dFrom = chebyshev(from, well.center);
        const dTo = chebyshev(q, well.center);
        if (dFrom <= GRAV_WELL_RADIUS && dTo > GRAV_WELL_RADIUS) continue;
        if (dFrom > GRAV_WELL_RADIUS && dTo > dFrom) continue;
      }
      if (chebyshev(q, playerPos) <= homeDist) continue;
      if (!best || fartherCandidate(best, q, playerPos) === q) best = q;
    }
  }
  return best;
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
  leaps = false,
): boolean {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const r = { x: q.x + dx, y: q.y + dy };
      const passable = phaseWalls
        ? cur.board[r.y]?.[r.x] !== undefined
        : !isBlocked(cur.board, r.x, r.y);
      if (!passable) continue;
      if (isOccupied(cur, r, selfId) && !(leaps && friendlyOccupied(cur, r, selfId))) continue;
      if (chebyshev(r, playerPos) < homeDist) return true;
    }
  }
  return false;
}

function friendlyOccupied(state: CombatState, pos: GridPos, selfId: string): boolean {
  return state.enemies.some(
    (e) => e.hp > 0 && e.id !== selfId && e.pos.x === pos.x && e.pos.y === pos.y,
  );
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

function greedyStep(
  cur: CombatState,
  selfId: string,
  from: GridPos,
  playerPos: GridPos,
  phaseWalls: boolean,
  well: GravWell | null = null,
): GridPos | null {
  const homeDist = chebyshev(from, playerPos);
  const passable = phaseWalls
    ? (p: GridPos) => cur.board[p.y]?.[p.x] !== undefined
    : (p: GridPos) => !isBlocked(cur.board, p.x, p.y);
  const leaps = enemyLeapsFriends(cur, selfId);
  let best: GridPos = { ...from };
  let bestOpens = false;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (!diagonalOpen(passable, from.x, from.y, dx, dy)) continue;
      const q = { x: from.x + dx, y: from.y + dy };
      if (!passable(q)) continue;
      if (isOccupied(cur, q, selfId) && !(leaps && friendlyOccupied(cur, q, selfId))) continue;
      if (selfBurningMover(cur, selfId) && burnsOccupant(cur, q)) continue;
      if (well) {
        const dFrom = chebyshev(from, well.center);
        const dTo = chebyshev(q, well.center);
        if (dFrom <= GRAV_WELL_RADIUS && dTo > GRAV_WELL_RADIUS) continue;
        if (dFrom > GRAV_WELL_RADIUS && dTo > dFrom) continue;
      }
      const opens = opensApproach(cur, selfId, q, playerPos, homeDist, phaseWalls, leaps);
      if (betterStep(best, bestOpens, q, opens, playerPos)) {
        best = q;
        bestOpens = opens;
      }
    }
  }
  return best;
}

function enemyLeapsFriends(state: CombatState, selfId: string): boolean {
  const enemy = state.enemies.find((e) => e.id === selfId);
  return enemy !== undefined && enemyStats(enemy.typeId).leapsFriends === true;
}

function selfBurningMover(state: CombatState, selfId: string): boolean {
  const enemy = state.enemies.find((e) => e.id === selfId);
  if (enemy === undefined) return false;
  const stats = enemyStats(enemy.typeId);
  return stats.attackRange > 1 && stats.hover !== true;
}

function burnsOccupant(state: CombatState, pos: GridPos): boolean {
  return isHazardTile(state, pos)
    || (tileAt(state.board, pos) === 'vent' && ventArmed(state.turnCount));
}

function betterCandidate(a: GridPos, b: GridPos, playerPos: GridPos): GridPos {
  const da = chebyshev(a, playerPos);
  const db = chebyshev(b, playerPos);
  if (da !== db) return da < db ? a : b;
  if (a.y !== b.y) return a.y < b.y ? a : b;
  return a.x < b.x ? a : b;
}

export function threatFor(state: CombatState, enemy: Fighter, holdGround = false): Set<string> {
  if (hasStatus(enemy, 'scrambled')) return new Set<string>();
  const stats = enemyStats(enemy.typeId);
  const retreatsUnconditionally = enemy.typeId === 'gretchin'
    ? orkBloodSpilled(state)
    : stats.retreatBelowHp !== undefined && enemy.hp < stats.retreatBelowHp;
  if (retreatsUnconditionally) return new Set<string>();
  const moveRange = state.stasisTurns > 0 ? Math.max(1, stats.moveRange - 1) : stats.moveRange;
  const allies = state.enemies
    .filter((e) => e.hp > 0 && e.id !== enemy.id)
    .map((e) => e.pos);
  const occupied: GridPos[] = [state.player.pos, ...allies];
  const leapThrough = stats.leapsFriends === true
    ? (p: GridPos) => allies.some((a) => a.x === p.x && a.y === p.y)
    : undefined;
  const phasing = phaseShiftTurn(state, enemy);
  const well = phasing ? null : state.gravWell && state.gravWell.turnsLeft > 0 ? state.gravWell : null;
  const trappedOutside = well !== null && chebyshev(enemy.pos, well.center) > GRAV_WELL_RADIUS;
  const moveCap = well === null
    ? Infinity
    : trappedOutside ? chebyshev(enemy.pos, well.center) : GRAV_WELL_RADIUS;
  const threat = new Set<string>();
  const destinations = holdGround
    ? [enemy.pos]
    : reach(
      state.board,
      enemy.pos,
      moveRange,
      occupied,
      stats.phases === true || phasing,
      leapThrough,
    ).filter((p) => well === null || chebyshev(p, well.center) <= moveCap);
  for (const source of destinations) {
    if (trappedOutside && source.x === enemy.pos.x && source.y === enemy.pos.y) continue;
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

export function computeThreatCounts(
  state: CombatState,
  enemies: readonly Fighter[] = state.enemies,
  holdGround = false,
): Map<string, number> {
  const strikes = new Map<string, number>();
  const markerlit = new Set<string>();
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const damage = enemyStrikeDamage(state, enemy);
    if (damage <= 0) continue;
    for (const key of threatFor(state, enemy, holdGround)) {
      strikes.set(key, (strikes.get(key) ?? 0) + damage);
      if (MARKERLIGHT_TYPES.has(enemy.typeId)) markerlit.add(key);
    }
  }
  const marked = statusStacks(state.player, 'marked');
  if (marked > 0) {
    for (const key of markerlit) {
      strikes.set(key, (strikes.get(key) ?? 0) + marked);
    }
  }
  for (const echo of state.pendingEchoes) {
    for (const key of echo.tiles) {
      strikes.set(key, (strikes.get(key) ?? 0) + ECHO_DAMAGE);
    }
  }
  const counts = new Map<string, number>();
  for (const [key, damage] of strikes) {
    counts.set(key, Math.max(0, damage - state.player.armor));
  }
  for (const key of armedVentTiles(state)) {
    counts.set(key, (counts.get(key) ?? 0) + VENT_DAMAGE);
  }
  for (const hazard of state.timedHazards) {
    counts.set(hazard.tile, (counts.get(hazard.tile) ?? 0) + HAZARD_DAMAGE);
  }
  return counts;
}

export function computeAllThreat(state: CombatState): Set<string> {
  return new Set(computeThreatCounts(state).keys());
}
