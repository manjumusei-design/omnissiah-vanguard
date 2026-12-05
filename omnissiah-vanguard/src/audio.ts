
export const CUE_IDS = [
  'servoClick',
  'lasZap',
  'lashCrack',
  'blessChime',
  'hitThud',
  'scarabChitter',
  'sealStamp',
  'gateSlam',
  'resurrect',
  'descendSweep',
  'victoryFanfare',
  'deathDrone',
  'uiTick',
  'enemyDeath',
  'enemyStrike',
  'gaussShot',
  'veilBlock',
  'rejectBuzz',
  'ventHiss',
  'chorusDrone',
  'fusionChime',
  'tradeChime',
  'conclaveBell',
  'pushShove',
  'ignite',
  'statusTick',
  'buffUp',
  'cardDraw', 
  'riteChime',
  'codexOpen',
  'optionsOpen',
  'codexUnlock',
  'bossRoar',
  'telegraphPulse',
  'lowIntegrity',
  'turretDeploy',
] as const;

export type CueId = (typeof CUE_IDS)[number];

export type OscWave = 'sine' | 'square' | 'sawtooth' | 'triangle';

export interface ToneLayerSpec {
  kind: 'tone';
  wave: OscWave;
  fromHz: number;
  toHz: number;
  seconds: number;
  gain: number;
  delaySeconds: number;
}

export interface NoiseLayerSpec {
  kind: 'noise';
  seconds: number;
  gain: number;
  delaySeconds: number;
  highpassHz: number;
  lowpassHz: number;
}

export type LayerSpec = ToneLayerSpec | NoiseLayerSpec;

export interface SampleSpec {
  url: string;
  gain: number;
}

export interface CueSpec {
  id: CueId;
  layers: LayerSpec[];
  sample?: SampleSpec;
}

