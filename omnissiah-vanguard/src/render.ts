import {
  type TileKind,
} from './board';
import {
  ASH_GRAY,
  BONE,
  BRASS,
  DARK_CRIMSON,
  DEEP_RED,
  GUNMETAL,
  NEAR_BLACK,
  PALE_GREEN,
  RUST,
  SIGNAL_GREEN,
  SLATE_DARK,
  STEEL_LIGHT,
  VOID_DARK,
} from './palette';
import { TILE_H, TILE_W, toScreen, type GridPos, type ScreenPos } from './projection';
import {
  priestIdleBob,
  drawEnemy,
  drawPixelRect,
  drawRig,
  drawShadow,
  drawTurret,
  enemySpriteTopRow,
  PRIEST_SCALE,
} from './rig';
import { ENEMY_TYPES, octantToEnemyFacing, type EnemyTypeId } from './enemies';
import { revealAlpha } from './fog';
import { drawPriest3D, priest3DReady } from './priest3d';
import { MIN_TEXT_PX, type RejectedTile } from './ui';
import {
  decalTexture,
  floorTexture,
  gateTexture,
  statusTileTexture,
  voidBackdropTexture,
  wallFaceTexture,
  wallTopTexture,
  type StatusTileKind,
} from './textures';
import { type DecalKind, type DungeonFloor } from './dungeon';
import type { BiomeId } from './encounters';
import type { ArtImage } from './assets';
import type { Telegraph } from './combat';
import type { StatusId, StatusInstance } from './statuses';
import type { Facing, UnitTypeId } from './units';

const WALL_HEIGHT = 24;
const VOID_BACKDROP_ALPHA = 0.3;
const DECAL_SIZE_PX = 44;
const DECAL_ALPHA = 0.55;
const DECAL_DARKEN_ALPHA = 0.25;

export { WALL_HEIGHT };

export interface BiomeTintOverlay {
  color: string;
  alpha: number;
}

const FOUNDRY_TINT_VARIANT: readonly BiomeTintOverlay[] = [
  { color: BRASS, alpha: 0.16 },
  { color: DEEP_RED, alpha: 0.12 },
];

const VAULT_TINT_VARIANT: readonly BiomeTintOverlay[] = [
  { color: STEEL_LIGHT, alpha: 0.1 },
  { color: SLATE_DARK, alpha: 0.22 },
  { color: NEAR_BLACK, alpha: 0.14 },
];

const BIOME_TINT_VARIANTS: Readonly<Record<BiomeId, readonly BiomeTintOverlay[]>> = {
  tomb: [],
  foundry: FOUNDRY_TINT_VARIANT,
  vault: VAULT_TINT_VARIANT,
};

export function biomeTintVariant(biome: BiomeId): readonly BiomeTintOverlay[] {
  return BIOME_TINT_VARIANTS[biome];
}

export const PRIEST_FOOT_OFFSET = 8;

export interface Camera {
  x: number;
  y: number;
}

export interface StatusPipView {
  id: StatusId | 'necrodermis';
  label: string;
  countdown: number | null;
}

const STATUS_NAMES: Record<StatusId, string> = {
  blessing: 'BLESSING',
  corrupted: 'CORRUPTED',
  scrambled: 'SCRAMBLED',
  weakened: 'WEAKENED',
  veiled: 'VEILED',
  entropic: 'ENTROPIC',
  marked: 'MARKED',
  branded: 'BRANDED',
  suppressed: 'SUPPRESSED',
};

const FLAT_TICK_STATUSES: ReadonlySet<StatusId> = new Set(['corrupted']);

export function statusPipViews(statuses: StatusInstance[]): StatusPipView[] {
  return statuses.map((status) => ({
    id: status.id,
    label: status.stacks > 1 && !FLAT_TICK_STATUSES.has(status.id)
      ? `${STATUS_NAMES[status.id]} x${status.stacks}`
      : STATUS_NAMES[status.id],
    countdown: status.duration > 0 ? status.duration : null,
  }));
}

export interface UnitView {
  id: string;
  typeId: UnitTypeId;
  grid: GridPos;
  foot: ScreenPos;
  facing: Facing;
  facingDeg: number;
  phase: number;
  moving: boolean;
  hpRatio: number;
  label: string | null;
  showHpBar: boolean;
  elite: boolean;
  awakened?: boolean;
  flash: number;
  cast: number;
  alpha: number;
  tint?: number;
  pips: StatusPipView[];
  reassembly: number | null;
}

export interface FloaterView {
  pos: ScreenPos;
  text: string;
  color: string;
  outline: string;
  age: number;
}

export interface ProjectileView {
  from: ScreenPos;
  to: ScreenPos;
  t: number;
}

export interface GlowView {
  grid: GridPos;
  color: string;
  age: number;
}

export interface IntentView {
  path: GridPos[];
  destination: GridPos | null;
  target: GridPos | null;
  strong: boolean;
}

export interface FogView {
  visible: Set<string>;
  explored: Set<string>;
  revealed: Map<string, number>;
}

export interface GrateView {
  key: string;
  age: number;
}

export interface TileTint {
  key: string;
  kind: 'shrine' | 'shrine-spent' | 'exit' | 'console';
}

export interface Scene {
  board: TileKind[][];
  floor: DungeonFloor | null;
  biome: BiomeId;
  decals: Map<string, DecalKind>;
  threat: Map<string, number>;
  showThreat: boolean;
  reachable: Set<string>;
  explore: boolean;
  hoverTile: GridPos | null;
  units: UnitView[];
  turrets: GridPos[];
  sanctified: Set<string>;
  timedHazards: Set<string>;
  armedVents: Set<string>;
  gravWellTiles: Set<string>;
  targetTiles: Set<string>;
  targetEnemies: Set<string>;
  intent: IntentView | null;
  telegraph: Telegraph | null;
  telegraphIcon: ArtImage | null;
  echoTelegraph: string[];
  chargeTiles: Set<string>;
  pendingPath: GridPos[] | null;
  floaters: FloaterView[];
  projectile: ProjectileView | null;
  ring: { grid: GridPos; age: number } | null;
  glows: GlowView[];
  fog: FogView | null;
  tints: TileTint[];
  grates: GrateView[];
  gateTiles: Set<string>;
  rejectedTiles: RejectedTile[];
  tutorialGlow: GridPos[];
  colorblind: boolean;
  now: number;
  tileLayerVersion: number;
}

interface TileLayer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  version: number;
  board: TileKind[][];
  floor: DungeonFloor | null;
  biome: BiomeId;
  originX: number;
  originY: number;
}

let tileLayer: TileLayer | null = null;

const TILE_CAMERA: Camera = { x: 0, y: 0 };

function fogRevealSettled(scene: Scene): boolean {
  if (scene.fog === null) return true;
  for (const revealedAt of scene.fog.revealed.values()) {
    if (revealAlpha(scene.now, revealedAt) < 1) return false;
  }
  return true;
}

function tileLayerStale(scene: Scene): boolean {
  return tileLayer === null
    || tileLayer.version !== scene.tileLayerVersion
    || tileLayer.board !== scene.board
    || tileLayer.floor !== scene.floor
    || tileLayer.biome !== scene.biome
    || !fogRevealSettled(scene);
}

