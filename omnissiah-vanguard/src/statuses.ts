export type StatusId =
  | 'blessing'
  | 'corrupted'
  | 'scrambled'
  | 'weakened'
  | 'veiled'
  | 'entropic'
  | 'marked'
  | 'branded'
  | 'suppressed';

export interface StatusInstance {
  id: StatusId;
  stacks: number;
  duration: number;
  stackBonus?: number[];
}

export type Lifecycle =
  | 'consumeOnHit'
  | 'consumeOnEnemyActivation'
  | 'enemyTurnScoped'
  | 'playerTurnScoped'
  | 'fightLong';

export const STATUS_RULES: Record<StatusId, Lifecycle> = {
  blessing: 'playerTurnScoped',
  corrupted: 'fightLong',
  scrambled: 'consumeOnEnemyActivation',
  weakened: 'enemyTurnScoped',
  veiled: 'consumeOnHit',
  entropic: 'fightLong',
  marked: 'fightLong',
  branded: 'fightLong',
  suppressed: 'fightLong',
};

export const DEFAULT_DURATIONS: Record<StatusId, number> = {
  blessing: 1,
  corrupted: -1,
  scrambled: -1,
  weakened: -1,
  veiled: -1,
  entropic: -1,
  marked: -1,
  branded: -1,
  suppressed: -1,
};

export const MAX_STACKS: Record<StatusId, number> = {
  blessing: 5,
  corrupted: 5,
  scrambled: 5,
  weakened: 5,
  veiled: 5,
  entropic: Infinity,
  marked: 5,
  branded: 5,
  suppressed: 5,
};

export function applyStatus(
  fighter: {statuses: StatusInstance[] },
  id: StatusId,
  stacks?: number,
  duration?: number,
): void {
  const cap = MAX_STACKS[id];
  const amount = stacks ?? 1;
  const existing = fighter.statuses.find((status) => status.id === id);
  if (existing) {
    existing.stacks = Math.min(cap, existing.stacks + amount);
    existing.duration = duration ?? DEFAULT_DURATIONS[id];
    return;
  }
  fighter.statuses.push({
    id,
    stacks: Math.min(cap, amount),
    duration: duration ?? DEFAULT_DURATIONS[id],
  });
}

export function statusStacks(
  fighter: { statuses: StatusInstance[] },
  id: StatusId,
): number {
  return fighter.statuses.find((status) => status.id === id)?.stacks ?? 0;
}

export function hasStatus(
  fighter: {statuses: StatusInstance[] },
  id: StatusId,
): boolean {
  return fighter.statuses.some((status) => status.id === id);
}

export function removeStatus(
  fighter: { statuses: StatusInstance[] },
  id: StatusId,
): boolean {
  const before = fighter.statuses.length;
  fighter.statuses = fighter.statuses.filter((status) => status.id !== id);
  return fighter.statuses.length < before;
}

export function consumeStatus(
  fighter: {statuses: StatusInstance[] },
  id: StatusId,
): boolean {
  const instance = fighter.statuses.find((status) => status.id === id);
  if (!instance) return false;
  instance.stackBonus?.shift();
  instance.stacks -= 1;
  if (instance.stacks <= 0) {
    fighter.statuses = fighter.statuses.filter((status) => status.id !== id);
  }
  return true;
}

export function decayStatus(
  fighter: { statuses: StatusInstance[] },
  id: StatusId,
): boolean {
  const instance = fighter.statuses.find((status) => status.id === id);
  if (!instance) return false;
  instance.stacks -= 1;
  if (instance.stacks <= 0) {
    fighter.statuses = fighter.statuses.filter((status) => status.id !== id);
  }
  return true;
}

export function tickStatuses(fighter: { statuses: StatusInstance[] }): void {
  for (const status of fighter.statuses) {
    if (status.duration > 0) status.duration -= 1;
  }
  fighter.statuses = fighter.statuses.filter((status) => status.duration !== 0);
}