export const SOUND_CATALOG: Readonly<Record<CueId, CueSpec>> = {
  servoClick: {
    id: 'servoClick',
    layers: [
      { kind: 'noise', seconds: 0.04, gain: 0.25, delaySeconds: 0, highpassHz: 2000, lowpassHz: 8000 },
    ],
  },
  lasZap: {
    id: 'lasZap',
    layers: [
      { kind: 'tone', wave: 'sawtooth', fromHz: 1400, toHz: 220, seconds: 0.12, gain: 0.16, delaySeconds: 0 },
    ],
  },
  lashCrack: {
    id: 'lashCrack',
    layers: [
      { kind: 'noise', seconds: 0.09, gain: 0.3, delaySeconds: 0, highpassHz: 300, lowpassHz: 3200 },
      { kind: 'tone', wave: 'square', fromHz: 180, toHz: 90, seconds: 0.08, gain: 0.14, delaySeconds: 0.02 },
    ],
  },
  blessChime: {
    id: 'blessChime',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 660, toHz: 660, seconds: 0.35, gain: 0.12, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 990, toHz: 990, seconds: 0.45, gain: 0.1, delaySeconds: 0.12 },
    ],
  },
  hitThud: {
    id: 'hitThud',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 120, toHz: 45, seconds: 0.18, gain: 0.4, delaySeconds: 0 },
    ],
  },
  scarabChitter: {
    id: 'scarabChitter',
    layers: [
      { kind: 'noise', seconds: 0.02, gain: 0.18, delaySeconds: 0, highpassHz: 4000, lowpassHz: 9000 },
      { kind: 'noise', seconds: 0.02, gain: 0.18, delaySeconds: 0.05, highpassHz: 4000, lowpassHz: 9000 },
      { kind: 'noise', seconds: 0.02, gain: 0.18, delaySeconds: 0.11, highpassHz: 4000, lowpassHz: 9000 },
      { kind: 'noise', seconds: 0.02, gain: 0.18, delaySeconds: 0.16, highpassHz: 4000, lowpassHz: 9000 },
    ],
  },
  sealStamp: {
    id: 'sealStamp',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 90, toHz: 40, seconds: 0.25, gain: 0.45, delaySeconds: 0 },
      { kind: 'noise', seconds: 0.02, gain: 0.2, delaySeconds: 0.05, highpassHz: 3000, lowpassHz: 9000 },
    ],
  },
  gateSlam: {
    id: 'gateSlam',
    layers: [],
    sample: { url: '/sfx/gate-slam.mp3', gain: 0.6 },
  },
  resurrect: {
    id: 'resurrect',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 180, toHz: 720, seconds: 0.4, gain: 0.18, delaySeconds: 0 },
    ],
  },
  descendSweep: {
    id: 'descendSweep',
    layers: [
      { kind: 'tone', wave: 'triangle', fromHz: 160, toHz: 40, seconds: 0.9, gain: 0.25, delaySeconds: 0 },
    ],
  },
  victoryFanfare: {
    id: 'victoryFanfare',
    layers: [
      { kind: 'tone', wave: 'triangle', fromHz: 523.25, toHz: 523.25, seconds: 0.14, gain: 0.12, delaySeconds: 0 },
      { kind: 'tone', wave: 'triangle', fromHz: 659.25, toHz: 659.25, seconds: 0.14, gain: 0.12, delaySeconds: 0.13 },
      { kind: 'tone', wave: 'triangle', fromHz: 783.99, toHz: 783.99, seconds: 0.14, gain: 0.12, delaySeconds: 0.26 },
      { kind: 'tone', wave: 'triangle', fromHz: 1046.5, toHz: 1046.5, seconds: 0.3, gain: 0.14, delaySeconds: 0.39 },
    ],
  },
  deathDrone: {
    id: 'deathDrone',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 110, toHz: 110, seconds: 1.4, gain: 0.2, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 130.81, toHz: 130.81, seconds: 1.4, gain: 0.14, delaySeconds: 0 },
      { kind: 'tone', wave: 'triangle', fromHz: 55, toHz: 55, seconds: 1.4, gain: 0.12, delaySeconds: 0 },
    ],
  },
  uiTick: {
    id: 'uiTick',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 1200, toHz: 900, seconds: 0.03, gain: 0.12, delaySeconds: 0 },
    ],
  },
  enemyDeath: {
    id: 'enemyDeath',
    layers: [
      { kind: 'tone', wave: 'sawtooth', fromHz: 220, toHz: 60, seconds: 0.5, gain: 0.22, delaySeconds: 0 },
      { kind: 'noise', seconds: 0.12, gain: 0.18, delaySeconds: 0, highpassHz: 80, lowpassHz: 900 },
    ],
  },
  enemyStrike: {
    id: 'enemyStrike',
    layers: [
      { kind: 'noise', seconds: 0.12, gain: 0.2, delaySeconds: 0, highpassHz: 120, lowpassHz: 1800 },
      { kind: 'tone', wave: 'triangle', fromHz: 160, toHz: 90, seconds: 0.1, gain: 0.14, delaySeconds: 0.02 },
    ],
  },
  gaussShot: {
    id: 'gaussShot',
    layers: [
      { kind: 'tone', wave: 'square', fromHz: 2000, toHz: 400, seconds: 0.07, gain: 0.18, delaySeconds: 0 },
      { kind: 'noise', seconds: 0.03, gain: 0.16, delaySeconds: 0, highpassHz: 3500, lowpassHz: 9000 },
    ],
  },
  veilBlock: {
    id: 'veilBlock',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 1320, toHz: 1320, seconds: 0.18, gain: 0.16, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 1980, toHz: 1980, seconds: 0.24, gain: 0.12, delaySeconds: 0.05 },
    ],
  },
  rejectBuzz: {
    id: 'rejectBuzz',
    layers: [
      { kind: 'tone', wave: 'square', fromHz: 140, toHz: 140, seconds: 0.1, gain: 0.045, delaySeconds: 0 },
      { kind: 'tone', wave: 'square', fromHz: 187, toHz: 187, seconds: 0.1, gain: 0.045, delaySeconds: 0 },
    ],
  },
  ventHiss: {
    id: 'ventHiss',
    layers: [
      { kind: 'noise', seconds: 0.55, gain: 0.2, delaySeconds: 0, highpassHz: 900, lowpassHz: 5200 },
      { kind: 'noise', seconds: 0.4, gain: 0.12, delaySeconds: 0.1, highpassHz: 1800, lowpassHz: 7600 },
    ],
  },
  chorusDrone: {
    id: 'chorusDrone',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 82.41, toHz: 82.41, seconds: 1.8, gain: 0.14, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 98, toHz: 98, seconds: 1.8, gain: 0.11, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 123.47, toHz: 123.47, seconds: 1.8, gain: 0.1, delaySeconds: 0.15 },
      { kind: 'tone', wave: 'triangle', fromHz: 41.2, toHz: 41.2, seconds: 2, gain: 0.12, delaySeconds: 0 },
    ],
  },
  fusionChime: {
    id: 'fusionChime',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 523.25, toHz: 783.99, seconds: 0.5, gain: 0.12, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 659.25, toHz: 783.99, seconds: 0.5, gain: 0.12, delaySeconds: 0.06 },
      { kind: 'tone', wave: 'sine', fromHz: 1567.98, toHz: 1567.98, seconds: 0.6, gain: 0.08, delaySeconds: 0.35 },
    ],
  },
  tradeChime: {
    id: 'tradeChime',
    layers: [
      { kind: 'tone', wave: 'triangle', fromHz: 1318.51, toHz: 1318.51, seconds: 0.08, gain: 0.1, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 1760, toHz: 1760, seconds: 0.25, gain: 0.12, delaySeconds: 0.05 },
      { kind: 'tone', wave: 'sine', fromHz: 2637.02, toHz: 2637.02, seconds: 0.3, gain: 0.08, delaySeconds: 0.13 },
    ],
  },
  conclaveBell: {
    id: 'conclaveBell',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 196, toHz: 185, seconds: 1.2, gain: 0.2, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 392, toHz: 392, seconds: 0.9, gain: 0.08, delaySeconds: 0 },
    ],
  },
  pushShove: {
    id: 'pushShove',
    layers: [
      { kind: 'noise', seconds: 0.18, gain: 0.28, delaySeconds: 0, highpassHz: 120, lowpassHz: 1400 },
      { kind: 'tone', wave: 'sine', fromHz: 90, toHz: 38, seconds: 0.22, gain: 0.4, delaySeconds: 0.04 },
    ],
  },
  ignite: {
    id: 'ignite',
    layers: [
      { kind: 'noise', seconds: 0.3, gain: 0.3, delaySeconds: 0, highpassHz: 200, lowpassHz: 3600 },
      { kind: 'tone', wave: 'sawtooth', fromHz: 320, toHz: 60, seconds: 0.25, gain: 0.12, delaySeconds: 0 },
      { kind: 'noise', seconds: 0.45, gain: 0.16, delaySeconds: 0.08, highpassHz: 2500, lowpassHz: 8000 },
    ],
  },
  statusTick: {
    id: 'statusTick',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 170, toHz: 80, seconds: 0.18, gain: 0.12, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 143, toHz: 80, seconds: 0.18, gain: 0.1, delaySeconds: 0 },
    ],
  },
  buffUp: {
    id: 'buffUp',
    layers: [
      { kind: 'noise', seconds: 0.03, gain: 0.2, delaySeconds: 0, highpassHz: 1500, lowpassHz: 6000 },
      { kind: 'tone', wave: 'square', fromHz: 220, toHz: 330, seconds: 0.12, gain: 0.1, delaySeconds: 0.02 },
      { kind: 'noise', seconds: 0.03, gain: 0.2, delaySeconds: 0.07, highpassHz: 1800, lowpassHz: 6500 },
    ],
  },
  cardDraw: {
    id: 'cardDraw',
    layers: [
      { kind: 'noise', seconds: 0.06, gain: 0.18, delaySeconds: 0, highpassHz: 900, lowpassHz: 5000 },
      { kind: 'tone', wave: 'triangle', fromHz: 700, toHz: 1100, seconds: 0.05, gain: 0.08, delaySeconds: 0.02 },
    ],
  },
  riteChime: {
    id: 'riteChime',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 1320, toHz: 1320, seconds: 0.35, gain: 0.12, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 1980, toHz: 1980, seconds: 0.45, gain: 0.1, delaySeconds: 0.12 },
    ],
  },
  codexOpen: {
    id: 'codexOpen',
    layers: [
      { kind: 'tone', wave: 'triangle', fromHz: 880, toHz: 880, seconds: 0.1, gain: 0.1, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 1174.66, toHz: 1174.66, seconds: 0.3, gain: 0.1, delaySeconds: 0.06 },
    ],
  },
  optionsOpen: {
    id: 'optionsOpen',
    layers: [
      { kind: 'tone', wave: 'triangle', fromHz: 660, toHz: 990, seconds: 0.14, gain: 0.1, delaySeconds: 0 },
    ],
  },
  codexUnlock: {
    id: 'codexUnlock',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 392, toHz: 783.99, seconds: 0.6, gain: 0.12, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 587.33, toHz: 1174.66, seconds: 0.6, gain: 0.1, delaySeconds: 0.08 },
      { kind: 'tone', wave: 'triangle', fromHz: 196, toHz: 392, seconds: 0.7, gain: 0.08, delaySeconds: 0 },
    ],
  },
  bossRoar: {
    id: 'bossRoar',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 27.5, toHz: 41.2, seconds: 1.4, gain: 0.18, delaySeconds: 0 },
      { kind: 'tone', wave: 'sawtooth', fromHz: 55, toHz: 110, seconds: 1.2, gain: 0.2, delaySeconds: 0 },
      { kind: 'tone', wave: 'sawtooth', fromHz: 58.27, toHz: 116.54, seconds: 1.2, gain: 0.16, delaySeconds: 0 },
      { kind: 'noise', seconds: 0.9, gain: 0.1, delaySeconds: 0.2, highpassHz: 60, lowpassHz: 700 },
    ],
  },
  telegraphPulse: {
    id: 'telegraphPulse',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 110, toHz: 90, seconds: 0.12, gain: 0.22, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 110, toHz: 90, seconds: 0.12, gain: 0.22, delaySeconds: 0.18 },
    ],
  },
  lowIntegrity: {
    id: 'lowIntegrity',
    layers: [
      { kind: 'tone', wave: 'sine', fromHz: 75, toHz: 60, seconds: 0.1, gain: 0.1, delaySeconds: 0 },
      { kind: 'tone', wave: 'sine', fromHz: 75, toHz: 60, seconds: 0.1, gain: 0.08, delaySeconds: 0.16 },
    ],
  },
  turretDeploy: {
    id: 'turretDeploy',
    layers: [
      { kind: 'noise', seconds: 0.03, gain: 0.18, delaySeconds: 0, highpassHz: 1200, lowpassHz: 6000 },
      { kind: 'noise', seconds: 0.03, gain: 0.18, delaySeconds: 0.06, highpassHz: 1500, lowpassHz: 6500 },
      { kind: 'tone', wave: 'sine', fromHz: 120, toHz: 45, seconds: 0.2, gain: 0.3, delaySeconds: 0.12 },
    ],
  },
};

