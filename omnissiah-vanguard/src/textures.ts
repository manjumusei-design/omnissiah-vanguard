import { loadArtImage, type ArtImage } from './assets';
import type { DecalKind } from './dungeon';

const ART_ROOT = '/art/processed/';

let floor: ArtImage | null = null;
let shrineFloor: ArtImage | null = null;
let exitFloor: ArtImage | null = null;
let bossFloor: ArtImage | null = null;
let wallFace: ArtImage | null = null;
let wallTop: ArtImage | null = null;
let gate: ArtImage | null = null;
let voidBackdrop: ArtImage | null = null;
const decals: Record<DecalKind, ArtImage | null> = { skull: null, cog: null };

export type StatusTileKind = 'sanctified' | 'burn' | 'gravwell' | 'console' | 'shrine';
const statusTiles: Record<StatusTileKind, ArtImage | null> = {
  sanctified: null,
  burn: null,
  gravwell: null,
  console: null,
  shrine: null,
};

export function statusTileTexture(kind: StatusTileKind): ArtImage | null {
  return statusTiles[kind];
}

export async function loadBoardTextures(): Promise<void> {
  const [
    floorImg, shrineImg, exitImg, bossImg, faceImg, topImg, gateImg, backdropImg, skullImg, cogImg,
    sanctifiedImg, burnImg, gravwellImg, consoleImg, shrinePropImg,
  ] = await Promise.all([
    loadArtImage(ART_ROOT + 'board-floor.png'),
    loadArtImage(ART_ROOT + 'floor-shrine.png'),
    loadArtImage(ART_ROOT + 'floor-exit.png'),
    loadArtImage(ART_ROOT + 'floor-boss.png'),
    loadArtImage(ART_ROOT + 'wall-face.png'),
    loadArtImage(ART_ROOT + 'wall-top.png'),
    loadArtImage(ART_ROOT + 'tile-gate.png'),
    loadArtImage(ART_ROOT + 'void-backdrop.png'),
    loadArtImage(ART_ROOT + 'decal-skull.png'),
    loadArtImage(ART_ROOT + 'decal-cog.png'),
    loadArtImage(ART_ROOT + 'tile-sanctified.png'),
    loadArtImage(ART_ROOT + 'tile-burn.png'),
    loadArtImage(ART_ROOT + 'tile-gravwell.png'),
    loadArtImage(ART_ROOT + 'tile-console.png'),
    loadArtImage(ART_ROOT + 'tile-shrine.png'),
  ]);
  floor = floorImg;
  shrineFloor = shrineImg;
  exitFloor = exitImg;
  bossFloor = bossImg;
  wallFace = faceImg;
  wallTop = topImg;
  gate = gateImg;
  voidBackdrop = backdropImg;
  decals.skull = skullImg;
  decals.cog = cogImg;
  statusTiles.sanctified = sanctifiedImg;
  statusTiles.burn = burnImg;
  statusTiles.gravwell = gravwellImg;
  statusTiles.console = consoleImg;
  statusTiles.shrine = shrinePropImg;
}

export function floorTexture(): ArtImage | null {
  return floor;
}

export function shrineFloorTexture(): ArtImage | null {
  return shrineFloor;
}

export function exitFloorTexture(): ArtImage | null {
  return exitFloor;
}

export function bossFloorTexture(): ArtImage | null {
  return bossFloor;
}

export function wallFaceTexture(): ArtImage | null {
  return wallFace;
}

export function wallTopTexture(): ArtImage | null {
  return wallTop;
}

export function gateTexture(): ArtImage | null {
  return gate;
}

export function voidBackdropTexture(): ArtImage | null {
  return voidBackdrop;
}

export function decalTexture(kind: DecalKind): ArtImage | null {
  return decals[kind];
}