function applyBiomeTint(ctx: CanvasRenderingContext2D, biome: BiomeId, width: number, height: number): void {
  const variant = BIOME_TINT_VARIANTS[biome];
  if (variant.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (const overlay of variant) {
    ctx.globalAlpha = overlay.alpha;
    ctx.fillStyle = overlay.color;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function redrawTileLayer(scene: Scene): void {
  const rows = scene.board.length;
  const cols = scene.board[0]?.length ?? 0;
  const originX = -(rows - 1) * (TILE_W / 2) - TILE_W / 2 - 2;
  const originY = -TILE_H / 2 - WALL_HEIGHT - 2;
  const width = Math.max(1, Math.ceil((cols - 1) * (TILE_W / 2) + TILE_W / 2 + 2 - originX));
  const height = Math.max(1, Math.ceil((cols + rows - 2) * (TILE_H / 2) + TILE_H / 2 + 2 - originY));
  if (!tileLayer || tileLayer.canvas.width !== width || tileLayer.canvas.height !== height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const layerCtx = canvas.getContext('2d');
    if (!layerCtx) throw new Error('2D context unavailable');
    tileLayer = {
      canvas,
      ctx: layerCtx,
      version: scene.tileLayerVersion,
      board: scene.board,
      floor: scene.floor,
      biome: scene.biome,
      originX,
      originY,
    };
  }
  const layer = tileLayer;
  layer.version = scene.tileLayerVersion;
  layer.board = scene.board;
  layer.floor = scene.floor;
  layer.biome = scene.biome;
  layer.originX = originX;
  layer.originY = originY;
  const layerCtx = layer.ctx;
  layerCtx.imageSmoothingEnabled = false;
  layerCtx.clearRect(0, 0, width, height);
  layerCtx.save();
  layerCtx.translate(-originX, -originY);
  for (let sum = 0; sum <= cols + rows - 2; sum++) {
    for (let x = Math.max(0, sum - (rows - 1)); x <= Math.min(cols - 1, sum); x++) {
      const y = sum - x;
      if (scene.board[y]?.[x]) {
        drawTile(layerCtx, scene.board, x, y, TILE_CAMERA, scene.fog, scene.now, scene.floor);
      }
    }
  }
  drawDecals(layerCtx, scene, TILE_CAMERA);
  strokeFloorBoundary(layerCtx, scene.board, scene.fog, scene.now, TILE_CAMERA);
  layerCtx.restore();
  applyBiomeTint(layerCtx, scene.biome, width, height);
}

export const TURRET_FOOT_OFFSET = 6;

export function consoleOutlineAlpha(now: number): number {
  return 0.3 + 0.15 * Math.sin((now / 900) * Math.PI * 2);
}

export function tileRaise(board: TileKind[][], x: number, y: number): number {
  const tile = board[y]?.[x];
  if (tile === 'wall') return WALL_HEIGHT;
  return 0;
}

export function tileFoot(board: TileKind[][], g: GridPos, footOffset: number): ScreenPos {
  const s = toScreen(g);
  return { x: s.x, y: s.y - tileRaise(board, g.x, g.y) + footOffset };
}

export function createBackground(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D context unavailable');
  ctx.imageSmoothingEnabled = false;
  drawPixelRect(ctx, 0, 0, canvas.width, canvas.height, NEAR_BLACK);

  ctx.globalAlpha = 0.07;
  ctx.fillStyle = ASH_GRAY;
  for (let y = 0; y < canvas.height; y += 96) {
    for (let x = 0; x < canvas.width; x += 160) {
      const ox = (y / 96) % 2 === 0 ? 0 : 80;
      ctx.fillRect(x + ox, y, 158, 1);
      ctx.fillRect(x + ox, y, 1, 94);
    }
  }

  ctx.globalAlpha = 0.1;
  for (let y = 40; y < canvas.height; y += 96) {
    for (let x = 0; x < canvas.width; x += 24) {
      ctx.fillRect(x, y, 12, 1);
      ctx.fillRect(x, y + 3, 12, 1);
    }
  }

  ctx.globalAlpha = 0.13;
  for (let y = 0; y < canvas.height; y += 96) {
    for (let x = 0; x < canvas.width; x += 160) {
      ctx.fillRect(x, y, 1, 1);
      ctx.fillRect(x + 159, y, 1, 1);
      ctx.fillRect(x, y + 95, 1, 1);
    }
  }

  ctx.globalAlpha = 1;
  return canvas;
}

function diamondPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, w = TILE_W, h = TILE_H): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy);
  ctx.lineTo(cx, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy);
  ctx.closePath();
}

const TEXTURE_SIZE = 32;
const FLOOR_SAMPLE = 64;
const FLOOR_SAMPLE_MAX = 512 - FLOOR_SAMPLE;

function floorSample(x: number, y: number): { sx: number; sy: number } {
  return {
    sx: (x * 53 + y * 97) % FLOOR_SAMPLE_MAX,
    sy: (x * 31 + y * 71) % FLOOR_SAMPLE_MAX,
  };
}

function diamondTransform(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.transform(TILE_W / 2, TILE_H / 2, -TILE_W / 2, TILE_H / 2, cx, cy - TILE_H / 2);
}

function faceTransform(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  height: number,
  side: 'left' | 'right',
): void {
  if (side === 'left') {
    ctx.transform(TILE_W / 2, TILE_H / 2, 0, height, cx - TILE_W / 2, topY);
  } else {
    ctx.transform(TILE_W / 2, -TILE_H / 2, 0, height, cx, topY + TILE_H / 2);
  }
}

function drawDiamondTexture(
  ctx: CanvasRenderingContext2D,
  image: ArtImage,
  cx: number,
  cy: number,
  sx: number,
  sy: number,
  sample: number,
): void {
  ctx.save();
  diamondTransform(ctx, cx, cy);
  ctx.drawImage(image, sx, sy, sample, sample, 0, 0, 1, 1);
  ctx.restore();
}

function drawFaceTexture(
  ctx: CanvasRenderingContext2D,
  image: ArtImage,
  cx: number,
  topY: number,
  height: number,
  side: 'left' | 'right',
): void {
  ctx.save();
  faceTransform(ctx, cx, topY, height, side);
  ctx.drawImage(image, 0, 0, TEXTURE_SIZE, TEXTURE_SIZE, 0, 0, 1, 1);
  ctx.restore();
}

function drawFloorDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  light: boolean,
  gx: number,
  gy: number,
  alpha = 1,
  tex: ArtImage | null = floorTexture(),
): void {
  ctx.globalAlpha = alpha;
  const spread = alpha === 1 ? 2 : 0;
  diamondPath(ctx, cx, cy, TILE_W + spread, TILE_H + spread);
  ctx.fillStyle = VOID_DARK;
  ctx.fill();
  if (tex) {
    const s = floorSample(gx, gy);
    drawDiamondTexture(ctx, tex, cx, cy, s.sx, s.sy, FLOOR_SAMPLE);
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = (light ? 0.25 : 0.75) * alpha;
    ctx.fillStyle = light ? ASH_GRAY : VOID_DARK;
    ctx.fill();
    ctx.globalAlpha = alpha;
  } else {
    diamondPath(ctx, cx, cy);
    ctx.fillStyle = light ? ASH_GRAY : SLATE_DARK;
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
}

type DiamondEdge = 'north' | 'east' | 'south' | 'west';

const EDGE_NEIGHBOR: Record<DiamondEdge, GridPos> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};

