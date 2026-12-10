import { markImportJustLanded } from './import-suppression';

type StateToolsHost = {
  exportState?: () => string;
  importState?: (json: string) => void;
};

function parseImportedState(json: string): Record<string, string> {
  const parsed: unknown = JSON.parse(json);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('importState expects a JSON object mapping storage keys to strings');
  }
  for (const value of Object.values(parsed)) {
    if (typeof value !== 'string') throw new Error('importState expects string storage values');
  }
  return parsed as Record<string, string>;
}

export function exportStorageState(keys: readonly string[]): string {
  const state: Record<string, string> = {};
  for (const key of keys) {
    const value = localStorage.getItem(key);
    if (value !== null) state[key] = value;
  }
  return JSON.stringify(state);
}

export function importStorageState(keys: readonly string[], json: string): void {
  const imported = parseImportedState(json);
  for (const key of keys) {
    const value = imported[key];
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }
  markImportJustLanded();
  window.location.reload();
}

export function installDevStateTools(host: StateToolsHost, keys: readonly string[]): void {
  host.exportState = () => exportStorageState(keys);
  host.importState = (json: string) => importStorageState(keys, json);
}


