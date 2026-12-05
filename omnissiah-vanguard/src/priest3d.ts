// ai did the rigging for me 
import { loadArtImage, type ArtImage } from './assets';
import type { Facing } from './units';

export const PRIEST3D_POSES = ['idle', 'run0', 'run1', 'run2', 'run3', 'castA', 'castB'] as const;

export type Priest3DPose = (typeof PRIEST3D_POSES)[number];

export const PRIEST3D_DEGREES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export const PRIEST3D_SCALE = 2;

export interface Priest3DFrame {
  pose: Priest3DPose;
  deg: number;
}

export function octantDeg(dx: number, dy: number, fallbackDeg: number): number {
  if (dx === 0 && dy === 0) return fallbackDeg;
  const angle = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
  return (45 - Math.round(angle / 45) * 45 + 360) % 360;
}

export function facingOctantToDeg(f: Facing): number {
  return (45 - 45 * f + 360) % 360;
}

export function selectPriest3DFrame(
  facingDeg: number,
  phase: number,
  moving: boolean,
  cast: number,
): Priest3DFrame {
  const pose: Priest3DPose = cast > 0.5
    ? 'castA'
    : cast > 0
      ? 'castB'
      : moving
        ? `run${Math.floor(phase * 4) % 4}` as Priest3DPose
        : 'idle';
  return { pose, deg: facingDeg };
}

const frames = new Map<string, ArtImage>();
let loadPromise: Promise<void> | null = null;
let loaded = false;

function frameUrl(pose: Priest3DPose, deg: number): string {
  return `/art/processed/priest3d-${pose}-${deg}.png`;
}

function frameKey(pose: Priest3DPose, deg: number): string {
  return `${pose}-${deg}`;
}

export async function loadPriest3DFrames(): Promise<void> {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const slots = PRIEST3D_POSES.flatMap((pose) =>
      PRIEST3D_DEGREES.map((deg) => ({ key: frameKey(pose, deg), url: frameUrl(pose, deg) })));
    const images = await Promise.all(slots.map((slot) => loadArtImage(slot.url)));
    for (const [i, image] of images.entries()) {
      if (image) frames.set(slots[i]!.key, image);
    }
    loaded = true;
  })();
  return loadPromise;
}

export function priest3DReady(): boolean {
  return loaded;
}

export function drawPriest3D(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  facingDeg: number,
  phase: number,
  moving: boolean,
  cast: number,
): void {
  const { pose, deg } = selectPriest3DFrame(facingDeg, phase, moving, cast);
  const image = frames.get(frameKey(pose, deg)) ?? frames.get(frameKey('idle', 0));
  if (!image) return;
  const w = image.width * PRIEST3D_SCALE;
  const h = image.height * PRIEST3D_SCALE;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, px - w / 2, py - h, w, h);
}
