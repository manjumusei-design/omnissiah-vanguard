import type { KVStore } from './storage';

export interface Options {
  masterVolume: number;
  reducedMotion: boolean;
  colorblindThreat: boolean; //for me because im colorblind and it helps me during playthroughs to find out whats wrong with the game
}

export const OPTIONS_KEY = 'omnissiah-options-v1';

export const DEFAULT_OPTIONS: Options = {
  masterVolume: 70,
  reducedMotion: false,
  colorblindThreat: false,
};

export function parseOptions(raw: unknown): Options {
  if (typeof raw !== 'object' || raw === null) return {...DEFAULT_OPTIONS };
  const source = raw as Record<string, unknown>;
  const volume = source.masterVolume;
  return {
    masterVolume: typeof volume === 'number' && Number.isFinite(volume)
      ? Math.max(0, Math.min(100, Math.round(volume)))
      : DEFAULT_OPTIONS.masterVolume,
    reducedMotion: source.reducedMotion === true,
    colorblindThreat: source.colorblindThreat === true,
  };
}

export function serializeOptions(options: Options): string {
  return JSON.stringify(options);
}

export function loadOptions(store: KVStore): Options {
  try {
    const raw = store.getItem(OPTIONS_KEY);
    if (raw === null) return { ...DEFAULT_OPTIONS };
    return parseOptions(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_OPTIONS };
  }
}

export function saveOptions(store: KVStore, options: Options): void {
  try {
    store.setItem(OPTIONS_KEY, serializeOptions(options));
  } catch {
  }
}
