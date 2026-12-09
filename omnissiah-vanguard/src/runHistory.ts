import type { CrusadeId } from './run';
import type { KVStore } from './storage';

export const HISTORY_KEY = 'omnissiah-history-v1';

export const HISTORY_LIMIT = 20;

export interface HistoryEntry {
  finishedAt: number;
  won: boolean;
  floorsCleared: number;
  chambersCleared: number;
  kills: number;
  turns: number;
  relics: string[];
  deckSize: number;
  hp: number;
  score: number;
  crusade: CrusadeId | null;
}

function copyEntry(entry: HistoryEntry): HistoryEntry {
  return { ...entry, relics: [...entry.relics] };
}

export function shouldRecord(recordedThisRun: boolean): boolean {
  return !recordedThisRun;
}

export function pushHistory(list: readonly HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [copyEntry(entry), ...list.map(copyEntry)].slice(0, HISTORY_LIMIT);
}

export function serializeHistory(list: readonly HistoryEntry[]): string {
  return JSON.stringify(list);
}