const WAVES: ReadonlySet<string> = new Set(['sine', 'square', 'sawtooth', 'triangle']);

export function validateCatalog(catalog: Readonly<Record<string, CueSpec>> = SOUND_CATALOG): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const [key, spec] of Object.entries(catalog)) {
    if (ids.has(key)) problems.push(`duplicate cue id ${key}`);
    ids.add(key);
    if (!CUE_IDS.includes(key as CueId)) problems.push(`unknown cue id ${key}`);
    if (spec.id !== key) problems.push(`spec id ${spec.id} does not match key ${key}`);
    if (spec.layers.length === 0 && spec.sample === undefined) problems.push(`${key} has no layers`);
    if (spec.sample !== undefined && spec.layers.length > 0) {
      problems.push(`${key} mixes a sample with synth layers`);
    }
    if (spec.sample !== undefined) {
      if (!spec.sample.url.startsWith('/')) problems.push(`${key} sample url`);
      if (spec.sample.gain <= 0 || spec.sample.gain > 1 || !Number.isFinite(spec.sample.gain)) {
        problems.push(`${key} sample gain`);
      }
    }
    spec.layers.forEach((layer, i) => {
      const label = `${key} layer ${i}`;
      if (layer.seconds <= 0 || !Number.isFinite(layer.seconds)) problems.push(`${label} seconds`);
      if (layer.gain <= 0 || layer.gain > 0.5 || !Number.isFinite(layer.gain)) {
        problems.push(`${label} gain`);
      }
      if (layer.delaySeconds < 0 || !Number.isFinite(layer.delaySeconds)) {
        problems.push(`${label} delaySeconds`);
      }
      if (layer.kind === 'tone') {
        if (!WAVES.has(layer.wave)) problems.push(`${label} wave`);
        if (layer.fromHz <= 0 || layer.toHz <= 0) problems.push(`${label} frequencies`);
        if (!Number.isFinite(layer.fromHz) || !Number.isFinite(layer.toHz)) {
          problems.push(`${label} frequencies`);
        }
      } else {
        if (layer.highpassHz <= 0 || layer.lowpassHz <= 0) problems.push(`${label} filter cutoffs`);
        if (layer.highpassHz >= layer.lowpassHz) problems.push(`${label} filter band`);
      }
    });
  }
  for (const id of CUE_IDS) {
    if (!ids.has(id)) problems.push(`missing cue ${id}`);
  }
  return problems;
}

