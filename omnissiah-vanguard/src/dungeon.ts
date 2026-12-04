import type { TileKind } from './board';
import { chebyshev } from './combat';
import type { BiomeId } from './encounters';
import type { GridPos } from './projection';
import { tileKey } from './threat';

export type RoomType = 'start' | 'combat' | 'shrine' | 'conclave' | 'exit';

export interface Room {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  center: GridPos;
  type: RoomType;
  cleared?: boolean;
  boss?: boolean;
  commander?: boolean;
  congregation?: boolean;
  packSeed?: number;
}

export function roomPackSeed(floorNumber: number, roomId: string, runSeed: number): number {
  let hash = (runSeed ^ 0x811c9dc5) >>> 0;
  const key = `${floorNumber}:${roomId}`;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export type TerrainIdentity = 'vent' | 'shrine' | 'console';

export interface DungeonFloor {
  board: TileKind[][];
  rooms: Room[];
  startRoomId: string;
  gridW: number;
  gridH: number;
  entry?: GridPos;
  terrain: TerrainIdentity | null;
}

export function deriveFloorTerrain(board: TileKind[][]): TerrainIdentity | null {
  const seen = new Set<TileKind>();
  for (const row of board) for (const tile of row) seen.add(tile);
  if (seen.has('shrine')) return 'shrine';
  if (seen.has('console')) return 'console';
  if (seen.has('hazard')) return 'vent';
  return null;
}

export interface Door {
  roomId: string;
  tiles: GridPos[];
}

const SMALL_GRID = { w: 27, h: 17 };
const LARGE_GRID = { w: 31, h: 19 };
const SMALL_ROOM = { minW: 7, maxW: 9, minH: 5, maxH: 6 };
const SMALL_VAULT_ROOM = { minW: 7, maxW: 8, minH: 5, maxH: 5 };
const LARGE_ROOM = { minW: 7, maxW: 10, minH: 5, maxH: 7 };
const LARGE_VAULT_ROOM = { minW: 7, maxW: 8, minH: 5, maxH: 6 };
const FALLBACK_ROOM = { minW: 3, maxW: 3, minH: 3, maxH: 3 };
const COMBAT_FALLBACK_ROOM = { minW: 7, maxW: 7, minH: 5, maxH: 5 };
const SKELETON_ROOM_SMALL = { w: 7, h: 5 };
const SKELETON_ROOM_LARGE = { w: 9, h: 6 };
const SKELETON_SANCTUM = { w: 7, h: 5 };
const MIN_COMBAT_ROOMS = 2;
const MAX_COMBAT_ROOMS = 3;
const MIN_HAZARDS = 2;
const MAX_HAZARDS = 4;
const PLACE_ATTEMPTS = 400;
const GEN_ATTEMPTS = 40;
const SPAWNABLE_TILES = 4;
const FREE_ROOM_TILES = 16;
const CLUSTER_CHANCE = 0.65;
const CONSOLE_CHANCE = 0.35;
const CORRIDOR_REACH = 6;
const CORRIDOR_BENDS = 1;

export function floorGridSize(floorNumber: number): { w: number; h: number } {
  return floorNumber <= 2 ? { ...SMALL_GRID } : { ...LARGE_GRID };
}

export function generateFloor(floorNumber: number, rng: () => number, biome: BiomeId = 'tomb'): DungeonFloor {
  const { w: gridW, h: gridH } = floorGridSize(floorNumber);
  const combatSizes = floorNumber <= 2 ? SMALL_ROOM : LARGE_ROOM;
  const vaultSizes = floorNumber <= 2 ? SMALL_VAULT_ROOM : LARGE_VAULT_ROOM;
  const branches = MIN_COMBAT_ROOMS + Math.floor(rng() * (MAX_COMBAT_ROOMS - MIN_COMBAT_ROOMS + 1));
  for (let attempt = 0; attempt < GEN_ATTEMPTS; attempt++) {
    const plan = assemblePlan({
      gridW,
      gridH,
      branches,
      combatSizes,
      vaultSizes,
      freeTileFloor: FREE_ROOM_TILES,
      biome,
      rng,
    });
    if (plan) return plan;
  }
  return fallbackFloor(floorNumber, gridW, gridH, vaultSizes, biome, rng);
}

interface RoomSizes {
  minW: number;
  maxW: number;
  minH: number;
  maxH: number;
}

interface PlanSpec {
  gridW: number;
  gridH: number;
  branches: number;
  combatSizes: RoomSizes;
  vaultSizes: RoomSizes;
  freeTileFloor: number;
  biome: BiomeId;
  rng: () => number;
}

function assemblePlan(spec: PlanSpec): DungeonFloor | null {
  const { gridW, gridH, branches, combatSizes, vaultSizes, freeTileFloor, biome, rng } = spec;
  const board = blankBoard(gridW, gridH);
  const rooms: Room[] = [];
  placeRoom(rooms, board, gridW, gridH, vaultSizes, rng, 'start');
  placeExitRoom(rooms, board, gridW, gridH, vaultSizes);
  for (let i = 0; i < branches; i++) {
    placeRoom(rooms, board, gridW, gridH, combatSizes, rng, 'combat');
  }
  placeRoom(rooms, board, gridW, gridH, vaultSizes, rng, rng() < 0.5 ? 'shrine' : 'conclave');
  const sanctum = rooms.some((r) => r.type === 'shrine' || r.type === 'conclave');
  if (rooms.length < MIN_COMBAT_ROOMS + 3 || !sanctum) return null;
  carveCorridors(board, rooms, rng);
  if (!fillRoomCorners(board, rooms)) return null;
  decorate(board, rooms, rng, biome);
  placeSanctumTiles(board, rooms);
  if (!rooms.every((r) => r.type !== 'combat' || countFreeRoomTiles(board, r) >= freeTileFloor)) {
    return null;
  }
  const sealedRooms = rooms.map((room) =>
    room.type === 'combat' ? { ...room, packSeed: (rng() * 0x100000000) >>> 0 } : room,
  );
  return { board, rooms: sealedRooms, startRoomId: rooms[0]!.id, gridW, gridH, terrain: deriveFloorTerrain(board) };
}

function fallbackFloor(
  floorNumber: number,
  gridW: number,
  gridH: number,
  vaultSizes: RoomSizes,
  biome: BiomeId,
  rng: () => number,
): DungeonFloor {
  for (let attempt = 0; attempt < GEN_ATTEMPTS; attempt++) {
    const plan = assemblePlan({
      gridW,
      gridH,
      branches: MIN_COMBAT_ROOMS,
      combatSizes: COMBAT_FALLBACK_ROOM,
      vaultSizes,
      freeTileFloor: SPAWNABLE_TILES,
      biome,
      rng,
    });
    if (plan) return plan;
  }
  return skeletonFloor(floorNumber, rng);
}

function skeletonFloor(floorNumber: number, rng: () => number): DungeonFloor {
  const { w: gridW, h: gridH } = floorGridSize(floorNumber);
  const size = floorNumber <= 2 ? SKELETON_ROOM_SMALL : SKELETON_ROOM_LARGE;
  const board = blankBoard(gridW, gridH);
  const rooms: Room[] = [];
  addSkeletonRoom(rooms, board, 'start', 2, 2, size);
  addSkeletonRoom(rooms, board, 'exit', gridW - 2 - size.w, gridH - 2 - size.h, size);
  addSkeletonRoom(rooms, board, 'combat', gridW - 2 - size.w, 2, size);
  addSkeletonRoom(rooms, board, 'combat', 2, gridH - 2 - size.h, size);
  addSkeletonRoom(
    rooms,
    board,
    rng() < 0.5 ? 'shrine' : 'conclave',
    (gridW - SKELETON_SANCTUM.w) >> 1,
    (gridH - SKELETON_SANCTUM.h) >> 1,
    SKELETON_SANCTUM,
  );
  const start = rooms[0]!.center;
  for (let i = 1; i < rooms.length; i++) {
    const leg = { x: start.x, y: rooms[i]!.center.y };
    carveLine(board, rooms[i]!.center, leg);
    carveLine(board, leg, start);
  }
  placeSanctumTiles(board, rooms);
  const sealedRooms = rooms.map((room) =>
    room.type === 'combat' ? { ...room, packSeed: (rng() * 0x100000000) >>> 0 } : room,
  );
  const floor: DungeonFloor = {
    board,
    rooms: sealedRooms,
    startRoomId: rooms[0]!.id,
    gridW,
    gridH,
    terrain: deriveFloorTerrain(board),
  };
  if (!allFloorReachable(board, start)) {
    throw new Error('floor generation failed to build a valid plan');
  }
  return floor;
}

function addSkeletonRoom(
  rooms: Room[],
  board: TileKind[][],
  type: RoomType,
  x: number,
  y: number,
  size: { w: number; h: number },
): Room {
  const room: Room = {
    id: `r${rooms.length + 1}`,
    type,
    x,
    y,
    w: size.w,
    h: size.h,
    center: { x: x + (size.w >> 1), y: y + (size.h >> 1) },
  };
  rooms.push(room);
  carveRoom(board, room);
  return room;
}

function blankBoard(gridW: number, gridH: number): TileKind[][] {
  return Array.from({ length: gridH }, () => new Array<TileKind>(gridW).fill('wall'));
}

function roomFits(rooms: Room[], x: number, y: number, w: number, h: number): boolean {
  return rooms.every(
    (r) => x + w + 1 <= r.x || r.x + r.w + 1 <= x || y + h + 1 <= r.y || r.y + r.h + 1 <= y,
  );
}

function placeRoom(
  rooms: Room[],
  board: TileKind[][],
  gridW: number,
  gridH: number,
  sizes: RoomSizes,
  rng: () => number,
  type: RoomType,
): Room | null {
  const rect = attemptRoom(rooms, gridW, gridH, sizes, rng)
    ?? attemptRoom(rooms, gridW, gridH, type === 'combat' ? COMBAT_FALLBACK_ROOM : FALLBACK_ROOM, rng);
  if (!rect) return null;
  const room: Room = { id: `r${rooms.length + 1}`, type, ...rect };
  rooms.push(room);
  carveRoom(board, room);
  return room;
}

function attemptRoom(
  rooms: Room[],
  gridW: number,
  gridH: number,
  sizes: RoomSizes,
  rng: () => number,
): { x: number; y: number; w: number; h: number; center: GridPos } | null {
  for (let i = 0; i < PLACE_ATTEMPTS; i++) {
    const w = sizes.minW + Math.floor(rng() * (sizes.maxW - sizes.minW + 1));
    const h = sizes.minH + Math.floor(rng() * (sizes.maxH - sizes.minH + 1));
    const x = 1 + Math.floor(rng() * (gridW - 1 - w));
    const y = 1 + Math.floor(rng() * (gridH - 1 - h));
    if (!roomFits(rooms, x, y, w, h)) continue;
    return { x, y, w, h, center: { x: x + (w >> 1), y: y + (h >> 1) } };
  }
  return null;
}

function placeExitRoom(
  rooms: Room[],
  board: TileKind[][],
  gridW: number,
  gridH: number,
  sizes: RoomSizes,
): void {
  const start = rooms[0]!.center;
  let best: { x: number; y: number; w: number; h: number; center: GridPos } | null = null;
  let bestDist = -1;
  for (let w = sizes.minW; w <= sizes.maxW; w++) {
    for (let h = sizes.minH; h <= sizes.maxH; h++) {
      for (let y = 1; y + h <= gridH - 1; y++) {
        for (let x = 1; x + w <= gridW - 1; x++) {
          if (!roomFits(rooms, x, y, w, h)) continue;
          const center = { x: x + (w >> 1), y: y + (h >> 1) };
          const dist = chebyshev(center, start);
          if (dist > bestDist) {
            bestDist = dist;
            best = { x, y, w, h, center };
          }
        }
      }
    }
  }
  if (!best) return;
  const room: Room = {
    id: `r${rooms.length + 1}`,
    x: best.x,
    y: best.y,
    w: best.w,
    h: best.h,
    center: best.center,
    type: 'exit',
  };
  rooms.push(room);
  carveRoom(board, room);
}

function carveRoom(board: TileKind[][], room: Room): void {
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      board[y]![x] = 'floor';
    }
  }
}

