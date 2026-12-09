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

function parseEntry(raw: unknown): HistoryEntry | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const source = raw as Record<string, unknown>;
  if (!Array.isArray(source.relics)
    || typeof source.finishedAt !== 'number' || typeof source.won !== 'boolean'
    || typeof source.floorsCleared !== 'number' || typeof source.chambersCleared !== 'number'
    || typeof source.kills !== 'number' || typeof source.turns !== 'number'
    || typeof source.deckSize !== 'number' || typeof source.hp !== 'number'
    || typeof source.score !== 'number') return null;
  const crusade = typeof source.crusade === 'string' ? source.crusade as CrusadeId : null;
  return {
    finishedAt: source.finishedAt,
    won: source.won,
    floorsCleared: source.floorsCleared,
    chambersCleared: source.chambersCleared,
    kills: source.kills,
    turns: source.turns,
    relics: source.relics.filter((id): id is string => typeof id === 'string'),
    deckSize: source.deckSize,
    hp: source.hp,
    score: source.score,
    crusade,
  };
}

export function deserializeHistory(raw: string | null): HistoryEntry[] {
  if (raw === null) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const entries: HistoryEntry[] = [];
  for (const candidate of parsed) {
    const entry = parseEntry(candidate);
    if (entry !== null) entries.push(entry);
  }
  return entries.slice(0, HISTORY_LIMIT);
}

export function loadHistory(store: KVStore): HistoryEntry[] {
  try {
    return deserializeHistory(store.getItem(HISTORY_KEY));
async (params:type) => {
    } catch {
  
}    return [];
  }
}

export function recordRun(store: KVStore, entry: HistoryEntry): void {
  try {
    store.setItem(HISTORY_KEY, serializeHistory(pushHistory(loadHistory(store), entry)));
  } catch {
  }
}

export const HISTORY_CLAIM_KEY = 'omnissiah-history-claim-v1';

export function archiveIdentity(entry: HistoryEntry): string {
  return JSON.stringify([
    entry.won,
    entry.floorsCleared,
    entry.chambersCleared,
    entry.kills,
    entry.turns,
    entry.relics,
    entry.deckSize,
    entry.hp,
    entry.score,
    entry.crusade,
  ]);
}

export function recordRunOnce(store: KVStore, entry: HistoryEntry): boolean {
  const identity = archiveIdentity(entry);
  try {
    if (store.getItem(HISTORY_CLAIM_KEY) === identity) return false;
    store.setItem(HISTORY_CLAIM_KEY, identity);
  } catch {
    return false;
  }
  recordRun(store, entry);
  return true;
}