export function castCueForCard(effect: { kind: string; shape?: string }): CueId | null {
  if (effect.kind === 'damage') {
    return effect.shape === 'arc1' ? 'lashCrack' : 'lasZap';
  }
  if (effect.kind === 'heal' || effect.kind === 'armor' || effect.kind === 'veil') {
    return 'blessChime';
  }
  if (effect.kind === 'stasis' || effect.kind === 'weaken') {
    return 'buffUp';
  }
  if (effect.kind === 'summonTurret') {
    return 'turretDeploy';
  }
  return null;
}

export const CHANT_MIN_SECONDS = 8;
export const CHANT_MAX_SECONDS = 14;
export const CHANT_FIRST_DELAY_SECONDS = 5;
export const MUSIC_GAIN = 0.35;
export const CHANT_SECONDS = 4;
export const CHANT_ATTACK_SECONDS = 1.2;
export const CHANT_PEAK_GAIN = 0.06;

export function nextChantSeconds(rng: () => number): number {
  return CHANT_MIN_SECONDS + rng() * (CHANT_MAX_SECONDS - CHANT_MIN_SECONDS);
}

export const CHANT_ROOTS_HZ = [110, 130.81, 146.83, 164.81] as const;
export const MINOR_THIRD_RATIO = Math.pow(2, 3 / 12);