function carveCorridors(board: TileKind[][], rooms: Room[], rng: () => number): void {
  for (let i = 1; i < rooms.length; i++) {
    let nearest = 0;
    for (let j = 1; j < i; j++) {
      if (chebyshev(rooms[i]!.center, rooms[j]!.center) < chebyshev(rooms[i]!.center, rooms[nearest]!.center)) {
        nearest = j;
      }
    }
    const a = rooms[i]!.center;
    const b = rooms[nearest]!.center;
    const mids: GridPos[] = [];
    const [x1, x2] = a.x < b.x ? [a.x, b.x] : [b.x, a.x];
    const [y1, y2] = a.y < b.y ? [a.y, b.y] : [b.y, a.y];
    for (let x = x1; x <= x2; x++) mids.push({ x, y: a.y });
    for (let y = y1; y <= y2; y++) mids.push({ x: a.x, y });
    const clean = mids.filter(
      (m) => !crossesRingCorner(rooms, a, m) && !crossesRingCorner(rooms, m, b),
    );
    const mid = clean.length > 0
      ? clean[Math.floor(rng() * clean.length)]!
      : mids[Math.floor(rng() * mids.length)]!;
    carveLine(board, a, mid);
    carveLine(board, mid, b);
  }
}

function crossesRingCorner(rooms: Room[], from: GridPos, to: GridPos): boolean {
  const dx = Math.sign(to.x - from.x);
  const dy = Math.sign(to.y - from.y);
  let x = from.x;
  let y = from.y;
  while (x !== to.x || y !== to.y) {
    if (x !== to.x) x += dx;
    else if (y !== to.y) y += dy;
    if (isRingCorner(rooms, { x, y })) return true;
  }
  return false;
}