function traceBoundaryEdges(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bounded: (edge: DiamondEdge) => boolean,
): void {
  const hw = TILE_W / 2;
  const hh = TILE_H / 2;
  const edges: Array<[DiamondEdge, ScreenPos, ScreenPos]> = [
    ['north', { x: cx, y: cy - hh }, { x: cx + hw, y: cy }],
    ['east', { x: cx + hw, y: cy }, { x: cx, y: cy + hh }],
    ['south', { x: cx, y: cy + hh }, { x: cx - hw, y: cy }],
    ['west', { x: cx - hw, y: cy }, { x: cx, y: cy - hh }],
  ];
  for (const [edge, a, b] of edges) {
    if (!bounded(edge)) continue;
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
}

function strokeTracedPath(ctx: CanvasRenderingContext2D, color: string, width: number, alpha: number): void {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 1;
}

function isFloorPlaneTile(board: TileKind[][], x: number, y: number): boolean {
  const kind = board[y]?.[x];
  return kind !== undefined && kind !== 'wall';
}

function tileDrawn(board: TileKind[][], fog: FogView | null, now: number, x: number, y: number): boolean {
  if (fogLevel(fog, x, y) === 'hidden') return false;
  return !fog || revealAlpha(now, fog.revealed.get(`${x},${y}`)) > 0;
}

function strokeFloorBoundary(
  ctx: CanvasRenderingContext2D,
  board: TileKind[][],
  fog: FogView | null,
  now: number,
  camera: Camera,
): void {
  ctx.beginPath();
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board[y]!.length; x++) {
      if (!isFloorPlaneTile(board, x, y) || !tileDrawn(board, fog, now, x, y)) continue;
      const s = toScreen({ x, y });
      traceBoundaryEdges(ctx, s.x + camera.x, s.y + camera.y, (edge) => {
        const n = EDGE_NEIGHBOR[edge];
        return !isFloorPlaneTile(board, x + n.x, y + n.y) || !tileDrawn(board, fog, now, x + n.x, y + n.y);
      });
    }
  }
  strokeTracedPath(ctx, NEAR_BLACK, 1, 1);
}

function strokeTileRegionBoundary(
  ctx: CanvasRenderingContext2D,
  keys: Iterable<string>,
  camera: Camera,
  inRegion: (g: GridPos) => boolean,
  color: string,
  width: number,
  alpha: number,
): void {
  ctx.beginPath();
  for (const key of keys) {
    const g = parseKey(key);
    const s = toScreen(g);
    traceBoundaryEdges(ctx, s.x + camera.x, s.y + camera.y, (edge) => {
      const n = EDGE_NEIGHBOR[edge];
      return !inRegion({ x: g.x + n.x, y: g.y + n.y });
    });
  }
  strokeTracedPath(ctx, color, width, alpha);
}