export function chantDyad(rng: () => number): [number, number] {
  const root = CHANT_ROOTS_HZ[Math.floor(rng() * CHANT_ROOTS_HZ.length)]!;
  return [root, root * MINOR_THIRD_RATIO];
}

export type AmbienceIntensity = 'explore' | 'combat';

export interface AmbiencePreset {
  cutoffHz: number;
  gain: number;
}

export const AMBIENCE_PRESETS: Readonly<Record<AmbienceIntensity, AmbiencePreset>> = {
  explore: { cutoffHz: 320, gain: 0.05 },
  combat: { cutoffHz: 1200, gain: 0.08 },
};

const DRONE_RAMP_SECONDS = 2;
const DRONE_VOICES = [
  { wave: 'sawtooth' as OscWave, hz: 55, detune: -6 },
  { wave: 'triangle' as OscWave, hz: 55, detune: 8 },
];
const NOISE_BUFFER_SECONDS = 1;
const CUE_TAIL_SECONDS = 0.05;

export interface AudioEngineDeps {
  createContext: () => AudioContext;
  rng?: () => number;
  createMusicElement?: (src: string) => HTMLAudioElement;
  loadSample?: (url: string) => Promise<AudioBuffer>;
}

export class AudioEngine {
  private createContext: () => AudioContext;
  private rng: () => number;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private music: HTMLAudioElement | null = null;
  private musicSource: MediaElementAudioSourceNode | null = null;
  private volumeFraction: number;
  private intensity: AmbienceIntensity = 'explore';
  private nextChantAt: number | null = null;
  private sources = 0;
  private ventsWereArmed = false;
  private roarWasRising = false;
  private lowIntegrityWasLow = false;
  private samples = new Map<string, AudioBuffer>();
  private sampleLoads = new Map<string, Promise<void>>();

