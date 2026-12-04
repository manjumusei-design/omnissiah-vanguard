export type AffixId = 'necrodermis' | 'phase-shift' | 'gas-vents' | 'zealot-protocol';

export interface AffixDef {
  id: AffixId;
  name: string;
  mechanic: string;
}

export const AFFIXES: Record<AffixId, AffixDef> = {
  'necrodermis': {
    id: 'necrodermis',
    name: 'NECRODERMIS',
    mechanic: 'A living-metal shield eats the first 3 damage instances, halving each (rounded up)',
  },
  'phase-shift': {
    id: 'phase-shift',
    name: 'PHASE SHIFT',
    mechanic: 'Every other turn the elite phases through walls and cannot be pinned by a grav-well',
  },
  'gas-vents': {
    id: 'gas-vents',
    name: 'GAS VENTS',
    mechanic: 'Each tile the elite leaves vents a gas cloud that burns until the end of the following enemy turn, 2 damage to anything ending a turn on it, armor ignored',
  },
  'zealot-protocol': {
    id: 'zealot-protocol',
    name: 'ZEALOT PROTOCOL',
    mechanic: '+1 damage for every other living enemy in the room, capped at +3',
  },
};

export const AFFIX_IDS: readonly AffixId[] = [
  'necrodermis',
  'phase-shift',
  'gas-vents',
  'zealot-protocol',
];

export function rollAffix(eligible: readonly AffixId[], rng: () => number): AffixId | null {
  if (eligible.length === 0) return null;
  return eligible[Math.floor(rng() * eligible.length)] ?? null;
}

export interface AffixPip {
  id: 'necrodermis';
  label: string;
  countdown: null;
}

export function affixPips(fighter: { affix?: AffixId; affixShield?: number }): AffixPip[] {
  if (fighter.affix !== 'necrodermis') return [];
  const shield = fighter.affixShield ?? 0;
  if (shield <= 0) return [];
  return [{ id: 'necrodermis', label: `SHIELD ${shield}`, countdown: null }];
}