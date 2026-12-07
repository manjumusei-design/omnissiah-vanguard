import { crusadeScoreMultiplier, type CrusadeId, type RunState } from './run';
import type { KVStore } from './storage';

export const BEST_KEY = 'omnissiah-best-v1';

export interface ScoreComponent {
  label: string;
  count: number;
  weight: number;
}

export interface ScoreBreakdown {
  components: ScoreComponent[];
  crusade: CrusadeId | null;
  multiplier: number;
  total: number;
}

export function scoreBreakdown(run: RunState, hp: number): ScoreBreakdown {
  const components: ScoreComponent[] = [
    { label: 'KILLS', count: run.kills, weight: 10 },
    { label: 'CHAMBERS', count: run.chambersCleared, weight: 25 },
    { label: 'FLOORS', count: run.floorsCleared, weight: 50 },
    { label: 'RELICS', count: run.relics.length, weight: 25 },
    { label: 'INTEGRITY', count: hp, weight: 2 },
    { label: 'TURNS', count: run.turns, weight: -1 },
  ];
  const multiplier = crusadeScoreMultiplier(run.crusade);
  const raw = components.reduce((sum, part) => sum + part.count * part.weight, 0) * multiplier;
  return { components, crusade: run.crusade, multiplier, total: Math.max(0, Math.floor(raw)) };
}

export function computeScore(run: RunState, hp: number): number {
  return scoreBreakdown(run, hp).total;
}

export function loadBest(store: KVStore): number {
  try {
    const raw = store.getItem(BEST_KEY);
    const parsed = raw === null ? NaN : Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveBest(store: KVStore, score: number): number {
  const best = Math.max(loadBest(store), Math.max(0, Math.floor(score)));
  try {
    store.setItem(BEST_KEY, String(best));
  } catch {
  }
  return best;
}