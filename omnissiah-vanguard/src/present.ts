import { enemyMaxHp, facingFromDelta, fighterName, playerMaxHp, type CombatEvent, type CombatState, type Fighter } from './combat';
import { affixPips } from './affixes';
import type { CueId } from './audio';
import { ENEMY_TYPES, type EnemyTypeId } from './enemies';
import { facingOctantToDeg, octantDeg } from './priest3d';
import { BONE, BRASS, DEEP_RED, NEAR_BLACK, SIGNAL_GREEN, STEEL_LIGHT } from './palette';
import { PRIEST_FOOT_OFFSET, statusPipViews, TURRET_FOOT_OFFSET, tileFoot, type FloaterView, type GlowView, type ProjectileView, type UnitView } from './render';
import type { GridPos, ScreenPos } from './projection';
import type { TileKind } from './board';
import type { Facing, UnitTypeId } from './units';
import { sentinelMaxHp } from './boss';

export const PLAYER_STEP_SECONDS = 0.18;
const ENEMY_STEP_SECONDS = 0.15;
const REST_FACE_DELAY_SECONDS = 1.2;
const REST_PIVOT_STEP_SECONDS = 0.07;
const PUSH_SECONDS = 0.15;
const STRIKE_SECONDS = 0.2;
const DAMAGE_HOLD_SECONDS = 0.35;
const PROJECTILE_SECONDS = 0.15;
const HIT_FLASH_SECONDS = 0.1;
const CAST_SECONDS = 0.5;
const FADE_SECONDS = 0.2;
const REASSEMBLE_SECONDS = 0.3;
const GLOW_SECONDS = 0.3;
const RING_SECONDS = 0.25;
const FLOAT_SECONDS = 0.8;
const FLOAT_STAGGER_PX = 14;
const LUNGE_PX = 6;
const FLOAT_LIFT = 30;
const MUZZLE_LIFT = 40;
const IMPACT_LIFT = 12;
const PAN_SECONDS = 1;

export interface EffectsView {
  floaters: FloaterView[];
  projectile: ProjectileView | null;
  ring: { grid: GridPos; age: number } | null;
  glows: GlowView[];
}

export function nextFloaterPos(pos: ScreenPos, existing: FloaterView[]): ScreenPos {
  const crowd = existing.filter(
    (f) => Math.abs(f.pos.x - pos.x) < 20 && Math.abs(f.pos.y - pos.y) < 20,
  ).length;
  return { x: pos.x + crowd * FLOAT_STAGGER_PX, y: pos.y };
}

export interface WalkCross {
  tile: GridPos;
  onCross: () => void;
}

export interface PlayOptions {
  projectile?: boolean;
  ring?: boolean;
  priestGlowColor?: string;
  cross?: WalkCross;
}

interface Anim {
  typeId: UnitTypeId;
  grid: GridPos;
  facing: Facing;
  facingDeg: number;
  hpRatio: number;
  elite: boolean;
  awakened: boolean;
  phase: number;
  moving: boolean;
  flashTimer: number;
  castTimer: number;
  alpha: number;
  fading: boolean;
  birth: boolean;
  lunge: ScreenPos;
  walk: {
    path: GridPos[];
    origin: GridPos;
    index: number;
    steps: number;
    timer: number;
    stepTime: number;
    board: TileKind[][] | null;
    crossIndex: number;
    onCross: (() => void) | null;
  } | null;
}

interface StrikeInit {
  dir: ScreenPos;
  targetFoot: ScreenPos;
}