function isRingCorner(rooms: Room[], p: GridPos): boolean {
  return rooms.some(
    (room) => (p.x === room.x - 1 || p.x === room.x + room.w)
      && (p.y === room.y - 1 || p.y === room.y + room.h),
  );
}

function carveLine(board: TileKind[][], from: GridPos, to: GridPos): void {
  const dx = Math.sign(to.x - from.x);
  const dy = Math.sign(to.y - from.y);
  let x = from.x;
  let y = from.y;
  carve(board, x, y);
  while (x !== to.x) {
    x += dx;
    carve(board, x, y);
  }
  while (y !== to.y) {
    y += dy;
    carve(board, x, y);
  }
}

function carve(board: TileKind[][], x: number, y: number): void {
  if (board[y]?.[x] === 'wall') board[y]![x] = 'floor';
}

function fillRoomCorners(board: TileKind[][], rooms: Room[]): boolean {
  const start = rooms[0]!.center;
  const fills: Array<[number, number, TileKind]> = [];
  for (const room of rooms) {
    for (const [cx, cy] of [
      [room.x - 1, room.y - 1],
      [room.x + room.w, room.y - 1],
      [room.x - 1, room.y + room.h],
      [room.x + room.w, room.y + room.h],
    ] as const) {
      if (board[cy]?.[cx] !== 'floor') continue;
      fills.push([cx, cy, board[cy]![cx]]);
      board[cy]![cx] = 'wall';
    }
  }
  if (allFloorReachable(board, start)) return true;
  for (const [cx, cy, tile] of fills) board[cy]![cx] = tile;
  return false;
}

