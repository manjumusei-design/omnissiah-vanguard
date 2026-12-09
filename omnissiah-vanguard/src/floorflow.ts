import type { BiomeId } from './encounters';

export const ACTS: readonly {
  name: string;
  floors: number[];
  bossArena: 'commander' | 'sentinel' | 'congregation';
}[] = [
  { name: 'The Waking Tomb', floors: [1, 2], bossArena: 'commander' },
  { name: 'The Swallowed Foundry', floors: [3, 4], bossArena: 'sentinel' },
  { name: 'The Sleeping Faces', floors: [5, 6], bossArena: 'congregation' },
];

export const FINAL_FLOOR = ACTS.reduce((total, act) => total + act.floors.length, 0);

export function actOf(floorNumber: number): 1 | 2 | 3 {
  if (floorNumber <= ACTS[0]!.floors.length) return 1;
  if (floorNumber <= ACTS[0]!.floors.length + ACTS[1]!.floors.length) return 2;
  return 3;
}

const ACT_BIOMES: Record<1 | 2 | 3, BiomeId> = {
  1: 'tomb',
  2: 'foundry',
  3: 'vault',
};

export function biomeFor(floorNumber: number): BiomeId {
  return ACT_BIOMES[actOf(floorNumber)];
}

type DescentTarget = 'commander' | 'sentinel' | 'congregation' | 'next';

export function resolveDescent(floorNumber: number): DescentTarget {
  if (floorNumber === FINAL_FLOOR) return 'congregation';
  for (const act of ACTS) {
    if (act.floors[act.floors.length - 1] === floorNumber) return act.bossArena;
  }
  return 'next';
}

const MODIFIER_NONE_ODDS: Record<1 | 2 | 3, number> = { 1: 0.55, 2: 0.4, 3: 0.25 };

export function modifierNoneOdds(act: 1 | 2 | 3): number {
  return MODIFIER_NONE_ODDS[act];
}