  private createMusic: ((src: string) => HTMLAudioElement) | null;
  private loadSample: (url: string) => Promise<AudioBuffer>;

  constructor(deps: AudioEngineDeps, initialVolumeFraction = 0.7) {
    this.createContext = deps.createContext;
    this.rng = deps.rng ?? Math.random;
    this.createMusic = deps.createMusicElement ?? (typeof Audio === 'undefined' ? null : (src) => new Audio(src));
    this.loadSample = deps.loadSample ?? ((url) => this.fetchSample(url));
    this.volumeFraction = Math.max(0, Math.min(1, initialVolumeFraction));
  }

  arm(): boolean {
    if (this.ctx !== null) return false;
    const ctx = this.createContext();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = this.volumeFraction;
    master.connect(ctx.destination);
    this.master = master;
    this.startDrone();
    this.startMusic();
    this.preloadSamples();
    void ctx.resume();
    this.nextChantAt = ctx.currentTime + CHANT_FIRST_DELAY_SECONDS;
    return true;
  }

  armed(): boolean {
    return this.ctx !== null;
  }

  startMusic(): boolean {
    if (this.ctx === null || this.master === null || this.music !== null) return false;
    if (this.createMusic === null) return false;
    const el = this.createMusic('/music/track.mp3');
    el.loop = true;
    el.volume = 1;
    el.crossOrigin = 'anonymous';
    el.addEventListener('error', () => {
      if (this.music === el) {
        this.music = null;
        this.musicSource = null;
      }
    }, { once: true });
    this.music = el;
    const source = this.ctx.createMediaElementSource(el);
    const gain = this.ctx.createGain();
    gain.gain.value = MUSIC_GAIN;
    source.connect(gain);
    gain.connect(this.master);
    this.musicSource = source;
    void el.play().catch(() => {
      if (this.music === el) {
        this.music = null;
        this.musicSource = null;
      }
    });
    return true;
  }

  musicPlaying(): boolean {
    return this.music !== null && !this.music.paused;
  }

  get masterGainValue(): number | null {
    return this.master ? this.master.gain.value : null;
  }

  get ambienceIntensity(): AmbienceIntensity {
    return this.intensity;
  }

  sourceCount(): number {
    return this.sources;
  }

  setMasterVolume(fraction: number): void {
    this.volumeFraction = Math.max(0, Math.min(1, fraction));
    if (this.master) this.master.gain.value = this.volumeFraction;
  }

  setAmbienceIntensity(mode: AmbienceIntensity): void {
    if (mode === this.intensity) return;
    this.intensity = mode;
    if (this.ctx === null || this.droneFilter === null || this.droneGain === null) return;
    const preset = AMBIENCE_PRESETS[mode];
    const now = this.ctx.currentTime;
    this.droneFilter.frequency.setTargetAtTime(preset.cutoffHz, now, 0.5);
    this.droneGain.gain.setTargetAtTime(preset.gain, now, 0.5);
  }

  play(cue: CueId): void {
    if (this.ctx === null || this.master === null) return;
    const t0 = this.ctx.currentTime;
    const spec = SOUND_CATALOG[cue];
    if (spec.sample !== undefined) {
      this.playSample(spec.sample, t0);
      return;
    }
    for (const layer of spec.layers) {
      this.playLayer(layer, t0);
    }
  }

  cueArmedVents(tiles: readonly string[], combat: boolean): Set<string> {
    const armed = combat && tiles.length > 0;
    const arming = armed && !this.ventsWereArmed;
    this.ventsWereArmed = armed;
    if (arming) this.play('ventHiss');
    return new Set(tiles);
  }

  cueBossRoar(rising: boolean): void {
    if (rising && !this.roarWasRising) this.play('bossRoar');
    this.roarWasRising = rising;
  }

