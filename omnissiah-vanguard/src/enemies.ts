import type { Facing } from './units';

export type EnemyTypeId =
  | 'scarab'
  | 'scarab-half'
  | 'warrior'
  | 'immortal'
  | 'wraith'
  | 'sentinel'
  | 'kroot-hound'
  | 'fire-warrior'
  | 'kroot-carnivore'
  | 'gun-drone'
  | 'xv8-crisis-suit'
  | 'canoptek-spyder'
  | 'tomb-blade'
  | 'tau-pathfinder'
  | 'deathmark'
  | 'gretchin'
  | 'ork-boy'
  | 'ork-kommando'
  | 'ork-nob'
  | 'corrupted-servitor'
  | 'heretek-husk'
  | 'chaos-spawn'
  | 'possessed-cantor'
  | 'congregation-core'
  | 'congregation-satellite';

export type EnemyIdleAxis = 'x' | 'y' | 'none';

export interface EnemyIdle {
  axis: EnemyIdleAxis;
  lift: number;
  amplitude: number;
  cycles: number;
}

export interface EnemyType {
  name: string;
  maxHp: number;
  moveRange: number;
  attackDamage: number;
  attackRange: number;
  sprite: string;
  scale: number;
  footOffset: number;
  idle: EnemyIdle;
  shadowScale: number;
  shadowAlpha: number;
  phases?: boolean;
      leapsFriends?: boolean;
    hover?: boolean;
    retreatBelowHp?: number;
    ignoresRearBonus?: boolean;
}