type Seg =
  | { kind: 'walk'; anim: Anim }
  | {
      kind: 'strike';
      anim: Anim;
      targetAnim: Anim;
      targetId: string;
      damage: number;
      absorbed?: number;
      killed: boolean;
      shot: boolean;
      timer: number;
      hit: boolean;
      init: StrikeInit | null;
    }
  | { kind: 'damage'; anim: Anim; unitId: string; amount: number; absorbed?: number; killed: boolean; timer: number; hit: boolean }
  | { kind: 'repair'; anim: Anim; unitId: string; amount: number; timer: number; applied: boolean }
  | { kind: 'spawn'; unitId: string; reassemble: boolean; puff: boolean; timer: number; seconds: number }
  | { kind: 'pause'; timer: number; duration: number }
  | { kind: 'pan'; delta: ScreenPos; timer: number; duration: number };

  export function surveyLabel(fighter: Fighter | null | undefined, typeId: EnemyTypeId): string {
    const name = fighter ? fighterName(fighter) : ENEMY_TYPES[typeId].name;
    if (!fighter) return name;
  return `${name} ${fighter.hp}/${enemyMaxHp(typeId, fighter.elite === true)}`;
}

function maxHpOf(state: CombatState, fighter: Fighter): number {
  if (fighter.id === 'player') return playerMaxHp(state);
  if (fighter.reprise === true) return sentinelMaxHp(fighter);
  return enemyMaxHp(fighter.typeId as EnemyTypeId, fighter.elite === true);
}