function decorate(board: TileKind[][], rooms: Room[], rng: () => number, biome: BiomeId): void {
  const start = rooms[0]!.center;
  for (const room of rooms) {
    if (room.type === 'start') continue;
    if (room.type === 'combat') placeSignatureFeature(board, rooms, start, room, rng, biome);
    if (rng() < CLUSTER_CHANCE) {
      const count = 1 + Math.floor(rng() * 2);
      let seed = pickTile(board, room, rng, (p) => !isRoomCenter(rooms, p));
      for (let i = 0; i < count && seed; i++) {
        if (tryWall(board, rooms, start, seed)) {
          seed = neighborFloor(board, seed, rng, (p) => !isRoomCenter(rooms, p));
        } else break;
      }
    }
  }
  for (const room of rooms) {
    if (room.type !== 'combat' || rng() >= CONSOLE_CHANCE) continue;
    const pos = pickTile(
      board,
      room,
      rng,
      (p) => !isRoomCenter(rooms, p) && !isRoomCorner(room, p),
    );
    if (pos) board[pos.y]![pos.x] = 'console';
  }
  if (biome === 'foundry') placeDatastacks(board, rooms, rng);
  const hazards = MIN_HAZARDS + Math.floor(rng() * (MAX_HAZARDS - MIN_HAZARDS + 1));
  const candidates = rooms.flatMap((room) =>
    roomTiles(room)
      .filter((p) => board[p.y]![p.x] === 'floor' && !isRoomCenter(rooms, p) && !isRoomCorner(room, p))
      .map((p) => ({ room, p })),
  );
  for (let i = 0; i < hazards && candidates.length > 0; i++) {
    const index = Math.floor(rng() * candidates.length);
    const { room, p: pos } = candidates.splice(index, 1)[0]!;
    board[pos.y]![pos.x] = 'hazard';
  }
}

