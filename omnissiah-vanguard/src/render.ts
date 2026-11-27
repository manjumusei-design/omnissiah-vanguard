import {
  BOARD_COLS,
  BOARD_ROWS,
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
  SIGNAL_GREEN,
  SLATE_DARK,
  VOID_DARK,
} from './palette';
import { TILE_H, TILE_W, toScreen, type GridPos, type ScreenPos } from './projection';
import {
  drawEnemy,
  drawPixelRect,
  drawRig,
  drawShadow,
  drawTurret,
  enemySpriteTopRow,
  PRIEST_SCALE,
} from './rig';
import { ENEMY_TYPES, type EnemyTypeId } from './enemies';
import {
  floorTexture,
  wallFaceTexture,
  wallTopTexture,
} from './textures';
import type { ArtImage } from './assets';
import type { Facing, UnitTypeId } from './units';

const WALL_HEIGHT = 24;
const RAISED_HEIGHT = 10;

export const PRIEST_FOOT_OFFSET = 8;

export interface Camera {
  x: number;
  y: number;
}

export interface UnitView {
  id: string;
  typeId: UnitTypeId;
  foot: ScreenPos;
  facing: Facing;
  phase: number;
  moving: boolean;
  hpRatio: number;
  label: string | null;
  showHpBar: boolean;
  flash: number;
  alpha: number;
  tint?: number;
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

export interface Scene {
  board: TileKind[][];
  threat: Map<string, number>;
  showThreat: boolean;
  reachable: Set<string>;
  units: UnitView[];
  turrets: GridPos[];
  sanctified: Set<string>;
  targetTiles: Set<string>;
  targetEnemies: Set<string>;
  intent: IntentView | null;
  pendingPath: GridPos[] | null;
  floaters: FloaterView[];
  projectile: ProjectileView | null;
  ring: { grid: GridPos; age: number } | null;
  glows: GlowView[];
}

export const TURRET_FOOT_OFFSET = 6;

export function tileRaise(board: TileKind[][], x: number, y: number): number {
  const tile = board[y]?.[x];
  if (tile === 'wall') return WALL_HEIGHT;
  if (tile === 'raised') return RAISED_HEIGHT;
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
): void {
  diamondPath(ctx, cx, cy, TILE_W + 2, TILE_H + 2);
  ctx.fillStyle = VOID_DARK;
  ctx.fill();
  const tex = floorTexture();
  if (tex) {
    const s = floorSample(gx, gy);
    drawDiamondTexture(ctx, tex, cx, cy, s.sx, s.sy, FLOOR_SAMPLE);
    diamondPath(ctx, cx, cy);
    ctx.globalAlpha = light ? 0.25 : 0.75;
    ctx.fillStyle = light ? ASH_GRAY : VOID_DARK;
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    diamondPath(ctx, cx, cy);
    ctx.fillStyle = light ? ASH_GRAY : SLATE_DARK;
    ctx.fill();
  }
  ctx.strokeStyle = NEAR_BLACK;
  ctx.lineWidth = 1;
  ctx.stroke();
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

function drawTile(
  ctx: CanvasRenderingContext2D,
  board: TileKind[][],
  x: number,
  y: number,
  camera: Camera,
): void {
  const kind = board[y]?.[x];
  if (!kind) return;
  const s = toScreen({ x, y });
  const cx = s.x + camera.x;
  const cy = s.y + camera.y;
  const topCy = cy - tileRaise(board, x, y);
  const light = (x + y) % 2 === 0;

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
    case 'raised':
      drawBlockSides(ctx, cx, cy, RAISED_HEIGHT);
      drawFloorDiamond(ctx, cx, topCy, light, x, y);
      diamondPath(ctx, cx, topCy);
      ctx.strokeStyle = BRASS;
      ctx.stroke();
      break;
    case 'hazard':
      drawFloorDiamond(ctx, cx, topCy, light, x, y);
      ctx.save();
      diamondPath(ctx, cx, topCy);
      ctx.clip();
      ctx.fillStyle = SIGNAL_GREEN;
      for (let sy = -TILE_H / 2 + 4; sy < TILE_H / 2; sy += 6) {
        ctx.fillRect(cx - TILE_W / 2, topCy + sy, TILE_W, 2);
      }
      ctx.restore();
      break;
    case 'console':
      drawFloorDiamond(ctx, cx, topCy, light, x, y);
      drawPixelRect(ctx, cx - 9, topCy - 15, 18, 11, NEAR_BLACK);
      drawPixelRect(ctx, cx - 8, topCy - 14, 16, 9, GUNMETAL);
      drawPixelRect(ctx, cx - 5, topCy - 12, 8, 4, SIGNAL_GREEN);
      break;
    case 'shrine':
      drawFloorDiamond(ctx, cx, topCy, light, x, y);
      drawPixelRect(ctx, cx - 4, topCy - 19, 8, 27, NEAR_BLACK);
      drawPixelRect(ctx, cx - 3, topCy - 18, 6, 25, DEEP_RED);
      drawPixelRect(ctx, cx - 1, topCy - 18, 2, 25, DARK_CRIMSON);
      drawPixelRect(ctx, cx - 3, topCy + 4, 6, 2, NEAR_BLACK);
      break;
    case 'floor':
      drawFloorDiamond(ctx, cx, topCy, light, x, y);
      break;
  }
}

function drawThreat(ctx: CanvasRenderingContext2D, g: GridPos, camera: Camera, cover: number): void {
  const s = toScreen(g);
  diamondPath(ctx, s.x + camera.x, s.y + camera.y);
  if (cover >= 3) {
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = PALE_GREEN;
    ctx.fill();
  } else if (cover === 2) {
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = PALE_GREEN;
    ctx.fill();
  }
  ctx.globalAlpha = cover === 1 ? 0.35 : 0.55;
  ctx.strokeStyle = SIGNAL_GREEN;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.globalAlpha = 1;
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

function parseKey(key: string): GridPos {
  const [xs, ys] = key.split(',');
  return { x: Number(xs), y: Number(ys) };
}

function drawTargetHighlights(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera): void {
  for (const key of scene.targetTiles) {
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

function drawUnitView(ctx: CanvasRenderingContext2D, unit: UnitView, camera: Camera): void {
  const px = unit.foot.x + camera.x;
  const py = unit.foot.y + camera.y;
  if (unit.typeId === 'techpriest') {
    drawShadow(ctx, px, py, PRIEST_SCALE);
    drawRig(ctx, px, py, unit.facing, unit.phase, unit.moving);
    return;
  }
  drawEnemy(ctx, unit.typeId as EnemyTypeId, px, py, unit.phase, {
    flip: unit.facing === 3,
    alpha: unit.alpha,
    flash: unit.flash,
    tint: unit.tint,
  });
}

const LABEL_BAR_GAP_PX = 4;
const LABEL_FONT = '9px "Courier New", monospace';
const LABEL_BASELINE_TO_PILL_TOP = 9;
const PILL_PAD_X = 3;

function drawUnits(ctx: CanvasRenderingContext2D, scene: Scene, camera: Camera): void {
  const entries: Array<{ y: number; paint: () => void }> = [];
  for (const unit of scene.units) {
    entries.push({ y: unit.foot.y, paint: () => drawUnitView(ctx, unit, camera) });
  }
  for (const pos of scene.turrets) {
    const foot = tileFoot(scene.board, pos, TURRET_FOOT_OFFSET);
    entries.push({ y: foot.y, paint: () => drawTurret(ctx, foot.x + camera.x, foot.y + camera.y) });
  }
  entries.sort((a, b) => a.y - b.y);
  for (const entry of entries) entry.paint();

  for (const unit of scene.units) {
    if (!unit.showHpBar) continue;
    const typeId = unit.typeId as EnemyTypeId;
    const type = ENEMY_TYPES[typeId];
    const px = unit.foot.x + camera.x;
    const headY = unit.foot.y + camera.y - (31 - enemySpriteTopRow(typeId)) * type.scale;
    const barY = headY - LABEL_BAR_GAP_PX;
    if (unit.label) {
      ctx.font = LABEL_FONT;
      ctx.textAlign = 'center';
      const textWidth = ctx.measureText(unit.label).width;
      ctx.globalAlpha = 0.72;
      drawPixelRect(
        ctx,
        px - textWidth / 2 - PILL_PAD_X,
        barY - LABEL_BASELINE_TO_PILL_TOP,
        textWidth + PILL_PAD_X * 2,
        11,
        NEAR_BLACK,
      );
      ctx.globalAlpha = 1;
      ctx.fillStyle = BONE;
      ctx.fillText(unit.label, px, barY -4);
      ctx.textAlign = 'left';
    }
    drawPixelRect(ctx, px - 16, barY, 32, 4, NEAR_BLACK);
    const fill = Math.round(30 * Math.max(0, Math.min(1, unit.hpRatio)));
    if (fill > 0) drawPixelRect(ctx, px - 15, barY + 1, fill, 2, DEEP_RED);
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

export function drawScene(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  camera: Camera,
  background: HTMLCanvasElement,
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(background, 0, 0);

  for (let sum = 0; sum <= BOARD_COLS + BOARD_ROWS - 2; sum++) {
    for (let x = Math.max(0, sum - (BOARD_ROWS - 1)); x <= Math.min(BOARD_COLS - 1, sum); x++) {
      const y = sum - x;
      if (scene.board[y]?.[x]) {
        drawTile(ctx, scene.board, x, y, camera);
      }
    }
  }

  for (const key of scene.sanctified) {
    const g = parseKey(key);
    const s = toScreen(g);
    diamondPath(ctx, s.x + camera.x, s.y + camera.y - tileRaise(scene.board, g.x, g.y));
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (scene.showThreat) {
    for (const [key, cover] of scene.threat) {
      drawThreat(ctx, parseKey(key), camera, cover);
    }
  }
  const movePending = scene.pendingPath !== null && scene.pendingPath.length > 0;
  for (const key of scene.reachable) {
    drawReachable(ctx, parseKey(key), camera, movePending ? 0.3 : 1);
  }
  drawTargetHighlights(ctx, scene, camera);
  if (scene.intent) {
    drawIntent(ctx, scene.intent, camera);
  }
  if (scene.pendingPath && scene.pendingPath.length > 0) {
    drawPendingPath(ctx, scene.pendingPath, camera);
  }

  drawUnits(ctx, scene, camera);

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