function footOf(board: TileKind[][], anim: Anim): ScreenPos {
  const offset = anim.typeId === 'techpriest'
    ? PRIEST_FOOT_OFFSET
    : anim.typeId === 'turret'
      ? TURRET_FOOT_OFFSET
      : ENEMY_TYPES[anim.typeId as EnemyTypeId].footOffset;
  const walk = anim.walk;
  if (walk && walk.index < walk.path.length) {
    const from = walk.index === 0 ? walk.origin : walk.path[walk.index - 1]!;
    const to = walk.path[walk.index]!;
    const t = Math.min(1, walk.timer / walk.stepTime);
    const walkBoard = walk.board ?? board;
    const a = tileFoot(walkBoard, from, offset);
    const b = tileFoot(walkBoard, to, offset);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
  return tileFoot(board, anim.grid, offset);
}

function makeWalk(
  anim: Anim,
  path: GridPos[],
  stepTime: number,
  cross: WalkCross | null,
): Anim['walk'] {
  const crossIndex = cross === null
    ? -1
    : path.findIndex((p) => p.x === cross.tile.x && p.y === cross.tile.y);
  return {
    path: path.map((p) => ({ ...p })),
    origin: { ...anim.grid },
    index: 0,
    steps: 0,
    timer: 0,
    stepTime,
    board: null,
    crossIndex,
    onCross: crossIndex === -1 ? null : cross!.onCross,
  };
}

export class Presenter {
  private anims = new Map<string, Anim>();
  private segs: Seg[] = [];
  private floaters: FloaterView[] = [];
  private projectile: ProjectileView | null = null;
  private glows: GlowView[] = [];
  private ring: { grid: GridPos; age: number } | null = null;
  private time = 0;
  private finalHp = new Map<string, number>();
  private deathCued = new Set<string>();
  private onDone: (() => void) | null = null;
  private restFacing: Facing | null = null;
  private restTimer = 0;
  private restPivot: { steps: number[]; timer: number } | null = null;
  onCue: (cue: CueId) => void = () => {};

  get busy(): boolean {
    return this.segs.length > 0;
  }

  reset(state: CombatState): void {
    this.anims.clear();
    this.segs = [];
    this.floaters = [];
    this.projectile = null;
    this.glows = [];
    this.ring = null;
    this.onDone = null;
    this.deathCued.clear();
    this.snap(state);
  }

  snap(state: CombatState): void {
    this.syncTurrets(state);
    for (const fighter of [state.player, ...state.enemies]) {
      const existing = this.anims.get(fighter.id);
      const typeId: UnitTypeId = fighter.id === 'player' ? 'techpriest' : fighter.typeId;
      if (existing) {
        existing.grid = { ...fighter.pos };
        this.setFacing(existing, fighter.facing);
        existing.hpRatio = fighter.hp / maxHpOf(state, fighter);
        existing.elite = fighter.elite === true;
        existing.awakened = fighter.awakened === true;
        existing.moving = false;
        existing.walk = null;
        existing.lunge = { x: 0, y: 0 };
      } else {
        this.anims.set(fighter.id, {
          typeId,
          grid: { ...fighter.pos },
          facing: fighter.facing,
          facingDeg: facingOctantToDeg(fighter.facing),
          hpRatio: fighter.hp / maxHpOf(state, fighter),
          elite: fighter.elite === true,
          awakened: fighter.awakened === true,
          phase: Math.random(),
          moving: false,
          flashTimer: 0,
          castTimer: 0,
          alpha: 1,
          fading: false,
          birth: false,
          lunge: { x: 0, y: 0 },
          walk: null,
        });
      }
    }
  }

  mergeFight(state: CombatState): void {
    this.finalHp = new Map(
      [state.player, ...state.enemies].map((f) => [f.id, f.hp / maxHpOf(state, f)]),
    );
    this.syncTurrets(state);
    for (const fighter of state.enemies) {
      if (this.anims.has(fighter.id)) continue;
      this.anims.set(fighter.id, {
        typeId: fighter.typeId,
        grid: { ...fighter.pos },
        facing: fighter.facing,
        facingDeg: facingOctantToDeg(fighter.facing),
        hpRatio: fighter.hp / maxHpOf(state, fighter),
        elite: fighter.elite === true,
        awakened: fighter.awakened === true,
        phase: Math.random(),
        moving: false,
        flashTimer: 0,
        castTimer: 0,
        alpha: 1,
        fading: false,
        birth: false,
        lunge: { x: 0, y: 0 },
        walk: null,
      });
    }
  }

  play(events: CombatEvent[], final: CombatState, opts: PlayOptions, onDone: () => void): void {
    this.onDone = onDone;
    this.finalHp = new Map(
      [final.player, ...final.enemies].map((f) => [f.id, f.hp / maxHpOf(final, f)]),
    );
    this.syncTurrets(final);
    const segs: Seg[] = [];
    if (opts.priestGlowColor) {
      this.addGlow('player', opts.priestGlowColor);
      segs.push({ kind: 'pause', timer: 0, duration: GLOW_SECONDS });
    }
    if (opts.ring) {
      this.ring = { grid: { ...final.player.pos }, age: 0 };
    }
    for (const event of events) {
      if (event.type === 'move') {
        const anim = this.anims.get(event.unitId);
        if (!anim || event.path.length === 0) continue;
        this.faceToward(anim, event.path[0]!);
        const cross = event.unitId === 'player' && opts.cross ? opts.cross : null;
        anim.walk = makeWalk(anim, event.path, event.unitId === 'player' ? PLAYER_STEP_SECONDS : ENEMY_STEP_SECONDS, cross);
        anim.moving = true;
        segs.push({ kind: 'walk', anim });
      } else if (event.type === 'attack') {
        const attacker = this.anims.get(event.attackerId);
        const target = this.anims.get(event.targetId);
        if (!attacker || !target) continue;
        segs.push({
          kind: 'strike',
          anim: attacker,
          targetAnim: target,
          targetId: event.targetId,
          damage: event.damage,
          absorbed: event.absorbed,
          killed: event.killed,
          shot: opts.projectile === true || attacker.typeId === 'turret',
          timer: 0,
          hit: false,
          init: null,
        });
      } else if (event.type === 'summon') {
        this.glows.push({ grid: { ...event.pos }, color: BRASS, age: 0 });
      } else if (event.type === 'damage') {
        const anim = this.anims.get(event.unitId);
        if (!anim) continue;
        segs.push({
          kind: 'damage',
          anim,
          unitId: event.unitId,
          amount: event.amount,
          absorbed: event.absorbed,
          killed: event.killed,
          timer: 0,
          hit: false,
        });
      } else if (event.type === 'spawn' || event.type === 'reassemble') {
        const fighter = final.enemies.find((f) => f.id === event.unitId);
        if (!fighter) continue;
        this.anims.set(event.unitId, {
          typeId: fighter.typeId,
          grid: { ...event.pos },
          facing: fighter.facing,
          facingDeg: facingOctantToDeg(fighter.facing),
          hpRatio: event.type === 'reassemble'
            ? (this.finalHp.get(event.unitId) ?? fighter.hp / maxHpOf(final, fighter))
            : 1,
          elite: fighter.elite === true,
          awakened: fighter.awakened === true,
          phase: 0,
          moving: false,
          flashTimer: 0,
          castTimer: 0,
          alpha: 0,
          fading: false,
          birth: false,
          lunge: { x: 0, y: 0 },
          walk: null,
        });
        segs.push({
          kind: 'spawn',
          unitId: event.unitId,
          reassemble: event.type === 'reassemble',
          puff: false,
          timer: 0,
          seconds: event.type === 'reassemble' ? REASSEMBLE_SECONDS : FADE_SECONDS,
        });
      } else if (event.type === 'boardMutate') {
        for (const key of event.tiles) {
          const [xs, ys] = key.split(',');
          this.glows.push({ grid: { x: Number(xs), y: Number(ys) }, color: DEEP_RED, age: 0 });
        }
      } else if (event.type === 'hazardIgnite') {
        const [xs, ys] = event.tile.split(',');
        this.glows.push({ grid: { x: Number(xs), y: Number(ys) }, color: SIGNAL_GREEN, age: 0 });
        this.onCue('ignite');
      } else if (event.type === 'push') {
        this.onCue('pushShove');
        const anim = this.anims.get(event.unitId);
        if (!anim) continue;
        this.faceToward(anim, event.to);
        anim.walk = makeWalk(anim, [{ ...event.to }], PUSH_SECONDS, null);
        anim.moving = true;
        segs.push({ kind: 'walk', anim });
      } else if (event.type === 'repair') {
        const anim = this.anims.get(event.unitId);
        if (!anim) continue;
        segs.push({ kind: 'repair', anim, unitId: event.unitId, amount: event.amount, timer: 0, applied: false });
      }
    }
    this.segs = segs;
    if (this.segs.length === 0) {
      const done = this.onDone;
      this.onDone = null;
      done?.();
    }
  }

  update(dt: number, board: TileKind[][]): void {
    this.time += dt;
    for (const anim of this.anims.values()) {
      if (anim.flashTimer > 0) anim.flashTimer = Math.max(0, anim.flashTimer - dt);
      if (anim.castTimer > 0) anim.castTimer = Math.max(0, anim.castTimer - dt);
      if (anim.fading) {
        anim.alpha = Math.max(0, anim.alpha - dt / FADE_SECONDS);
      } else if (anim.birth) {
        anim.alpha = Math.min(1, anim.alpha + dt / FADE_SECONDS);
        if (anim.alpha >= 1) anim.birth = false;
      } else if (!anim.walk) {
        anim.phase = (anim.phase + dt * 0.6) % 1;
      }
    }
    for (const [id, anim] of this.anims) {
      if (anim.fading && anim.alpha <= 0) this.anims.delete(id);
    }
    this.floaters = this.floaters.filter((f) => (f.age += dt / FLOAT_SECONDS) < 1);
    if (this.projectile) {
      this.projectile.t += dt / PROJECTILE_SECONDS;
      if (this.projectile.t >= 1) this.projectile = null;
    }
    this.glows = this.glows.filter((g) => (g.age += dt / GLOW_SECONDS) < 1);
    if (this.ring && (this.ring.age += dt / RING_SECONDS) >= 1) this.ring = null;
    if (this.segs.length > 0) this.advanceSegs(dt, board);
    this.updateRest(dt);
  }

  private updateRest(dt: number): void {
    const anim = this.anims.get('player');
    if (this.restFacing === null || anim === undefined || anim.walk !== null
      || anim.castTimer > 0 || this.segs.length > 0) {
      this.restPivot = null;
      this.restTimer = 0;
      return;
    }
    if (this.restPivot !== null) {
      this.restPivot.timer += dt;
      while (this.restPivot.timer >= REST_PIVOT_STEP_SECONDS && this.restPivot.steps.length > 0) {
        this.restPivot.timer -= REST_PIVOT_STEP_SECONDS;
        anim.facingDeg = (anim.facingDeg + this.restPivot.steps.shift()! + 360) % 360;
      }
      if (this.restPivot.steps.length === 0) {
        this.restPivot = null;
        this.restTimer = 0;
      }
      return;
    }
    this.restTimer += dt;
    const target = facingOctantToDeg(this.restFacing);
    if (this.restTimer >= REST_FACE_DELAY_SECONDS && anim.facingDeg !== target) {
      const delta = (target - anim.facingDeg + 540) % 360 - 180;
      const step = delta > 0 ? 45 : -45;
      const steps: number[] = [];
      for (let left = Math.abs(delta); left > 0; left -= 45) steps.push(step);
      this.restPivot = { steps, timer: 0 };
    }
  }

  unitViews(state: CombatState, scanned: boolean): UnitView[] {
    const live = new Set([
      state.player.id,
      ...state.enemies.map((e) => e.id),
      ...state.turrets.map((t) => t.id),
    ]);
    for (const [id, anim] of this.anims) {
      if (!live.has(id) && !(anim.fading && anim.alpha > 0)) this.anims.delete(id);
    }
    for (const fighter of state.enemies) {
      if (fighter.reassembling === true && fighter.hp <= 0 && (fighter.reassemblyTurns ?? 0) >= 0) {
        this.ensureReassemblyAnim(fighter);
      }
    }
    const views: UnitView[] = [];
    for (const [id, anim] of this.anims) {
      if (anim.typeId === 'turret') continue;
      const foot = footOf(state.board, anim);
      const fighter = state.enemies.find((f) => f.id === id);
      views.push({
        id,
        typeId: anim.typeId,
        grid: { ...anim.grid },
        foot: { x: foot.x + anim.lunge.x, y: foot.y + anim.lunge.y },
        facing: anim.facing,
        facingDeg: anim.facingDeg,
        phase: anim.typeId === 'techpriest'
          ? anim.phase
          : (this.time * 0.5 + anim.grid.x * 0.37 + anim.grid.y * 0.53) % 1,
        moving: anim.moving,
        hpRatio: anim.hpRatio,
        label: scanned && anim.typeId !== 'techpriest'
          ? surveyLabel(fighter, anim.typeId as EnemyTypeId)
          : null,
        showHpBar: anim.typeId !== 'techpriest',
        elite: anim.elite,
        awakened: anim.awakened,
        flash: anim.flashTimer / HIT_FLASH_SECONDS,
        cast: anim.typeId === 'techpriest' && anim.castTimer > 0
          ? Math.min(1, anim.castTimer / CAST_SECONDS)
          : 0,
        alpha: anim.alpha,
        tint: state.stasisTurns > 0 && anim.typeId !== 'techpriest' ? 1 : undefined,
        pips: fighter ? [...statusPipViews(fighter.statuses), ...affixPips(fighter)] : [],
        reassembly: fighter !== undefined
          && fighter.reassembling === true
          && fighter.hp <= 0
          && (fighter.reassemblyTurns ?? 0) >= 0
          ? fighter.reassemblyTurns ?? 0
          : null,
      });
    }
    return views;
  }

  playIntro(targetId: string, board: TileKind[][], onDone: () => void): void {
    this.onDone = onDone;
    const priest = this.anims.get('player');
    const boss = this.anims.get(targetId);
    if (!priest || !boss) {
      const done = this.onDone;
      this.onDone = null;
      done?.();
      return;
    }
    const from = footOf(board, priest);
    const to = footOf(board, boss);
    this.segs = [{ kind: 'pan', delta: { x: from.x - to.x, y: from.y - to.y }, timer: 0, duration: PAN_SECONDS }];
  }

  cameraPan(): ScreenPos {
    for (const seg of this.segs) {
      if (seg.kind !== 'pan') continue;
      const ease = Math.sin(Math.PI * Math.min(1, seg.timer / seg.duration));
      return { x: seg.delta.x * ease, y: seg.delta.y * ease };
    }
    return { x: 0, y: 0};
  }

  playerFoot(board: TileKind[][]): ScreenPos | null {
    const anim = this.anims.get('player');
    return anim ? footOf(board, anim) : null;
  }

  skipPan(): void {
    const seg = this.segs.find((s): s is Extract<Seg, { kind: 'pan' }> => s.kind === 'pan');
    if (seg) seg.timer = seg.duration;
  }

  private ensureReassemblyAnim(fighter: Fighter): void {
    if (this.anims.has(fighter.id)) return;
    this.anims.set(fighter.id, {
      typeId: fighter.typeId,
      grid: { ...fighter.pos },
      facing: fighter.facing,
      facingDeg: facingOctantToDeg(fighter.facing),
      hpRatio: 0,
      elite: fighter.elite === true,
      awakened: fighter.awakened === true,
      phase: 0,
      moving: false,
      flashTimer: 0,
      castTimer: 0,
      alpha: 0,
      fading: false,
      birth: false,
      lunge: { x: 0, y: 0 },
      walk: null,
    });
  }

  effects(): EffectsView {
    return { floaters: this.floaters, projectile: this.projectile, ring: this.ring, glows: this.glows };
  }

  playerGrid(): GridPos | null {
    return this.anims.get('player')?.grid ?? null;
  }

  notifyPriestCast(): void {
    const anim = this.anims.get('player');
    if (!anim) return;
    anim.castTimer = CAST_SECONDS;
  }

  setRestFacing(facing: Facing | null): void {
    if (this.restFacing === facing) return;
    this.restFacing = facing;
    this.restTimer = 0;
    this.restPivot = null;
  }

  snapFacing(facing: Facing): void {
    const anim = this.anims.get('player');
    if (!anim) return;
    this.setFacing(anim, facing);
  }

  private setFacing(anim: Anim, facing: Facing): void {
    anim.facing = facing;
    anim.facingDeg = facingOctantToDeg(facing);
  }

  private addGlow(unitId: string, color: string): void {
    const anim = this.anims.get(unitId);
    if (!anim) return;
    this.glows.push({ grid: { ...anim.grid }, color, age: 0 });
  }

  private addFloater(pos: ScreenPos, text: string, onPlayer: boolean, mirrored = false, color: string | null = null): void {
    this.floaters.push({
      pos: nextFloaterPos(pos, this.floaters),
      text,
      color: color ?? (mirrored ? STEEL_LIGHT : onPlayer ? DEEP_RED : BONE),
      outline: onPlayer ? BONE : NEAR_BLACK,
      age: 0,
    });
  }

  private syncTurrets(state: CombatState): void {
    const live = new Set(state.turrets.map((t) => t.id));
    for (const turret of state.turrets) {
      const existing = this.anims.get(turret.id);
      if (existing) {
        existing.grid = { ...turret.pos };
        continue;
      }
      this.anims.set(turret.id, {
        typeId: 'turret',
        grid: { ...turret.pos },
        facing: 0,
        facingDeg: facingOctantToDeg(0),
        hpRatio: 1,
        elite: false,
        awakened: false,
        phase: 0,
        moving: false,
        flashTimer: 0,
        castTimer: 0,
        alpha: 1,
        fading: false,
        birth: false,
        lunge: { x: 0, y: 0 },
        walk: null,
      });
    }
    for (const id of [...this.anims.keys()]) {
      if (id.startsWith('turret-') && !live.has(id)) this.anims.delete(id);
    }
  }

  private faceToward(anim: Anim, to: GridPos): void {
    anim.facingDeg = octantDeg(to.x - anim.grid.x, to.y - anim.grid.y, anim.facingDeg);
  }

  private advanceWalk(anim: Anim, dt: number): void {
    const walk = anim.walk;
    if (!walk) return;
    walk.timer += dt;
    while (walk.timer >= walk.stepTime && walk.index < walk.path.length) {
      walk.timer -= walk.stepTime;
      const to = walk.path[walk.index]!;
      this.setFacing(anim, facingFromDelta(to.x - anim.grid.x, to.y - anim.grid.y));
      anim.grid = to;
      walk.index += 1;
      walk.steps += 1;
      if (walk.steps % 2 === 1) this.onCue('servoClick');
      if (walk.index < walk.path.length) this.faceToward(anim, walk.path[walk.index]!);
    }
    if (walk.onCross !== null && walk.index >= walk.crossIndex) {
      const onCross = walk.onCross;
      walk.onCross = null;
      onCross();
    }
    if (walk.index >= walk.path.length) {
      anim.moving = false;
      anim.walk = null;
      anim.phase = 0;
    } else {
      anim.phase = walk.timer / walk.stepTime;
    }
  }

  private initStrike(seg: Extract<Seg, { kind: 'strike' }>, board: TileKind[][]): void {
    const attackerFoot = footOf(board, seg.anim);
    const targetFoot = footOf(board, seg.targetAnim);
    const dx = targetFoot.x - attackerFoot.x;
    const dy = targetFoot.y - attackerFoot.y;
    const len = Math.hypot(dx, dy) || 1;
    seg.init = { dir: { x: (dx / len) * LUNGE_PX, y: (dy / len) * LUNGE_PX }, targetFoot };
    this.setFacing(seg.anim, facingFromDelta(
      seg.targetAnim.grid.x - seg.anim.grid.x,
      seg.targetAnim.grid.y - seg.anim.grid.y,
    ));
    if (seg.shot) {
      this.projectile = {
        from: { x: attackerFoot.x, y: attackerFoot.y - MUZZLE_LIFT },
        to: { x: targetFoot.x, y: targetFoot.y - IMPACT_LIFT },
        t: 0,
      };
      this.onCue('lasZap');
    } else if (seg.anim.typeId === 'immortal') {
      this.onCue('gaussShot');
    } else if (seg.anim.typeId !== 'techpriest') {
      this.onCue('enemyStrike');
    }
  }

  private applyHit(seg: Extract<Seg, { kind: 'strike' }>): void {
    seg.hit = true;
    const target = seg.targetAnim;
    const onPlayer = seg.targetId === 'player';
    const shielded = onPlayer && (seg.absorbed ?? 0) > 0;
    const mirrored = onPlayer && seg.damage === 0 && !shielded;
    const label = shielded && seg.damage === 0 ? 'ABSORBED' : mirrored ? 'MIRRORED' : String(seg.damage);
    if (onPlayer) this.onCue(mirrored || shielded ? 'veilBlock' : 'hitThud');
    if (onPlayer) {
      this.addGlow('player', mirrored || shielded ? STEEL_LIGHT : BONE);
    } else {
      target.flashTimer = HIT_FLASH_SECONDS;
    }
    target.hpRatio = this.finalHp.get(seg.targetId) ?? 0;
    this.addFloater(
      { x: seg.init!.targetFoot.x, y: seg.init!.targetFoot.y - FLOAT_LIFT },
      label,
      onPlayer,
      mirrored,
    );
    if (seg.killed && !onPlayer) {
      target.fading = true;
      this.cueDeath(seg.targetId, target.typeId);
    }
  }

  private applyDamage(seg: Extract<Seg, { kind: 'damage' }>, board: TileKind[][]): void {
    const anim = seg.anim;
    const onPlayer = seg.unitId === 'player';
    const shielded = onPlayer && (seg.absorbed ?? 0) > 0;
    const mirrored = onPlayer && seg.amount === 0 && !shielded;
    const label = shielded && seg.amount === 0 ? 'ABSORBED' : mirrored ? 'MIRRORED' : String(seg.amount);
    if (onPlayer) this.onCue(mirrored || shielded ? 'veilBlock' : 'hitThud');
    if (onPlayer) {
      this.addGlow('player', mirrored || shielded ? STEEL_LIGHT : BONE);
    } else {
      anim.flashTimer = HIT_FLASH_SECONDS;
    }
    anim.hpRatio = this.finalHp.get(seg.unitId) ?? anim.hpRatio;
    const foot = footOf(board, anim);
    this.addFloater(
      { x: foot.x, y: foot.y - FLOAT_LIFT },
      label,
      onPlayer,
      mirrored,
    );
    if (seg.killed && !onPlayer) {
      anim.fading = true;
      this.cueDeath(seg.unitId, anim.typeId);
    }
  }

  private cueDeath(unitId: string, typeId: UnitTypeId): void {
    if (typeId === 'scarab' || typeId === 'scarab-half') return;
    if (this.deathCued.has(unitId)) return;
    this.deathCued.add(unitId);
    this.onCue('enemyDeath');
  }

  private advanceSegs(dt: number, board: TileKind[][]): void {
    const seg = this.segs[0]!;
    if (seg.kind === 'walk') {
      if (!seg.anim.walk) this.segs.shift();
      else {
        if (seg.anim.walk.board === null) seg.anim.walk.board = board;
        this.advanceWalk(seg.anim, dt);
      }
    } else if (seg.kind === 'strike') {
      if (!seg.init) this.initStrike(seg, board);
      seg.timer += dt;
      if (!seg.shot) {
        const t = Math.min(1, seg.timer / STRIKE_SECONDS);
        const swing = Math.sin(Math.PI * t);
        seg.anim.lunge = { x: seg.init!.dir.x * swing, y: seg.init!.dir.y * swing };
        if (!seg.hit && t >= 0.5) this.applyHit(seg);
      } else if (!seg.hit && seg.timer >= PROJECTILE_SECONDS) {
        this.applyHit(seg);
      }
      const base = seg.shot ? PROJECTILE_SECONDS + 0.1 : STRIKE_SECONDS;
      if (seg.timer >= base + (seg.killed ? FADE_SECONDS : 0)) {
        seg.anim.lunge = { x: 0, y: 0 };
        this.segs.shift();
      }
    } else if (seg.kind === 'damage') {
      seg.timer += dt;
      if (!seg.hit) {
        seg.hit = true;
        this.applyDamage(seg, board);
      }
      const hold = seg.killed && seg.unitId !== 'player' ? FADE_SECONDS : DAMAGE_HOLD_SECONDS;
      if (seg.timer >= hold) this.segs.shift();
    } else if (seg.kind === 'repair') {
      seg.timer += dt;
      if (!seg.applied) {
        seg.applied = true;
        seg.anim.hpRatio = this.finalHp.get(seg.unitId) ?? seg.anim.hpRatio;
        const foot = footOf(board, seg.anim);
        this.addFloater({ x: foot.x, y: foot.y - FLOAT_LIFT }, `+${seg.amount}`, false, false, SIGNAL_GREEN);
      }
      if (seg.timer >= DAMAGE_HOLD_SECONDS) this.segs.shift();
    } else if (seg.kind === 'spawn') {
      seg.timer += dt;
      if (!seg.puff) {
        seg.puff = true;
        this.onCue(seg.reassemble ? 'resurrect' : 'scarabChitter');
        const anim = this.anims.get(seg.unitId);
        if (anim) anim.birth = true;
        const grid = anim ? anim.grid : null;
        if (grid) this.glows.push({ grid: { ...grid }, color: SIGNAL_GREEN, age: 0 });
      }
      if (seg.timer >= seg.seconds) this.segs.shift();
    } else {
      seg.timer += dt;
      if (seg.timer >= seg.duration) this.segs.shift();
    }
    if (this.segs.length === 0 && this.onDone) {
      const done = this.onDone;
      this.onDone = null;
      done();
    }
  }
}