function placeSanctumTiles(board: TileKind[][], rooms: Room[]): void {
  for (const room of rooms) {
    if (room.type === 'shrine') board[room.center.y]![room.center.x] = 'shrine';
    if (room.type === 'conclave') board[room.center.y]![room.center.x] = 'console';
  }
}

function placeDatastacks(board: TileKind[][], rooms: Room[], rng: () => number): void {
  const combatRooms = rooms.filter((r) => r.type === 'combat');
  const stacks = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < stacks && combatRooms.length > 0; i++) {
    const room = combatRooms[Math.floor(rng() * combatRooms.length)]!;
    const pos = pickTile(
      board,
      room,
      rng,
      (p) => !isRoomCenter(rooms, p) && !isRoomCorner(room, p),
    );
    if (pos) board[pos.y]![pos.x] = 'datastack';
  }
}

export function countFreeRoomTiles(board: TileKind[][], room: Room): number {
  return roomTiles(room).filter((p) => {
    const tile = board[p.y]![p.x];
    return tile !== 'wall' && tile !== 'hazard' && tile !== 'datastack';
  }).length;
}

export function roomTiles(room: Room): GridPos[] {
  const tiles: GridPos[] = [];
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      tiles.push({ x, y });
    }
  }
  return tiles;
}

function isRoomCenter(rooms: Room[], pos: GridPos): boolean {
  return rooms.some((r) => r.center.x === pos.x && r.center.y === pos.y);
}

function pickTile(
  board: TileKind[][],
  room: Room,
  rng: () => number,
  extra: (p: GridPos) => boolean,
): GridPos | null {
  const free = roomTiles(room).filter((p) => board[p.y]![p.x] === 'floor' && extra(p));
  if (free.length === 0) return null;
  return free[Math.floor(rng() * free.length)]!;
}

function neighborFloor(
  board: TileKind[][],
  pos: GridPos,
  rng: () => number,
  extra: (p: GridPos) => boolean,
): GridPos | null {
  const options: GridPos[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const p = { x: pos.x + dx, y: pos.y + dy };
      if (board[p.y]?.[p.x] === 'floor' && extra(p)) options.push(p);
    }
  }
  if (options.length === 0) return null;
  return options[Math.floor(rng() * options.length)]!;
}

function tryWall(
  board: TileKind[][],
  rooms: Room[],
  start: GridPos,
  pos: GridPos,
): boolean {
  const prev = board[pos.y]![pos.x];
  if (prev !== 'floor') return false;
  if (rooms.some((r) => r.center.x === pos.x && r.center.y === pos.y)) return false;
  const room = rooms.find((r) => inRoom(r, pos));
  if (room && isRoomCorner(room, pos)) return false;
  board[pos.y]![pos.x] = 'wall';
  if (allFloorReachable(board, start) && rooms.every((r) => spawnableTiles(board, r) >= SPAWNABLE_TILES)) {
    return true;
  }
  board[pos.y]![pos.x] = prev;
  return false;
}

function spawnableTiles(board: TileKind[][], room: Room): number {
  return roomTiles(room).filter(
    (p) => board[p.y]![p.x] !== 'wall' && chebyshev(p, room.center) > 1,
  ).length;
}

