export type RelicHook =
  | 'maxEnergy+1'
  | 'killHeal2'
  | 'formulaBonus+1'
  | 'handSize+1'
  | 'castRange+1'
  | 'maxHp+3'
  | 'armorPerTurn+1'
  | 'firstRiteDiscount1'
  | 'pushImmune'
  | 'fragmentHp1'
  | 'entropicOnHit'
  | 'markedImmune'
  | 'shrineFusionFree'
  | 'echoWard'
  | 'sanctifiedPersist'
  | 'turretEcho'
  | 'corruptedImmune'
  | 'waaghImmune'
  | 'affixReveal'
  | 'mechadendriteLash'
  | 'potentiaCoil'
  | 'unguentHeal1'
  | 'choirOverture'
  | 'firstTurretFree'
  | 'turretParts';

export interface RelicDef {
  id: string;
  name: string;
  blurb: string;
  hook: RelicHook;
}

export const RELICS: Record<string, RelicDef> = {
  'cog-anchor': {
    id: 'cog-anchor',
    name: 'Cog-Anchor',
    blurb: '+1 max energy each turn.',
    hook: 'maxEnergy+1',
  },
  'martyrs-cog': {
    id: 'martyrs-cog',
    name: "Martyr's Cog",
    blurb: 'Heal 2 whenever your blow destroys an enemy.',
    hook: 'killHeal2',
  },
  'sanctified-barrels': {
    id: 'sanctified-barrels',
    name: 'Sanctified Barrels',
    blurb: 'Omnissiah Formula bonus becomes 3.',
    hook: 'formulaBonus+1',
  },
  'deep-cache': {
    id: 'deep-cache',
    name: 'Deep-Cache',
    blurb: 'Hand size becomes 6.',
    hook: 'handSize+1',
  },
  'sniper-servitor': {
    id: 'sniper-servitor',
    name: 'Sniper-Servitor',
    blurb: '+1 range on every cast.',
    hook: 'castRange+1',
  },
  'bionic-plates': {
    id: 'bionic-plates',
    name: 'Bionic Plates',
    blurb: '+3 max integrity. Heals 3 when taken.',
    hook: 'maxHp+3',
  },
  'ossified-robes': {
    id: 'ossified-robes',
    name: 'Ossified Robes',
    blurb: '+1 armor at the start of each of your turns.',
    hook: 'armorPerTurn+1',
  },
  'binharic-overclock': {
    id: 'binharic-overclock',
    name: 'Binharic Overclock',
    blurb: 'The first Rite you cast each turn costs 1 less (min 0).',
    hook: 'firstRiteDiscount1',
  },
  'grav-dampeners': {
    id: 'grav-dampeners',
    name: 'Grav-Dampeners',
    blurb: 'Immune to enemy pushes.',
    hook: 'pushImmune',
  },
  'scarab-charm': {
    id: 'scarab-charm',
    name: 'Scarab Charm',
    blurb: 'Scarab Fragments spawn at 1 HP.',
    hook: 'fragmentHp1',
  },
  'entropy-lattice': {
    id: 'entropy-lattice',
    name: 'Entropy Lattice',
    blurb: 'Each of your attacks fixes 1 entropic stack on the enemy struck.',
    hook: 'entropicOnHit',
  },
  'cranz-reliquary': {
    id: 'cranz-reliquary',
    name: 'Cranz Reliquary',
    blurb: 'You cannot gain the marked status.',
    hook: 'markedImmune',
  },
  'sacristy-key': {
    id: 'sacristy-key',
    name: 'Sacristy Key',
    blurb: 'Your first Rite of Unification each run costs nothing.',
    hook: 'shrineFusionFree',
  },
  'resonant-cranz': {
    id: 'resonant-cranz',
    name: 'Resonant Cranz',
    blurb: 'Congregation echo strikes against you deal 1 less damage (never below 1).',
    hook: 'echoWard',
  },
  'canticle-terpens': {
    id: 'canticle-terpens',
    name: 'Canticle of Terpens',
    blurb: 'Sanctified ground you consecrate is never inverted by the data-cranz\'s song.',
    hook: 'sanctifiedPersist',
  },
  'magnetised-reliquary': {
    id: 'magnetised-reliquary',
    name: 'Magnetised Reliquary',
    blurb: 'Your turrets deal +1 damage while you stand on sanctified ground.',
    hook: 'turretEcho',
  },
  'purity-seal': {
    id: 'purity-seal',
    name: 'Purity Seal',
    blurb: 'You cannot gain the corrupted status.',
    hook: 'corruptedImmune',
  },
  'waaagh-totem': {
    id: 'waaagh-totem',
    name: 'Waaagh-Totem',
    blurb: 'Ork Waaagh bonuses are drowned out: every boy swings flat.',
    hook: 'waaghImmune',
  },
  'affix-scanner': {
    id: 'affix-scanner',
    name: 'Affix-Scanner',
    blurb: "Elites' affix tags read plain on their labels, scan or no scan.",
    hook: 'affixReveal',
  },
  'mechadendrite-array': {
    id: 'mechadendrite-array',
    name: 'Mechadendrite Array',
    blurb: 'At the start of each of your turns a mechadendrite lashes the nearest adjacent enemy for 1.',
    hook: 'mechadendriteLash',
  },
  'potentia-coil': {
    id: 'potentia-coil',
    name: 'Potentia Coil',
    blurb: '+1 max energy. 3 max integrity surrendered to the coil.',
    hook: 'potentiaCoil',
  },
  'unguent-casket': {
    id: 'unguent-casket',
    name: 'Unguent Casket',
    blurb: 'Heal 1 at the start of each of your turns.',
    hook: 'unguentHeal1',
  },
  'vox-threnodist-skull': {
    id: 'vox-threnodist-skull',
    name: 'Vox-Threnodist Skull',
    blurb: 'The threnodist skull sings the overture: every fight begins with 1 canticle already sung.',
    hook: 'choirOverture',
  },
  'datasmiths-rod-in-cog': {
    id: 'datasmiths-rod-in-cog',
    name: "Datasmith's Rod-in-Cog",
    blurb: 'The first turret you deploy each fight costs nothing.',
    hook: 'firstTurretFree',
  },
  'servitor-interlink': {
    id: 'servitor-interlink',
    name: 'Servitor Interlink',
    blurb: 'Your turret kills tithe 1 servitor part each.',
    hook: 'turretParts',
  },
};

export function hasRelic(source: string[] | { relics: string[] }, id: string): boolean {
  const relics = Array.isArray(source) ? source : source.relics;
  return relics.includes(id);
}

export function hasRelicHook(relics: string[], hook: RelicHook): boolean {
  return relics.some((id) => RELICS[id]?.hook === hook);
}

