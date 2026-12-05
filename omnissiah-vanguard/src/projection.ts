export interface GridPos {
  x: number;
  y: number;
}

export interface ScreenPos {
  x: number;
  y: number;
}

export const TILE_W = 96;

const DEFAULT_TILE_H = 56;

export const TILE_H = readRatioOverride();

function readRatioOverride(): number {
  if (typeof location === 'undefined') return DEFAULT_TILE_H;
  const raw = new URLSearchParams(location.search).get('ratio');
  if (raw === null) return DEFAULT_TILE_H;
  const ratio = Number.parseFloat(raw);
  if (!Number.isFinite(ratio) || ratio <= 0) return DEFAULT_TILE_H;
  return Math.round(TILE_W / ratio);
}

export function toScreen(g: GridPos): ScreenPos {
  return {
    x: (g.x - g.y) * (TILE_W / 2),
    y: (g.x + g.y) * (TILE_H / 2),
  };
}

export function snapToPixel(p: ScreenPos): ScreenPos {
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

export function toGrid(s: ScreenPos): GridPos {
  return {
    x: Math.round(s.x / TILE_W + s.y / TILE_H),
    y: Math.round(s.y / TILE_H - s.x / TILE_W),
  };
}

export interface SpriteHit {
  pos: GridPos;
  foot: ScreenPos;
  band: { left: number; top: number; right: number; bottom: number };
}

export function spriteBodyGridAt(click: ScreenPos, hits: readonly SpriteHit[]): GridPos | null {
  let best: SpriteHit | null = null;
  for (const hit of hits) {
    if (click.x < hit.band.left || click.x > hit.band.right) continue;
    if (click.y < hit.band.top || click.y > hit.band.bottom) continue;
    if (best === null || hit.foot.y > best.foot.y) best = hit;
  }
  return best === null ? null : { ...best.pos };
}

export function clampCameraToGrid(
  x: number,
  y: number,
  cols: number,
  rows: number,
  viewW: number,
  viewH: number,
  topPad: number,
): ScreenPos {
  const halfW = TILE_W / 2;
  const halfH = TILE_H / 2;
  return {
    x: axisClamp(x, -(rows - 1) * halfW - halfW, (cols - 1) * halfW + halfW, viewW),
    y: axisClamp(y, -halfH - topPad, (cols + rows - 2) * halfH + halfH, viewH),
  };
}

function axisClamp(desired: number, min: number, max: number, view: number): number {
  if (max - min <= view) return view / 2 - (min + max) / 2;
  return Math.min(Math.max(desired, view - max), -min);
}

export function readField<T>(name: string, limitations: string[], compute: () => T): T | null {
  try {
    return compute();
  } catch (error) {
    limitations.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}