export const ENEMY_TYPES: Record<EnemyTypeId, EnemyType> = {
  scarab: {
    name: 'Scarab Swarm',
    maxHp: 6,
    moveRange: 4,
    attackDamage: 2,
    attackRange: 1,
    sprite: 'scarab',
    scale: 1.6,
    footOffset: 4,
    idle: { axis: 'y', lift: 1, amplitude: 1, cycles: 3 },
    shadowScale: 0.8,
    shadowAlpha: 0.35,
  },
  'scarab-half': {
    name: 'Scarab Fragment',
    maxHp: 2,
    moveRange: 4,
    attackDamage: 1,
    attackRange: 1,
    sprite: 'scarab',
    scale: 1.0,
    footOffset: 3,
    idle: { axis: 'y', lift: 1, amplitude: 1, cycles: 3 },
    shadowScale: 0.6,
    shadowAlpha: 0.3,
  },
  warrior: {
    name: 'Necron Warrior',
    maxHp: 12,
    moveRange: 2,
    attackDamage: 4,
    attackRange: 1,
    sprite: 'necron-warrior',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  immortal: {
    name: 'Immortal',
    maxHp: 10,
    moveRange: 2,
    attackDamage: 3,
    attackRange: 4,
    sprite: 'immortal',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  wraith: {
    name: 'Canoptek Wraith',
    maxHp: 16,
    moveRange: 3,
    attackDamage: 3,
    attackRange: 1,
    sprite: 'canoptek-wraith',
    scale: 2.5,
    footOffset: 5,
    idle: { axis: 'y', lift: 3, amplitude: 2.5, cycles: 1 },
    shadowScale: 0.6,
    shadowAlpha: 0.2,
    phases: true,
  },
  sentinel: {
    name: 'Canoptek Tomb Sentinel',
    maxHp: 60,
    moveRange: 2,
    attackDamage: 6,
    attackRange: 1,
    sprite: 'tomb-sentinel',
    scale: 4.5,
    footOffset: 9,
    idle: { axis: 'none', lift: 0, amplitude: 0, cycles: 0 },
    shadowScale: 1.5,
    shadowAlpha: 0.4,
  },
  'kroot-hound': {
    name: 'Kroot Hound',
    maxHp: 6,
    moveRange: 5,
    attackDamage: 2,
    attackRange: 1,
    sprite: 'kroot-hound',
    scale: 2,
    footOffset: 5,
    idle: { axis: 'y', lift: 1, amplitude: 1, cycles: 3 },
    shadowScale: 1,
    shadowAlpha: 0.35,
    leapsFriends: true,
  },
  'fire-warrior': {
    name: 'Fire Warrior',
    maxHp: 10,
    moveRange: 2,
    attackDamage: 3,
    attackRange: 4,
    sprite: 'fire-warrior',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  'kroot-carnivore': {
    name: 'Kroot Carnivore',
    maxHp: 12,
    moveRange: 3,
    attackDamage: 3,
    attackRange: 1,
    sprite: 'kroot-carnivore',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 1, amplitude: 1.5, cycles: 2 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  'gun-drone': {
    name: 'Gun Drone',
    maxHp: 8,
    moveRange: 4,
    attackDamage: 2,
    attackRange: 3,
    sprite: 'gun-drone',
    scale: 1.8,
    footOffset: 4,
    idle: { axis: 'y', lift: 3, amplitude: 2.5, cycles: 3 },
    shadowScale: 0.6,
    shadowAlpha: 0.2,
    hover: true,
    retreatBelowHp: 4,
  },
  'xv8-crisis-suit': {
    name: 'XV8 Crisis Suit',
    maxHp: 25,
    moveRange: 3,
    attackDamage: 4,
    attackRange: 3,
    sprite: 'xv8-crisis-suit',
    scale: 3.5,
    footOffset: 7,
    idle: { axis: 'y', lift: 0, amplitude: 1.5, cycles: 1 },
    shadowScale: 1.2,
    shadowAlpha: 0.45,
  },
  'canoptek-spyder': {
    name: 'Canoptek Spyder',
    maxHp: 18,
    moveRange: 2,
    attackDamage: 3,
    attackRange: 1,
    sprite: 'canoptek-spyder',
    scale: 3,
    footOffset: 6,
    idle: { axis: 'y', lift: 1, amplitude: 1.5, cycles: 2 },
    shadowScale: 1.1,
    shadowAlpha: 0.4,
  },
  'tomb-blade': {
    name: 'Tomb Blade',
    maxHp: 7,
    moveRange: 5,
    attackDamage: 2,
    attackRange: 1,
    sprite: 'tomb-blade',
    scale: 2.5,
    footOffset: 5,
    idle: { axis: 'y', lift: 2, amplitude: 2, cycles: 2 },
    shadowScale: 0.7,
    shadowAlpha: 0.25,
    ignoresRearBonus: true,
  },
  'tau-pathfinder': {
    name: "T'au Pathfinder",
    maxHp: 8,
    moveRange: 3,
    attackDamage: 2,
    attackRange: 4,
    sprite: 'tau-pathfinder',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  deathmark: {
    name: 'Necron Deathmark',
    maxHp: 14,
    moveRange: 3,
    attackDamage: 5,
    attackRange: 1,
    sprite: 'deathmark',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  gretchin: {
    name: 'Gretchin',
    maxHp: 4,
    moveRange: 5,
    attackDamage: 1,
    attackRange: 1,
    sprite: 'gretchin',
    scale: 1.4,
    footOffset: 4,
    idle: { axis: 'y', lift: 1, amplitude: 1, cycles: 3 },
    shadowScale: 0.7,
    shadowAlpha: 0.3,
  },
  'ork-boy': {
    name: 'Ork Boy',
    maxHp: 10,
    moveRange: 3,
    attackDamage: 3,
    attackRange: 1,
    sprite: 'ork-boy',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  'ork-kommando': {
    name: 'Ork Kommando',
    maxHp: 9,
    moveRange: 4,
    attackDamage: 3,
    attackRange: 1,
    sprite: 'ork-kommando',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 1, amplitude: 1.5, cycles: 2 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  'ork-nob': {
    name: 'Ork Nob',
    maxHp: 18,
    moveRange: 2,
    attackDamage: 5,
    attackRange: 1,
    sprite: 'ork-nob',
    scale: 3,
    footOffset: 7,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1.1,
    shadowAlpha: 0.4,
  },
  'corrupted-servitor': {
    name: 'Corrupted Servitor',
    maxHp: 12,
    moveRange: 3,
    attackDamage: 2,
    attackRange: 1,
    sprite: 'corrupted-servitor',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 1, amplitude: 1, cycles: 2 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  'heretek-husk': {
    name: 'Heretek Husk',
    maxHp: 10,
    moveRange: 3,
    attackDamage: 2,
    attackRange: 4,
    sprite: 'heretek-husk',
    scale: 2.5,
    footOffset: 6,
    idle: { axis: 'y', lift: 0, amplitude: 1, cycles: 1 },
    shadowScale: 1,
    shadowAlpha: 0.4,
  },
  'chaos-spawn': {
    name: 'Chaos Spawn',
    maxHp: 16,
    moveRange: 4,
    attackDamage: 2,
    attackRange: 1,
    sprite: 'chaos-spawn',
    scale: 3,
    footOffset: 7,
    idle: { axis: 'y', lift: 1, amplitude: 1.5, cycles: 2 },
    shadowScale: 1.1,
    shadowAlpha: 0.4,
    ignoresRearBonus: true,
  },
  'possessed-cantor': {
    name: 'Possessed Cantor',
    maxHp: 55,
    moveRange: 2,
    attackDamage: 4,
    attackRange: 1,
    sprite: 'possessed-cantor',
    scale: 4,
    footOffset: 8,
    idle: { axis: 'none', lift: 0, amplitude: 0, cycles: 0 },
    shadowScale: 1.4,
    shadowAlpha: 0.4,
  },
  'congregation-core': {
    name: 'Congregation Core',
    maxHp: 70,
    moveRange: 2,
    attackDamage: 4,
    attackRange: 1,
    sprite: 'congregation-core',
    scale: 4.5,
    footOffset: 9,
    idle: { axis: 'none', lift: 0, amplitude: 0, cycles: 0 },
    shadowScale: 1.5,
    shadowAlpha: 0.4,
  },
  'congregation-satellite': {
    name: 'Congregation Satellite',
    maxHp: 22,
    moveRange: 3,
    attackDamage: 2,
    attackRange: 3,
    sprite: 'congregation-satellite',
    scale: 2.2,
    footOffset: 5,
    idle: { axis: 'y', lift: 3, amplitude: 2, cycles: 2 },
    shadowScale: 0.7,
    shadowAlpha: 0.25,
    hover: true,
  },
};

const ART_ROOT = '/art/processed/';

export const ORK_IDS: readonly EnemyTypeId[] = [
  'gretchin',
  'ork-boy',
  'ork-kommando',
  'ork-nob',
];

export const CHAOS_IDS: readonly EnemyTypeId[] = [
  'corrupted-servitor',
  'heretek-husk',
  'chaos-spawn',
  'possessed-cantor',
];

export function spriteFile(id: EnemyTypeId): string {
  return ART_ROOT + ENEMY_TYPES[id].sprite + '.png';
}

const ELITE_SPRITES: Partial<Record<EnemyTypeId, string>> = {
  scarab: 'elite-scarab',
  warrior: 'elite-warrior',
  immortal: 'elite-immortal',
  wraith: 'elite-wraith',
};

export function eliteSpriteFile(id: EnemyTypeId): string | null {
  const sprite = ELITE_SPRITES[id];
  return sprite ? ART_ROOT + sprite + '.png' : null;
}

const OCTANT_TO_ENEMY_FACING: readonly (0 | 1 | 2 | 3)[] = [1, 1, 0, 0, 3, 3, 2, 2];

export function octantToEnemyFacing(octant: Facing): 0 | 1 | 2 | 3 {
  return OCTANT_TO_ENEMY_FACING[octant]!;
}
