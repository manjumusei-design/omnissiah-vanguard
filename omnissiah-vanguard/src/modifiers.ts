export type ModifierId = 'collapse' | 'gravOff' | 'storm';

export interface FloorModifier {
  id: ModifierId;
  name: string;
  announce: string;
  codexLine: string;
}

export const MODIFIER_IDS: ModifierId[] = ['collapse', 'gravOff', 'storm'];

export const FLOOR_MODIFIERS: Record<ModifierId, FloorModifier> = {
  collapse: {
    id: 'collapse',
    name: 'COLLAPSING',
    announce: 'The ceiling of the tomb sheds itself. It will bury the faithful and the machine alike.',
    codexLine:
      'Every 2nd player turn in a fight, one random free floor tile of the room turns into permanent hazard terrain. In explore mode nothing spawns. The new hazards burn the priest and the machines alike.',
  },
  gravOff: {
    id: 'gravOff',
    name: 'GRAV-OFF',
    announce: 'The gravitic anchoring fails. Every shove and pull slides one tile further, until the walls say no.',
    codexLine:
      'Every push and pull (the reaping blow, Grav-Anchor, Grav-Imploder, the claw push) slides one extra tile when the destination chain is free, stopping at walls or occupied tiles. Hit-and-run withdrawals are not pushes and stay 1 tile.',
  },
  storm: {
    id: 'storm',
    name: 'REACTIVATION STORM',
    announce: 'The consoles wake and scream across every band. The tomb scans itself, and scans you with it.',
    codexLine:
      'At the start of every 3rd player turn in a fight, the console intel grant re-arms so the next console step grants a fresh scan. In explore mode the storm re-arms once per floor entry at most.',
  },
};

export function modifierById(id: ModifierId): FloorModifier {
  return FLOOR_MODIFIERS[id];
}

const NONE_ROLL = 0.55;
const BAND_STARTS = [NONE_ROLL, 0.7, 0.85];

const STORM_CADENCE = 3;

export function stormRearms(modifier: ModifierId | null, turnCount: number): boolean {
  return modifier === 'storm' && turnCount % STORM_CADENCE === 0;
}

export function drawFloorModifier(
  floor: number,
  rng: () => number,
  noneOdds: number = NONE_ROLL,
): ModifierId | null {
  if (floor <= 1) return null;
  const roll = rng();
  if (roll < noneOdds) return null;
  const spread = (1 - noneOdds) / (1 - NONE_ROLL);
  for (let band = BAND_STARTS.length - 1; band >= 0; band--) {
    if (roll >= noneOdds + (BAND_STARTS[band]! - NONE_ROLL) * spread) {
      return MODIFIER_IDS[band]!;
    }
  }
  return null;
}