  cueLowIntegrity(hpFraction: number): void {
    const low = hpFraction > 0 && hpFraction <= 0.25;
    if (low && !this.lowIntegrityWasLow) this.play('lowIntegrity');
    this.lowIntegrityWasLow = low;
  }

  update(): void {
    const ctx = this.ctx;
    if (ctx === null || this.nextChantAt === null) return;
    if (ctx.currentTime < this.nextChantAt) return;
    this.playChant();
    this.nextChantAt = ctx.currentTime + nextChantSeconds(this.rng);
  }

  private startDrone(): void {
    const ctx = this.ctx!;
    const preset = AMBIENCE_PRESETS[this.intensity];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = preset.cutoffHz;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(preset.gain, ctx.currentTime + DRONE_RAMP_SECONDS);
    filter.connect(gain);
    gain.connect(this.master!);
    for (const voice of DRONE_VOICES) {
      const osc = ctx.createOscillator();
      osc.type = voice.wave;
      osc.frequency.value = voice.hz;
      osc.detune.value = voice.detune;
      osc.connect(filter);
      osc.start();
      this.trackSource(osc);
    }
    this.droneFilter = filter;
    this.droneGain = gain;
  }

  private playLayer(layer: LayerSpec, base: number): void {
    const ctx = this.ctx!;
    const start = base + layer.delaySeconds;
    const gain = ctx.createGain();
    gain.connect(this.master!);
    const attack = Math.min(0.005, layer.seconds / 4);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(layer.gain, start + attack);
    gain.gain.linearRampToValueAtTime(0.0001, start + layer.seconds);
    if (layer.kind === 'tone') {
      const osc = ctx.createOscillator();
      osc.type = layer.wave;
      osc.frequency.setValueAtTime(layer.fromHz, start);
      osc.frequency.exponentialRampToValueAtTime(layer.toHz, start + layer.seconds);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + layer.seconds + CUE_TAIL_SECONDS);
      this.trackSource(osc);
    } else {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer();
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = layer.highpassHz;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = layer.lowpassHz;
      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(gain);
      src.start(start);
      src.stop(start + layer.seconds + CUE_TAIL_SECONDS);
      this.trackSource(src);
    }
  }

  private playChant(): void {
    const ctx = this.ctx!;
    const [lowHz, highHz] = chantDyad(this.rng);
    const now = ctx.currentTime;
    for (const hz of [lowHz, highHz]) {
      const gain = ctx.createGain();
      gain.connect(this.master!);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(CHANT_PEAK_GAIN, now + CHANT_ATTACK_SECONDS);
      gain.gain.linearRampToValueAtTime(0.0001, now + CHANT_SECONDS);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = hz;
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + CHANT_SECONDS + CUE_TAIL_SECONDS);
      this.trackSource(osc);
    }
  }

  private fetchSample(url: string): Promise<AudioBuffer> {
    const ctx = this.ctx!;
    return fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`sample ${url}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data));
  }

  private preloadSamples(): void {
    for (const cue of CUE_IDS) {
      const sample = SOUND_CATALOG[cue].sample;
      if (sample !== undefined) void this.loadIntoCache(sample.url);
    }
  }

  private loadIntoCache(url: string): Promise<void> {
    const existing = this.sampleLoads.get(url);
    if (existing !== undefined) return existing;
    const load = this.loadSample(url)
      .then((buffer) => {
        this.samples.set(url, buffer);
      })
      .catch(() => {
        this.sampleLoads.delete(url);
      });
    this.sampleLoads.set(url, load);
    return load;
  }

  private playSample(sample: SampleSpec, base: number): void {
    const buffer = this.samples.get(sample.url);
    if (buffer === undefined) {
      void this.loadIntoCache(sample.url);
      return;
    }
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = sample.gain;
    src.connect(gain);
    gain.connect(this.master!);
    src.start(base);
    this.trackSource(src);
  }

  private noiseBuffer(): AudioBuffer {
    const ctx = this.ctx!;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * NOISE_BUFFER_SECONDS, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private trackSource(src: AudioScheduledSourceNode): void {
    this.sources += 1;
    src.onended = () => {
      this.sources -= 1;
      src.disconnect();
    };
  }
}