function drawBlockSides(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  height: number,
): void {
  const topY = cy - height;
  ctx.fillStyle = VOID_DARK;
  ctx.beginPath();
  ctx.moveTo(cx - TILE_W / 2, topY);
  ctx.lineTo(cx, topY + TILE_H / 2);
  ctx.lineTo(cx, topY + TILE_H / 2 + height);
  ctx.lineTo(cx - TILE_W / 2, topY + height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = SLATE_DARK;
  ctx.beginPath();
  ctx.moveTo(cx + TILE_W / 2, topY);
  ctx.lineTo(cx, topY + TILE_H / 2);
  ctx.lineTo(cx, topY + TILE_H / 2 + height);
  ctx.lineTo(cx + TILE_W / 2, topY + height);
  ctx.closePath();
  ctx.fill();

  const face = wallFaceTexture();
  if (face) {
    drawFaceTexture(ctx, face, cx, topY, height, 'left');
    drawFaceTexture(ctx, face, cx, topY, height, 'right');
  }
}

type FogLevel = 'hidden' | 'dim' | 'lit';

function fogLevel(fog: FogView | null, x: number, y: number): FogLevel {
  if (!fog) return 'lit';
  const key = `${x},${y}`;
  if (!fog.explored.has(key)) return 'hidden';
  return fog.visible.has(key) ? 'lit' : 'dim';
}

function drawStandingProp(
  ctx: CanvasRenderingContext2D,
  art: ArtImage | null,
  cx: number,
  topCy: number,
  fade: number,
  fallback: () => void,
): void {
  if (!art) {
    fallback();
    return;
  }
  const height = TILE_W * 0.8;
  const width = height * (art.width / art.height);
  const baseY = topCy + TILE_H * 0.3;
  ctx.globalAlpha = fade * 0.4;
  ctx.fillStyle = NEAR_BLACK;
  ctx.beginPath();
  ctx.ellipse(cx, topCy + 4, TILE_W * 0.34, TILE_H * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = fade;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art, cx - width / 2, baseY - height, width, height);
  ctx.globalAlpha = 1;
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  board: TileKind[][],
  x: number,
  y: number,
  camera: Camera,
  fog: FogView | null,
  now: number,
  floor: DungeonFloor | null,
): void {
  const kind = board[y]?.[x];
  if (!kind) return;
  const level = fogLevel(fog, x, y);
  if (level === 'hidden') return;
  const fade = fog ? revealAlpha(now, fog.revealed.get(`${x},${y}`)) : 1;
  if (fade <= 0) return;
  const s = toScreen({ x, y });
  const cx = s.x + camera.x;
  const cy = s.y + camera.y;
  const topCy = cy - tileRaise(board, x, y);
  const light = (x + y) % 2 === 0;
  const tex = floorTexture();
  ctx.globalAlpha = fade;

  switch (kind) {
    case 'wall': {
      drawBlockSides(ctx, cx, cy, WALL_HEIGHT);
      const top = wallTopTexture();
      if (top) drawDiamondTexture(ctx, top, cx, topCy, 0, 0, TEXTURE_SIZE);
      diamondPath(ctx, cx, topCy);
      if (!top) {
        ctx.fillStyle = GUNMETAL;
        ctx.fill();
      }
      ctx.strokeStyle = NEAR_BLACK;
      ctx.lineWidth = 1;
      ctx.stroke();
      diamondPath(ctx, cx, topCy, TILE_W * 0.66, TILE_H * 0.66);
      ctx.strokeStyle = SLATE_DARK;
      ctx.stroke();
      break;
    }
    case 'hazard':
      drawFloorDiamond(ctx, cx, topCy, light, x, y, fade, tex);
      ctx.save();
      diamondPath(ctx, cx, topCy);
      ctx.clip();
      ctx.globalAlpha = fade;
      ctx.fillStyle = SIGNAL_GREEN;
      for (let sy = -TILE_H / 2 + 4; sy < TILE_H / 2; sy += 6) {
        ctx.fillRect(cx - TILE_W / 2, topCy + sy, TILE_W, 2);
      }
      ctx.restore();
      break;
    case 'console':
      drawFloorDiamond(ctx, cx, topCy, light, x, y, fade, tex);
      drawStandingProp(ctx, statusTileTexture('console'), cx, topCy, fade, () => {
        ctx.globalAlpha = fade;
        drawPixelRect(ctx, cx - 9, topCy - 15, 18, 11, NEAR_BLACK);
        drawPixelRect(ctx, cx - 8, topCy - 14, 16, 9, GUNMETAL);
        drawPixelRect(ctx, cx - 5, topCy - 12, 8, 4, SIGNAL_GREEN);
      });
      break;
    case 'vent':
      drawFloorDiamond(ctx, cx, topCy, light, x, y, fade, tex);
      ctx.save();
      diamondPath(ctx, cx, topCy);
      ctx.clip();
      ctx.globalAlpha = fade * 0.8;
      ctx.fillStyle = SLATE_DARK;
      for (let sy = -TILE_H / 2 + 5; sy < TILE_H / 2; sy += 6) {
        ctx.fillRect(cx - TILE_W / 2 + 3, topCy + sy, TILE_W - 6, 2);
      }
      ctx.restore();
      break;
    case 'datastack':
      drawFloorDiamond(ctx, cx, topCy, light, x, y, fade, tex);
      drawStandingProp(ctx, null, cx, topCy, fade, () => {
        ctx.globalAlpha = fade;
        drawPixelRect(ctx, cx - 7, topCy - 21, 14, 17, NEAR_BLACK);
        drawPixelRect(ctx, cx - 6, topCy - 20, 12, 15, GUNMETAL);
        drawPixelRect(ctx, cx - 4, topCy - 18, 8, 6, BRASS);
        drawPixelRect(ctx, cx - 4, topCy - 9, 8, 2, SIGNAL_GREEN);
        drawPixelRect(ctx, cx - 6, topCy + 1, 12, 2, NEAR_BLACK);
      });
      break;
    case 'shrine':
      drawFloorDiamond(ctx, cx, topCy, light, x, y, fade, tex);
      drawStandingProp(ctx, statusTileTexture('shrine'), cx, topCy, fade, () => {
        ctx.globalAlpha = fade;
        drawPixelRect(ctx, cx - 4, topCy - 19, 8, 27, NEAR_BLACK);
        drawPixelRect(ctx, cx - 3, topCy - 18, 6, 25, DEEP_RED);
        drawPixelRect(ctx, cx - 1, topCy - 18, 2, 25, DARK_CRIMSON);
        drawPixelRect(ctx, cx - 3, topCy + 4, 6, 2, NEAR_BLACK);
      });
      break;
    case 'gate':
    case 'floor':
      drawFloorDiamond(ctx, cx, topCy, light, x, y, fade, tex);
      break;
  }

  ctx.globalAlpha = 1;
}

function drawDecals(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera): void {
  for (const [key, kind] of scene.decals) {
    const g = parseKey(key);
    if (!tileDrawn(scene.board, scene.fog, scene.now, g.x, g.y)) continue;
    const image = decalTexture(kind);
    if (!image) continue;
    const fade = scene.fog ? revealAlpha(scene.now, scene.fog.revealed.get(key)) : 1;
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const cy = s.y + camera.y;
    ctx.globalAlpha = fade * DECAL_ALPHA;
    ctx.drawImage(image, cx - DECAL_SIZE_PX / 2, cy - DECAL_SIZE_PX / 2, DECAL_SIZE_PX, DECAL_SIZE_PX);
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = fade * DECAL_DARKEN_ALPHA;
    ctx.fillStyle = NEAR_BLACK;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawGrate(ctx: CanvasRenderingContext2D, g: GridPos, camera: Camera, age: number): void {
  const s = toScreen(g);
  const cx = s.x + camera.x;
  const cy = s.y + camera.y;
  const top = cy - WALL_HEIGHT - TILE_H / 2;
  const height = TILE_H + WALL_HEIGHT;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - TILE_W / 2, top, TILE_W, height);
  ctx.clip();
  ctx.translate(0, Math.round((1 - age) * -height));
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = BRASS;
  for (const bx of [-TILE_W * 0.32, 0, TILE_W * 0.32]) {
    ctx.fillRect(cx + bx - 3, top, 6, height);
  }
  ctx.fillStyle = GUNMETAL;
  ctx.fillRect(cx - TILE_W / 2, top + height - 4, TILE_W, 4);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawGateTile(ctx: CanvasRenderingContext2D, g: GridPos, board: TileKind[][], camera: Camera, now: number, fog: FogView | null): void {
  if (!tileDrawn(board, fog, now, g.x, g.y)) return;
  const s = toScreen(g);
  const cx = s.x + camera.x;
  const topCy = s.y + camera.y - tileRaise(board, g.x, g.y);
  const art = gateTexture();
  if (art) {
    drawDiamondTexture(ctx, art, cx, topCy, 0, 0, art.width);
    diamondPath(ctx, cx, topCy);
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = NEAR_BLACK;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    return;
  }
  ctx.save();
  diamondPath(ctx, cx, topCy);
  ctx.clip();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = BRASS;
  for (const bx of [-TILE_W * 0.32, 0, TILE_W * 0.32]) {
    ctx.fillRect(cx + bx - 3, topCy - TILE_H / 2, 6, TILE_H);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export const COLORBLIND_THREAT_COLOR = STEEL_LIGHT;

export function threatFill(cover: number, colorblind: boolean): { alpha: number; color: string } {
  return {
    alpha: cover >= 3 ? 0.5 : cover === 2 ? 0.4 : 0.3,
    color: colorblind ? COLORBLIND_THREAT_COLOR : DEEP_RED,
  };
}

export const THREAT_BOUNDARY_ALPHA = 0.5;
export const THREAT_BOUNDARY_COLOR = RUST;

function drawThreatRegion(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  camera: Camera,
  seen: (key: string) => boolean,
): void {
  for (const [key, cover] of scene.threat) {
    if (!seen(key) || scene.targetTiles.has(key) || scene.targetEnemies.has(key)) continue;
    const fill = threatFill(cover, scene.colorblind);
    const s = toScreen(parseKey(key));
    diamondPath(ctx, s.x + camera.x, s.y + camera.y);
    ctx.globalAlpha = fill.alpha;
    ctx.fillStyle = fill.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  strokeTileRegionBoundary(
    ctx,
    [...scene.threat.keys()].filter(seen),
    camera,
    (g) => seen(`${g.x},${g.y}`) && scene.threat.has(`${g.x},${g.y}`),
    THREAT_BOUNDARY_COLOR,
    1,
    THREAT_BOUNDARY_ALPHA,
  );
}

function drawReachable(
  ctx: CanvasRenderingContext2D,
  g: GridPos,
  camera: Camera,
  alpha: number,
): void {
  const s = toScreen(g);
  diamondPath(ctx, s.x + camera.x, s.y + camera.y);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = BONE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawReachRegion(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera): void {
  const movePending = scene.pendingPath !== null && scene.pendingPath.length > 0;
  const alpha = scene.explore ? 0.4 : movePending ? 0.3 : 1;
  const seen = (key: string) => scene.fog === null || scene.fog.visible.has(key);
  const drawn = (key: string) => {
    const g = parseKey(key);
    return tileDrawn(scene.board, scene.fog, scene.now, g.x, g.y);
  };
  const keys = [...scene.reachable].filter((key) => seen(key) && drawn(key));
  strokeTileRegionBoundary(
    ctx,
    keys,
    camera,
    (g) => {
      const key = `${g.x},${g.y}`;
      return scene.reachable.has(key) && drawn(key);
    },
    BONE,
    2,
    alpha,
  );
  if (
    scene.hoverTile !== null
    && scene.reachable.has(`${scene.hoverTile.x},${scene.hoverTile.y}`)
    && seen(`${scene.hoverTile.x},${scene.hoverTile.y}`)
    && drawn(`${scene.hoverTile.x},${scene.hoverTile.y}`)
  ) {
    drawReachable(ctx, scene.hoverTile, camera, scene.explore && !movePending ? 0.85 : alpha);
  }
}

function parseKey(key: string): GridPos {
  const [xs, ys] = key.split(',');
  return { x: Number(xs), y: Number(ys) };
}

function targetHighlightDrawn(scene: Scene, key: string): boolean {
  if (scene.fog !== null && !scene.fog.visible.has(key)) return false;
  const g = parseKey(key);
  return tileDrawn(scene.board, scene.fog, scene.now, g.x, g.y);
}

function drawTargetHighlights(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera): void {
  for (const key of scene.targetTiles) {
    if (!targetHighlightDrawn(scene, key)) continue;
    const s = toScreen(parseKey(key));
    diamondPath(ctx, s.x + camera.x, s.y + camera.y);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  for (const key of scene.targetEnemies) {
    if (!targetHighlightDrawn(scene, key)) continue;
    const s = toScreen(parseKey(key));
    diamondPath(ctx, s.x + camera.x, s.y + camera.y);
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = DEEP_RED;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = BONE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

function drawTutorialGlow(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera): void {
  if (scene.tutorialGlow.length === 0) return;
  const pulse = 0.28 + 0.1 * Math.sin((scene.now / 1200) * Math.PI * 2);
  for (const tile of scene.tutorialGlow) {
    const s = toScreen(tile);
    diamondPath(ctx, s.x + camera.x, s.y + camera.y);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

function drawTelegraph(
  ctx: CanvasRenderingContext2D,
  telegraph: Telegraph,
  icon: ArtImage | null,
  board: TileKind[][],
  camera: Camera,
  now: number,
  seen: (key: string) => boolean,
  colorblind: boolean,
): void {
  const pulse = 0.3 + 0.2 * Math.sin(now / 160);
  for (const key of telegraph.tiles) {
    if (!seen(key)) continue;
    const g = parseKey(key);
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const cy = s.y + camera.y - tileRaise(board, g.x, g.y);
    if (colorblind) {
      diamondPath(ctx, cx, cy);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = COLORBLIND_THREAT_COLOR;
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = COLORBLIND_THREAT_COLOR;
      ctx.lineWidth = 2;
      ctx.stroke();
      diamondPath(ctx, cx, cy, TILE_W * 0.45, TILE_H * 0.45);
      ctx.stroke();
      continue;
    }
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = DEEP_RED;
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = DEEP_RED;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (icon !== null) {
      const markSize = TILE_W * 0.42;
      ctx.globalAlpha = 0.92;
      ctx.drawImage(icon, cx - markSize / 2, cy - markSize / 2, markSize, markSize);
    }
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawCharges(
  ctx: CanvasRenderingContext2D,
  tiles: Set<string>,
  board: TileKind[][],
  camera: Camera,
  now: number,
  seen: (key: string) => boolean,
): void {
  const pulse = 0.3 + 0.2 * Math.sin(now / 160);
  for (const key of tiles) {
    if (!seen(key)) continue;
    const g = parseKey(key);
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const cy = s.y + camera.y - tileRaise(board, g.x, g.y);
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
    diamondPath(ctx, cx, cy, TILE_W * 0.45, TILE_H * 0.45);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawIntent(ctx: CanvasRenderingContext2D, intent: IntentView, camera: Camera): void {
  const level = intent.strong ? 1 : 0.58;
  if (intent.path.length > 0) {
    ctx.globalAlpha = 0.4 * level;
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const start = toScreen(intent.path[0]!);
    ctx.moveTo(start.x + camera.x, start.y + camera.y);
    for (const g of intent.path.slice(1)) {
      const s = toScreen(g);
      ctx.lineTo(s.x + camera.x, s.y + camera.y);
    }
    ctx.stroke();
  }
  if (intent.destination) {
    const s = toScreen(intent.destination);
    diamondPath(ctx, s.x + camera.x, s.y + camera.y);
    ctx.globalAlpha = 0.2 * level;
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.globalAlpha = 0.9 * level;
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (intent.target) {
    const s = toScreen(intent.target);
    diamondPath(ctx, s.x + camera.x, s.y + camera.y);
    ctx.globalAlpha = 0.9 * level;
    ctx.strokeStyle = DEEP_RED;
    ctx.lineWidth = 2;
    ctx.stroke();
    diamondPath(ctx, s.x + camera.x, s.y + camera.y, TILE_W * 0.45, TILE_H * 0.45);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawPendingPath(ctx: CanvasRenderingContext2D, path: GridPos[], camera: Camera): void {
  const last = path.length - 1;
  for (const [i, g] of path.entries()) {
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const cy = s.y + camera.y;
    const destination = i === last;
    if (destination) {
      diamondPath(ctx, cx, cy);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = BONE;
      ctx.fill();
    } else {
      diamondPath(ctx, cx, cy, TILE_W * 0.55, TILE_H * 0.55);
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = BONE;
      ctx.fill();
    }
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = destination ? 1 : 0.85;
    ctx.strokeStyle = BONE;
    ctx.lineWidth = destination ? 2.5 : 1.5;
    ctx.stroke();
    diamondPath(ctx, cx, cy, TILE_W * 0.55, TILE_H * 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawRejectedTiles(
  ctx: CanvasRenderingContext2D,
  tiles: RejectedTile[],
  camera: Camera,
): void {
  for (const tile of tiles) {
    const s = toScreen(tile.pos);
    const cx = s.x + camera.x;
    const cy = s.y + camera.y;
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = 0.35 * tile.age;
    ctx.fillStyle = DEEP_RED;
    ctx.fill();
    ctx.strokeStyle = DEEP_RED;
    ctx.lineWidth = 2 * tile.age;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawUnitView(ctx: CanvasRenderingContext2D, unit: UnitView, camera: Camera): void {
  const px = unit.foot.x + camera.x;
  const py = unit.foot.y + camera.y;
  if (unit.typeId === 'techpriest') {
    drawShadow(ctx, px, py, PRIEST_SCALE);
    const bob = unit.moving ? 0 : priestIdleBob(unit.phase);
    if (priest3DReady()) {
      drawPriest3D(ctx, px, py + bob, unit.facingDeg, unit.phase, unit.moving, unit.cast);
    } else {
      drawRig(ctx, px, py + bob, octantToEnemyFacing(unit.facing), unit.phase, unit.moving);
    }
    return;
  }
  const spriteFacing = octantToEnemyFacing(unit.facing);
  drawEnemy(ctx, unit.typeId as EnemyTypeId, px, py, unit.phase, {
    flip: spriteFacing === 3,
    alpha: unit.alpha,
    flash: unit.flash,
    tint: unit.tint,
    elite: unit.elite,
    awakened: unit.awakened === true,
  });
}

const LABEL_BAR_GAP_PX = 4;

function drawEliteStud(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
  ctx.fillStyle = BRASS;
  ctx.fill();
  ctx.strokeStyle = NEAR_BLACK;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function unitPaintKey(unit: UnitView, priest: UnitView | null): number {
  if (priest !== null
    && unit.typeId !== 'techpriest'
    && unit.grid.x === priest.grid.x
    && unit.grid.y === priest.grid.y) {
    return priest.foot.y + 1;
  }
  return unit.foot.y;
}

function drawUnits(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera, boardZoom: number): void {
  const seen = (pos: GridPos) => scene.fog === null || scene.fog.visible.has(`${pos.x},${pos.y}`);
  const priest = scene.units.find((unit) => unit.typeId === 'techpriest') ?? null;
  const entries: Array<{ y: number; paint: () => void }> = [];
  for (const unit of scene.units) {
    if (!seen(unit.grid)) continue;
    entries.push({ y: unitPaintKey(unit, priest), paint: () => drawUnitView(ctx, unit, camera) });
  }
  for (const pos of scene.turrets) {
    if (!seen(pos)) continue;
    const foot = tileFoot(scene.board, pos, TURRET_FOOT_OFFSET);
    entries.push({ y: foot.y, paint: () => drawTurret(ctx, foot.x + camera.x, foot.y + camera.y) });
  }
  entries.sort((a, b) => a.y - b.y);
  for (const entry of entries) entry.paint();

  drawUnitLabels(ctx, scene, camera, seen, boardZoom);
}

export type TerrainSampleKind = 'vent' | 'reactor-vent' | 'datastack' | 'burn' | 'sanctified' | 'gravwell' | 'shrine' | 'console';

const TERRAIN_STATUS_ART: Record<TerrainSampleKind, StatusTileKind | null> = {
  vent: null,
  'reactor-vent': null,
  datastack: null,
  burn: 'burn',
  sanctified: 'sanctified',
  gravwell: 'gravwell',
  shrine: 'shrine',
  console: 'console',
};

export function drawTerrainSample(
  ctx: CanvasRenderingContext2D,
  kind: TerrainSampleKind,
  size: number,
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = NEAR_BLACK;
  ctx.fillRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2 + TILE_H * 0.4;
  drawFloorDiamond(ctx, cx, cy, true, 0, 0, 1, floorTexture());
  const artKind = TERRAIN_STATUS_ART[kind];
  const art = artKind === null ? null : statusTileTexture(artKind);
  if (kind === 'vent') {
    ctx.save();
    diamondPath(ctx, cx, cy);
    ctx.clip();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = SIGNAL_GREEN;
    for (let sy = -TILE_H / 2 + 4; sy < TILE_H / 2; sy += 6) {
      ctx.fillRect(cx - TILE_W / 2, cy + sy, TILE_W, 2);
    }
    ctx.restore();
    return;
  }
  if (kind === 'reactor-vent') {
    ctx.save();
    diamondPath(ctx, cx, cy);
    ctx.clip();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = SIGNAL_GREEN;
    for (let sy = -TILE_H / 2 + 5; sy < TILE_H / 2; sy += 6) {
      ctx.fillRect(cx - TILE_W / 2 + 3, cy + sy, TILE_W - 6, 2);
    }
    ctx.restore();
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = SIGNAL_GREEN;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    return;
  }
  if (kind === 'burn' || kind === 'sanctified' || kind === 'gravwell') {
    if (art) {
      drawDiamondTexture(ctx, art, cx, cy, 0, 0, art.width);
      return;
    }
    ctx.save();
    diamondPath(ctx, cx, cy);
    ctx.clip();
    ctx.globalAlpha = kind === 'sanctified' ? 0.6 : 0.85;
    ctx.fillStyle = kind === 'sanctified' ? BRASS : SIGNAL_GREEN;
    ctx.fillRect(cx - TILE_W / 2, cy - TILE_H / 2, TILE_W, TILE_H);
    ctx.restore();
    return;
  }
  drawStandingProp(ctx, art, cx, cy, 1, () => {
    if (kind === 'shrine') {
      drawPixelRect(ctx, cx - 4, cy - 19, 8, 27, NEAR_BLACK);
      drawPixelRect(ctx, cx - 3, cy - 18, 6, 25, DEEP_RED);
      drawPixelRect(ctx, cx - 1, cy - 18, 2, 25, DARK_CRIMSON);
      drawPixelRect(ctx, cx - 3, cy + 4, 6, 2, NEAR_BLACK);
    } else if (kind === 'datastack') {
      drawPixelRect(ctx, cx - 7, cy - 21, 14, 17, NEAR_BLACK);
      drawPixelRect(ctx, cx - 6, cy - 20, 12, 15, GUNMETAL);
      drawPixelRect(ctx, cx - 4, cy - 18, 8, 6, BRASS);
      drawPixelRect(ctx, cx - 4, cy - 9, 8, 2, SIGNAL_GREEN);
      drawPixelRect(ctx, cx - 6, cy + 1, 12, 2, NEAR_BLACK);
    } else {
      drawPixelRect(ctx, cx - 9, cy - 15, 18, 11, NEAR_BLACK);
      drawPixelRect(ctx, cx - 8, cy - 14, 16, 9, GUNMETAL);
      drawPixelRect(ctx, cx - 5, cy - 12, 8, 4, SIGNAL_GREEN);
    }
  });
}

interface LabelRecord {
  px: number;
  barY: number;
  lines: string[];
  elite: boolean;
  hpRatio: number;
  pips: StatusPipView[];
  reassembly: number | null;
}

interface PlacedRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const LABEL_BASE_FONT_PX = 9;

export function labelFontPx(boardZoom: number): number {
  return Math.max(LABEL_BASE_FONT_PX, MIN_TEXT_PX / (boardZoom > 0 ? boardZoom : 1));
}

export function labelMetrics(boardZoom: number) {
  const fontPx = labelFontPx(boardZoom);
  const s = fontPx / LABEL_BASE_FONT_PX;
  return {
    fontPx,
    scale: s,
    font: `${fontPx}px "Courier New", monospace`,
    barHeight: 4 * s,
    barWidth: 32 * s,
    edgeMargin: 2 * s,
    baselineToPillTop: 9 * s,
    pillPadX: 3 * s,
    pillHeight: 11 * s,
    pillLineHeight: 10 * s,
    minOverlapGap: 2 * s,
    pipRowGap: 3 * s,
    pipRowHeight: 9 * s,
    pipGap: 6 * s,
    padlockWidth: 5 * s,
    padlockGap: 2 * s,
    chipHeight: 11 * s,
    chipGap: 3 * s,
    eliteStudRadius: 3 * s,
    eliteStudGap: 3 * s,
    textBaseline: 5 * s,
    pipBaseline: 7 * s,
  };
}

export type LabelMetrics = ReturnType<typeof labelMetrics>;

interface PipSpec {
  text: string;
  padlock: boolean;
  textWidth: number;
  width: number;
}

function pipSpecs(ctx: CanvasRenderingContext2D, pips: StatusPipView[], metrics: LabelMetrics): PipSpec[] {
  return pips.map((pip) => {
    const text = pip.countdown !== null && pip.id === 'suppressed'
      ? `${pip.label} ${pip.countdown}`
      : pip.label;
    const textWidth = ctx.measureText(text).width;
    return {
      text,
      padlock: pip.id === 'suppressed',
      textWidth,
      width: (pip.id === 'suppressed' ? metrics.padlockWidth + metrics.padlockGap : 0) + textWidth,
    };
  });
}

function pipRowWidth(specs: PipSpec[], metrics: LabelMetrics): number {
  if (specs.length === 0) return 0;
  return specs.reduce((sum, spec) => sum + spec.width, 0) + metrics.pipGap * (specs.length - 1);
}

function labelStackRect(record: LabelRecord, textWidth: number, pipWidth: number, chipWidth: number, metrics: LabelMetrics): PlacedRect {
  const studClearance = record.elite ? metrics.eliteStudGap + metrics.eliteStudRadius * 2 : 0;
  const extraLines = Math.max(0, record.lines.length - 1);
  const stackTop = (record.lines.length > 0
    ? record.barY - metrics.baselineToPillTop - extraLines * metrics.pillLineHeight
    : record.barY) - studClearance;
  const pillWidth = record.lines.length > 0 ? textWidth + metrics.pillPadX * 2 : 0;
  const width = Math.max(pillWidth, pipWidth, chipWidth, metrics.barWidth);
  return {
    left: record.px - width / 2,
    right: record.px + width / 2,
    top: stackTop - (record.reassembly !== null ? metrics.chipGap + metrics.chipHeight : 0),
    bottom: record.barY + metrics.barHeight + (record.pips.length > 0 ? metrics.pipRowGap + metrics.pipRowHeight : 0),
  };
}

function rectsOverlap(a: PlacedRect, b: PlacedRect): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

export function clampLabelOrigin(
  left: number,
  top: number,
  width: number,
  height: number,
  boundsWidth: number,
  boundsHeight: number,
  marginPx: number,
): { dx: number; dy: number } {
  const maxLeft = Math.max(marginPx, boundsWidth - marginPx - width);
  const maxTop = Math.max(marginPx, boundsHeight - marginPx - height);
  return {
    dx: Math.min(Math.max(left, marginPx), maxLeft) - left,
    dy: Math.min(Math.max(top, marginPx), maxTop) - top,
  };
}

function drawUnitLabels(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  camera: Camera,
  seen: (pos: GridPos) => boolean,
  boardZoom: number,
): void {
  const metrics = labelMetrics(boardZoom);
  ctx.font = metrics.font;
  ctx.textAlign = 'center';
  const records: Array<{ record: LabelRecord; textWidth: number; specs: PipSpec[]; chipWidth: number }> = [];
  for (const unit of scene.units) {
    if (!unit.showHpBar || !seen(unit.grid)) continue;
    const typeId = unit.typeId as EnemyTypeId;
    const type = ENEMY_TYPES[typeId];
    const px = unit.foot.x + camera.x;
    const headY = unit.foot.y + camera.y - (31 - enemySpriteTopRow(typeId)) * type.scale;
    const barY = headY - LABEL_BAR_GAP_PX;
    const lines = unit.label === null ? [] : unit.label.split('\n');
    const textWidth = lines.length > 0 ? Math.max(...lines.map((line) => ctx.measureText(line).width)) : 0;
    const specs = pipSpecs(ctx, unit.pips, metrics);
    const chipText = unit.reassembly !== null ? `REASSEMBLY ${unit.reassembly}` : null;
    const chipWidth = chipText !== null ? ctx.measureText(chipText).width + metrics.pillPadX * 2 : 0;
    records.push({
      record: { px, barY, lines, elite: unit.elite, hpRatio: unit.hpRatio, pips: unit.pips, reassembly: unit.reassembly },
      textWidth,
      specs,
      chipWidth,
    });
  }
  records.sort((a, b) => a.record.barY - b.record.barY);

  const placed: PlacedRect[] = [];
  for (const { record, textWidth, specs, chipWidth } of records) {
    const rect = labelStackRect(record, textWidth, pipRowWidth(specs, metrics), chipWidth, metrics);
    for (;;) {
      const hit = placed.find((other) => rectsOverlap(rect, other));
      if (!hit) break;
      const overlap = Math.min(rect.bottom, hit.bottom) - Math.max(rect.top, hit.top);
      const shift = overlap + metrics.minOverlapGap;
      rect.top -= shift;
      rect.bottom -= shift;
    }
    placed.push(rect);
    const { dx, dy } = clampLabelOrigin(
      rect.left,
      rect.top,
      rect.right - rect.left,
      rect.bottom - rect.top,
      ctx.canvas.width,
      ctx.canvas.height,
      metrics.edgeMargin,
    );
    drawUnitLabelStack(
      ctx,
      { ...record, px: record.px + dx, barY: record.barY + dy },
      textWidth,
      specs,
      chipWidth,
      Math.max(rect.top + dy, metrics.pillLineHeight),
      metrics,
    );
  }
  ctx.textAlign = 'left';
}

function drawPadlock(ctx: CanvasRenderingContext2D, x: number, y: number, metrics: LabelMetrics): void {
  const shackleTop = 2.5 * metrics.scale;
  ctx.strokeStyle = BRASS;
  ctx.beginPath();
  ctx.arc(x + metrics.padlockWidth / 2, y + shackleTop, 2 * metrics.scale, Math.PI, 0);
  ctx.stroke();
  drawPixelRect(ctx, x, y + shackleTop, metrics.padlockWidth, 4 * metrics.scale, BRASS);
}

function drawUnitLabelStack(
  ctx: CanvasRenderingContext2D,
  record: LabelRecord,
  textWidth: number,
  specs: PipSpec[],
  chipWidth: number,
  stackTop: number,
  metrics: LabelMetrics,
): void {
  const studClearance = record.elite ? metrics.eliteStudGap + metrics.eliteStudRadius * 2 : 0;
  if (record.reassembly !== null) {
    const chipTop = stackTop - metrics.chipGap - metrics.chipHeight;
    ctx.globalAlpha = 0.78;
    drawPixelRect(ctx, record.px - chipWidth / 2, chipTop, chipWidth, metrics.chipHeight, NEAR_BLACK);
    ctx.globalAlpha = 1;
    ctx.fillStyle = BRASS;
    ctx.fillText(`REASSEMBLY ${record.reassembly}`, record.px, chipTop + metrics.textBaseline);
  }
  if (record.elite) {
    drawEliteStud(ctx, record.px, stackTop + metrics.eliteStudRadius, metrics.eliteStudRadius);
  }
  if (record.lines.length > 0) {
    const extraLines = record.lines.length - 1;
    const pillTop = stackTop + studClearance;
    ctx.globalAlpha = 0.72;
    drawPixelRect(
      ctx,
      record.px - textWidth / 2 - metrics.pillPadX,
      pillTop,
      textWidth + metrics.pillPadX * 2,
      metrics.pillHeight + extraLines * metrics.pillLineHeight,
      NEAR_BLACK,
    );
    ctx.globalAlpha = 1;
    ctx.fillStyle = BONE;
    record.lines.forEach((line, i) => ctx.fillText(line, record.px, pillTop + metrics.textBaseline + i * metrics.pillLineHeight));
  }
  drawPixelRect(ctx, record.px - metrics.barWidth / 2, record.barY, metrics.barWidth, metrics.barHeight, NEAR_BLACK);
  const fill = Math.round(30 * metrics.scale * Math.max(0, Math.min(1, record.hpRatio)));
  if (fill > 0) drawPixelRect(ctx, record.px - 15 * metrics.scale, record.barY + metrics.scale, fill, 2 * metrics.scale, DEEP_RED);
  if (specs.length > 0) {
    const rowTop = record.barY + metrics.barHeight + metrics.pipRowGap;
    let x = record.px - pipRowWidth(specs, metrics) / 2;
    ctx.fillStyle = BONE;
    for (const spec of specs) {
      if (spec.padlock) {
        drawPadlock(ctx, x, rowTop, metrics);
        x += metrics.padlockWidth + metrics.padlockGap;
      }
      ctx.fillText(spec.text, x + spec.textWidth / 2, rowTop + metrics.pipBaseline);
      x += spec.width + metrics.pipGap;
    }
  }
}

function drawGlow(ctx: CanvasRenderingContext2D, glow: GlowView, camera: Camera): void {
  const s = toScreen(glow.grid);
  diamondPath(ctx, s.x + camera.x, s.y + camera.y);
  ctx.globalAlpha = (1 - glow.age) * 0.55;
  ctx.fillStyle = glow.color;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawRing(ctx: CanvasRenderingContext2D, ring: { grid: GridPos; age: number }, camera: Camera): void {
  ctx.globalAlpha = (1 - ring.age) * 0.7;
  ctx.strokeStyle = BONE;
  ctx.lineWidth = 2;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const s = toScreen({ x: ring.grid.x + dx, y: ring.grid.y + dy });
      diamondPath(ctx, s.x + camera.x, s.y + camera.y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}

function drawProjectile(ctx: CanvasRenderingContext2D, p: ProjectileView, camera: Camera): void {
  const t = Math.min(1, p.t);
  const tailT = Math.max(0, t - 0.3);
  const head = { x: p.from.x + (p.to.x - p.from.x) * t + camera.x, y: p.from.y + (p.to.y - p.from.y) * t + camera.y };
  const tail = { x: p.from.x + (p.to.x - p.from.x) * tailT + camera.x, y: p.from.y + (p.to.y - p.from.y) * tailT + camera.y };
  ctx.strokeStyle = BONE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tail.x, tail.y);
  ctx.lineTo(head.x, head.y);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.fillStyle = BONE;
  ctx.fillRect(head.x - 1, head.y - 1, 3, 3);
}

function drawFloater(ctx: CanvasRenderingContext2D, f: FloaterView, camera: Camera): void {
  ctx.globalAlpha = 1 - f.age;
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  const x = f.pos.x + camera.x;
  const y = f.pos.y + camera.y - f.age * 18;
  ctx.strokeStyle = f.outline;
  ctx.lineWidth = 3;
  ctx.strokeText(f.text, x, y);
  ctx.fillStyle = f.color;
  ctx.fillText(f.text, x, y);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.lineWidth = 1;
}

export function drawScreenBackdrop(
  ctx: CanvasRenderingContext2D,
  background: HTMLCanvasElement,
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(background, 0, 0);
  const backdrop = voidBackdropTexture();
  if (backdrop) {
    const w = ctx.canvas.clientWidth;
    const h = ctx.canvas.clientHeight;
    const reliefW = w * 1.2;
    const reliefH = h * 1.2;
    ctx.globalAlpha = VOID_BACKDROP_ALPHA;
    ctx.drawImage(backdrop, (w - reliefW) / 2, (h - reliefH) / 2, reliefW, reliefH);
    ctx.globalAlpha = 1;
    const vignette = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.3,
      w / 2, h / 2, Math.hypot(w, h) * 0.5,
    );
    vignette.addColorStop(0, 'rgba(13, 11, 14, 0)');
    vignette.addColorStop(0.7, 'rgba(13, 11, 14, 0.45)');
    vignette.addColorStop(1, 'rgba(13, 11, 14, 0.82)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  camera: Camera,
  boardZoom = 1,
): void {
  ctx.imageSmoothingEnabled = !Number.isInteger(boardZoom);
  ctx.imageSmoothingQuality = 'high';

  if (tileLayerStale(scene)) redrawTileLayer(scene);
  ctx.drawImage(tileLayer!.canvas, tileLayer!.originX + camera.x, tileLayer!.originY + camera.y);

  for (const tint of scene.tints) {
    const g = parseKey(tint.key);
    if (fogLevel(scene.fog, g.x, g.y) !== 'lit') continue;
    const s = toScreen(g);
    diamondPath(ctx, s.x + camera.x, s.y + camera.y - tileRaise(scene.board, g.x, g.y));
    if (tint.kind === 'shrine') {
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = BRASS;
      ctx.fill();
    } else if (tint.kind === 'shrine-spent') {
      ctx.globalAlpha = 0.03;
      ctx.fillStyle = BRASS;
      ctx.fill();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = RUST;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (tint.kind === 'console') {
      ctx.globalAlpha = consoleOutlineAlpha(scene.now);
      ctx.strokeStyle = SIGNAL_GREEN;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 1;
    } else {
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = SIGNAL_GREEN;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    ctx.globalAlpha = 1;
  }

  for (const grate of scene.grates) {
    drawGrate(ctx, parseKey(grate.key), camera, grate.age);
  }


  const seen = (key: string) => scene.fog === null || scene.fog.visible.has(key);

  for (const key of scene.gateTiles) {
    if (!seen(key)) continue;
    drawGateTile(ctx, parseKey(key), scene.board, camera, scene.now, scene.fog);
  }

  const sanctifiedArt = statusTileTexture('sanctified');
  for (const key of scene.sanctified) {
    if (!seen(key)) continue;
    const g = parseKey(key);
    let alpha = 0.3;
    if (scene.fog) alpha *= revealAlpha(scene.now, scene.fog.revealed.get(key));
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const cy = s.y + camera.y - tileRaise(scene.board, g.x, g.y);
    if (sanctifiedArt) {
      ctx.globalAlpha = Math.min(1, alpha * 2.4);
      drawDiamondTexture(ctx, sanctifiedArt, cx, cy, 0, 0, sanctifiedArt.width);
      ctx.globalAlpha = 1;
      diamondPath(ctx, cx, cy);
      ctx.globalAlpha = Math.min(1, alpha * 2.4);
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      diamondPath(ctx, cx, cy);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = BRASS;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }


  const burnArt = statusTileTexture('burn');
  for (const key of scene.timedHazards) {
    if (!seen(key)) continue;
    const g = parseKey(key);
    if (!tileDrawn(scene.board, scene.fog, scene.now, g.x, g.y)) continue;
    let stripeAlpha = 0.85;
    if (scene.fog) stripeAlpha *= revealAlpha(scene.now, scene.fog.revealed.get(key));
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const topCy = s.y + camera.y - tileRaise(scene.board, g.x, g.y);
    if (burnArt) {
      const pulse = 0.75 + 0.25 * Math.sin(scene.now / 300);
      diamondPath(ctx, cx, topCy);
      ctx.globalAlpha = stripeAlpha * 0.22;
      ctx.fillStyle = SIGNAL_GREEN;
      ctx.fill();
      ctx.globalAlpha = 1;
      drawDiamondTexture(ctx, burnArt, cx, topCy, 0, 0, burnArt.width);
      diamondPath(ctx, cx, topCy);
      ctx.globalAlpha = stripeAlpha * pulse;
      ctx.strokeStyle = SIGNAL_GREEN;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      ctx.save();
      diamondPath(ctx, cx, topCy);
      ctx.clip();
      ctx.globalAlpha = stripeAlpha;
      ctx.fillStyle = SIGNAL_GREEN;
      for (let sy = -TILE_H / 2 + 4; sy < TILE_H / 2; sy += 6) {
        ctx.fillRect(cx - TILE_W / 2, topCy + sy, TILE_W, 2);
      }
      ctx.restore();
    }
  }

  for (const key of scene.armedVents) {
    if (!seen(key)) continue;
    const g = parseKey(key);
    if (!tileDrawn(scene.board, scene.fog, scene.now, g.x, g.y)) continue;
    let alpha = 0.85;
    if (scene.fog) alpha *= revealAlpha(scene.now, scene.fog.revealed.get(key));
    const s = toScreen(g);
    const cx = s.x + camera.x;
    const topCy = s.y + camera.y - tileRaise(scene.board, g.x, g.y);
    const pulse = 0.75 + 0.25 * Math.sin(scene.now / 300);
    ctx.save();
    diamondPath(ctx, cx, topCy);
    ctx.clip();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = SIGNAL_GREEN;
    for (let sy = -TILE_H / 2 + 4; sy < TILE_H / 2; sy += 6) {
      ctx.fillRect(cx - TILE_W / 2, topCy + sy, TILE_W, 2);
    }
    ctx.restore();
    diamondPath(ctx, cx, topCy);
    ctx.globalAlpha = alpha * pulse;
    ctx.strokeStyle = SIGNAL_GREEN;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const gravArt = statusTileTexture('gravwell');
  if (gravArt) {
    for (const key of scene.gravWellTiles) {
      if (!seen(key)) continue;
      const g = parseKey(key);
      if (!tileDrawn(scene.board, scene.fog, scene.now, g.x, g.y)) continue;
      let zoneAlpha = 0.55;
      if (scene.fog) zoneAlpha *= revealAlpha(scene.now, scene.fog.revealed.get(key));
      const s = toScreen(g);
      const cx = s.x + camera.x;
      const topCy = s.y + camera.y - tileRaise(scene.board, g.x, g.y);
      ctx.globalAlpha = zoneAlpha;
      drawDiamondTexture(ctx, gravArt, cx, topCy, 0, 0, gravArt.width);
      ctx.globalAlpha = 1;
    }
  }

  if (scene.showThreat) {
    drawThreatRegion(ctx, scene, camera, seen);
  }
  if (scene.telegraph) {
    drawTelegraph(
      ctx,
      scene.telegraph,
      scene.telegraphIcon,
      scene.board,
      camera,
      scene.now,
      seen,
      scene.colorblind,
    );
  }
  if (scene.echoTelegraph.length > 0) {
    drawTelegraph(ctx, { tiles: scene.echoTelegraph, pattern: 'echo' }, scene.telegraphIcon, scene.board, camera, scene.now, seen, scene.colorblind);
  }
  if (scene.chargeTiles.size > 0) {
    drawCharges(ctx, scene.chargeTiles, scene.board, camera, scene.now, seen);
  }
  if (scene.reachable.size > 0) {
    drawReachRegion(ctx, scene, camera);
  }
  drawTargetHighlights(ctx, scene, camera);
  drawTutorialGlow(ctx, scene, camera);
  if (scene.intent) {
    drawIntent(ctx, scene.intent, camera);
  }
  if (scene.pendingPath && scene.pendingPath.length > 0) {
    drawPendingPath(ctx, scene.pendingPath, camera);
  }
  if (scene.rejectedTiles.length > 0) {
    drawRejectedTiles(ctx, scene.rejectedTiles, camera);
  }

  drawUnits(ctx, scene, camera, boardZoom);

  for (const glow of scene.glows) {
    drawGlow(ctx, glow, camera);
  }
  if (scene.ring) {
    drawRing(ctx, scene.ring, camera);
  }
  if (scene.projectile) {
    drawProjectile(ctx, scene.projectile, camera);
  }
  for (const floater of scene.floaters) {
    drawFloater(ctx, floater, camera);
  }
}