import { isBlocked, type TileKind } from './board';
import { chebyshev, facingFromDelta, type Facing } from './combat';
import type { EnemyTypeId } from './enemies';
import type { GridPos } from './projection';

export interface EncounterSlot {
  typeId: EnemyTypeId;
  elite: boolean;
}

export interface SpawnPlacement {
  typeId: EnemyTypeId;
  pos: GridPos;
  elite: boolean;
  facing: Facing;
}

const PATROL: readonly EnemyTypeId[] = ['scarab', 'warrior', 'immortal', 'wraith'];

export function buildEncounter(fightNumber: number, rng: () => number): EncounterSlot[] {
  const roster: EnemyTypeId[] =
    fightNumber <= 1 ? PATROL.slice(0, 2)
    : fightNumber === 2 ? PATROL.slice(0, 3)
    : [...PATROL];
  const eliteIndex = fightNumber >= 4 ? Math.floor(rng() * roster.length) : -1;
  return roster.map((typeId, i) => ({ typeId, elite: i === eliteIndex }));
}

export function spawnPlacements(
  encounter: EncounterSlot[],
  playerStart: GridPos,
  board: TileKind[][],
  rng: () => number,
): SpawnPlacement[] {
  const open: GridPos[] = [];
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board[y]!.length; x++) {
      const pos = { x, y };
      if (!isBlocked(board, x, y) && chebyshev(pos, playerStart) > 1) open.push(pos);
    }
  }
  if (open.length < encounter.length) {
    throw new Error('not enough open tiles for the encounter');
  }
  const order = [...open];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const picked: GridPos[] = [];
  const placements: SpawnPlacement[] = [];
  for (const slot of encounter) {
    let bestIndex = 0;
    let bestSpread = -1;
    for (let i = 0; i < order.length; i++) {
      const spread = spreadOf(order[i]!, picked, playerStart);
      if (spread > bestSpread) {
        bestSpread = spread;
        bestIndex = i;
      }
    }
    const pos = order.splice(bestIndex, 1)[0]!;
    picked.push(pos);
    placements.push({
      typeId: slot.typeId,
      pos,
      elite: slot.elite,
      facing: facingFromDelta(playerStart.x - pos.x, playerStart.y - pos.y),
    });
  }
  return placements;
}

function spreadOf(pos: GridPos, picked: GridPos[], playerStart: GridPos): number {
  let min = chebyshev(pos, playerStart);
  for (const p of picked) min = Math.min(min, chebyshev(pos, p));
  return min;
}