const ORTHOGONAL: ReadonlyArray<readonly [number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function inRoom(room: Room, p: GridPos): boolean {
  return p.x >= room.x && p.x < room.x + room.w && p.y >= room.y && p.y < room.y + room.h;
}

function hasRoomFloorNeighbor(board: TileKind[][], room: Room, pos: GridPos): boolean {
  return ORTHOGONAL.some(([dx, dy]) => {
    const p = { x: pos.x + dx, y: pos.y + dy };
    return inRoom(room, p) && board[p.y]?.[p.x] === 'floor';
  });
}


export type Signature = 'machinery' | 'vent';

export function pickSignature(rng: () => number): Signature {
  return rng() < 0.5 ? 'machinery' : 'vent';
}

function onRoomEdge(room: Room, p: GridPos): boolean {
  return inRoom(room, p)
    && (p.x === room.x || p.x === room.x + room.w - 1 || p.y === room.y || p.y === room.y + room.h - 1);
}

function isRoomCorner(room: Room, p: GridPos): boolean {
  return (p.x === room.x || p.x === room.x + room.w - 1)
    && (p.y === room.y || p.y === room.y + room.h - 1);
}

function countInRoom(board: TileKind[][], room: Room, tile: TileKind): number {
  return roomTiles(room).filter((p) => board[p.y]![p.x] === tile).length;
}

function signatureSatisfied(board: TileKind[][], room: Room, kind: Signature, biome: BiomeId): boolean {
  if (kind === 'machinery') return countInRoom(board, room, 'wall') >= 4;
  return countInRoom(board, room, biome === 'foundry' ? 'vent' : 'hazard') >= 3;
}

function placeMachineryCluster(
  board: TileKind[][],
  rooms: Room[],
  start: GridPos,
  room: Room,
  rng: () => number,
  biome: BiomeId,
): void {
  const edge = (p: GridPos) => onRoomEdge(room, p) && !isRoomCenter(rooms, p);
  const count = biome === 'foundry'
    ? 6 + Math.floor(rng() * 4)
    : biome === 'vault'
      ? 2 + Math.floor(rng() * 2)
      : 4 + Math.floor(rng() * 3);
  let seed = pickTile(board, room, rng, edge);
  for (let i = 0; i < count && seed; i++) {
    if (tryWall(board, rooms, start, seed)) {
      seed = neighborFloor(board, seed, rng, edge);
    } else {
      seed = pickTile(board, room, rng, edge);
    }
  }
}

function placeVentArray(board: TileKind[][], room: Room, rng: () => number, biome: BiomeId): void {
  const count = biome === 'vault' ? 5 + Math.floor(rng() * 2) : 3 + Math.floor(rng() * 2);
  const tile: TileKind = biome === 'foundry' ? 'vent' : 'hazard';
  let seed = pickTile(board, room, rng, (p) => onRoomEdge(room, p) && !isRoomCorner(room, p));
  let p = seed;
  for (let i = 0; i < count && p; i++) {
    board[p.y]![p.x] = tile;
    p = neighborFloor(board, p, rng, (q) => onRoomEdge(room, q) && !isRoomCorner(room, q));
  }
}

function placeSignatureFeature(
  board: TileKind[][],
  rooms: Room[],
  start: GridPos,
  room: Room,
  rng: () => number,
  biome: BiomeId,
): Signature {
  const first = pickSignature(rng);
  const order: Signature[] = first === 'machinery' ? ['machinery', 'vent'] : ['vent', 'machinery'];
  if (biome === 'foundry') {
    placeMachineryCluster(board, rooms, start, room, rng, biome);
    placeVentArray(board, room, rng, biome);
    if (signatureSatisfied(board, room, 'machinery', biome)) return 'machinery';
    return 'vent';
  }
  for (let pass = 0; pass < 2; pass++) {
    for (const kind of order) {
      if (kind === 'machinery') placeMachineryCluster(board, rooms, start, room, rng, biome);
      else placeVentArray(board, room, rng, biome);
      if (signatureSatisfied(board, room, kind, biome)) return kind;
    }
  }
  return order[order.length - 1]!;
}

function allFloorReachable(board: TileKind[][], from: GridPos): boolean {
  const total = board.reduce(
    (sum, row) => sum + row.filter((t) => t !== 'wall').length,
    0,
  );
  const seen = new Set<string>([tileKey(from.x, from.y)]);
  const queue: GridPos[] = [from];
  while (queue.length > 0) {
    const pos = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const p = { x: pos.x + dx, y: pos.y + dy };
      const key = tileKey(p.x, p.y);
      if (seen.has(key) || board[p.y]?.[p.x] === undefined || board[p.y]![p.x] === 'wall') continue;
      seen.add(key);
      queue.push(p);
    }
  }
  return seen.size === total;
}

export function roomAt(floor: DungeonFloor, pos: GridPos): Room | null {
  return (
    floor.rooms.find(
      (r) => pos.x >= r.x && pos.x < r.x + r.w && pos.y >= r.y && pos.y < r.y + r.h,
    ) ?? null
  );
}

export type DecalKind = 'skull' | 'cog';

const DECAL_DENSITY = 18;

function tileHash(x: number, y: number): number {
  let h = Math.imul(x + 1, 0x27d4eb2d) ^ Math.imul(y + 1, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return h >>> 0;
}

