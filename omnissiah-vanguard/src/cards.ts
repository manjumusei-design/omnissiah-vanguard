export type CardKind = 'Rite' | 'Benediction' | 'Ritual' | 'Protocol' | 'Stance';

export type DamageShape = 'single' | 'line' | 'cone' | 'arc1';

export type CardEffect =
  | {
      kind: 'damage';
      amount: number;
      range: number;
      los: boolean;
      shape: DamageShape;
      ignoreArmor?: boolean;
      corrupt?: boolean;
      scramble?: boolean;
      entropicBonus?: number;
    }
  | { kind: 'heal'; amount: number }
  | { kind: 'armor'; amount: number }
  | { kind: 'energy'; amount: number }
  | { kind: 'draw'; amount: number }
  | { kind: 'scan'; turns: number }
  | { kind: 'sanctify'; shape: 'tile' | 'burst1'; range: number; count?: number }
  | { kind: 'summonTurret'; damage: number; count?: number; placeRange?: number }
  | { kind: 'summonCantor'; heal: number }
  | { kind: 'turretConqueror'; bonus: number }
  | { kind: 'turretProtector' }
  | { kind: 'turretVerdict'; amount: number; range: number; los: boolean }
  | { kind: 'pull'; range: number; distance: number }
  | { kind: 'stasis'; turns: number }
  | { kind: 'moveStep'; distance: number }
  | { kind: 'timedHazard'; damage: number; range: number; turns: number }
  | { kind: 'weaken'; amount: number; range: number }
  | { kind: 'implode'; damage: number }
  | { kind: 'moveBonus'; amount: number }
  | { kind: 'veil'; hits: number }
  | { kind: 'gravWell'; range: number; turns: number }
  | { kind: 'stance'; stance: 'zealot' | 'aegis' | 'lumen' }
  | { kind: 'overwatch' }
  | { kind: 'charge'; damage: number; range: number; turns: number }
  | { kind: 'armorHeal'; armor: number; heal: number }
  | { kind: 'entropicApply'; stacks: number; range: number; los: boolean }
  | { kind: 'entropicWave'; stacks: number }
  | { kind: 'entropicDetonate'; damage: number; range: number; los: boolean }
  | { kind: 'firewall'; perStack: number }
  | { kind: 'brand'; range: number; los: boolean }
  | { kind: 'sanctifiedStrike'; per: number; range: number; los: boolean; bonus?: number }
  | { kind: 'ventArmor'; amount: number }
  | { kind: 'overclock' }
  | { kind: 'suppressRepair'; range: number; los: boolean }
  | { kind: 'bless'; stacks: number; untilConsumed?: boolean; bonus?: number }
  | { kind: 'shieldBreak'; amount: number; range: number; los: boolean }
  | { kind: 'phaseLock'; turns: number; range: number; los: boolean }
  | { kind: 'gasFilter'; turns: number }
  | { kind: 'waaghDampen'; turns: number; range: number; los: boolean }
  | { kind: 'momentumDenial'; range: number; los: boolean }
  | { kind: 'corruptionConversion'; perStack: number }
  | { kind: 'choirCounterSong'; perStack: number }
  | { kind: 'gainParts'; amount: number }
  | { kind: 'debtLedger' }
  | { kind: 'cleanseSelf'; stacks: number }
  | { kind: 'turretBattery'; bonus: number }
  | { kind: 'canticleStrike'; amount: number; range: number; los: boolean }
  | { kind: 'canticleWard'; amount: number }
  | { kind: 'canticleSanctify'; range: number }
  | { kind: 'raiseChoir'; amount: number };

export interface CardDef {
  id: string;
  name: string;
  cost: number;
  hpCost?: number;
  kind: CardKind;
  canticle?: true;
  blurb: string;
  effect: CardEffect;
  second?: CardEffect;
}

export const CARDS: CardDef[] = [
  { id: 'las-prayer', name: 'Las-Prayer', cost: 1, kind: 'Rite', blurb: '3 damage, range 5, LOS.', effect: { kind: 'damage', amount: 3, range: 5, los: true, shape: 'single' } },
  { id: 'las-volley', name: 'Las-Volley', cost: 2, kind: 'Rite', blurb: '2 damage to every enemy in a straight line, range 6, LOS.', effect: { kind: 'damage', amount: 2, range: 6, los: true, shape: 'line' } },
  { id: 'severance', name: 'Severance', cost: 1, kind: 'Rite', blurb: '4 damage, melee, single target.', effect: { kind: 'damage', amount: 4, range: 1, los: false, shape: 'single' } },
  { id: 'plasmic-hymn', name: 'Plasmic Hymn', cost: 3, kind: 'Rite', blurb: '5 damage, range 3, ignores armor.', effect: { kind: 'damage', amount: 5, range: 3, los: true, shape: 'single', ignoreArmor: true } },
  { id: 'rad-cleansing', name: 'Rad-Cleansing', cost: 2, kind: 'Rite', blurb: '2 damage and Corrupted, range 3.', effect: { kind: 'damage', amount: 2, range: 3, los: true, shape: 'single', corrupt: true } },
  { id: 'skull-reaper', name: 'Skull-Reaper', cost: 2, kind: 'Rite', blurb: '2 damage, cleaves the 3-tile cone in front.', effect: { kind: 'damage', amount: 2, range: 1, los: false, shape: 'cone' } },
  { id: 'melta-chant', name: 'Melta-Chant', cost: 3, kind: 'Rite', blurb: '6 damage, adjacent only.', effect: { kind: 'damage', amount: 6, range: 1, los: false, shape: 'single' } },
  { id: 'binharic-lash', name: 'Binharic Lash', cost: 2, kind: 'Rite', blurb: 'Arc of severing code. 3 damage to every adjacent enemy.', effect: { kind: 'damage', amount: 3, range: 1, los: false, shape: 'arc1' } },
  { id: 'machine-blessing', name: 'Machine Blessing', cost: 1, kind: 'Benediction', blurb: '+2 armor until your next turn. Your next Rite this turn deals +1 damage.', effect: { kind: 'armor', amount: 2 }, second: { kind: 'bless', stacks: 1 } },
  { id: 'repair-litany', name: 'Repair Litany', cost: 2, kind: 'Benediction', blurb: 'Heal 5.', effect: { kind: 'heal', amount: 5 } },
  { id: 'litany-of-defiance', name: 'Litany of Defiance', cost: 1, kind: 'Benediction', blurb: '+3 armor until your next turn.', effect: { kind: 'armor', amount: 3 } },
  { id: 'overcharge-grid', name: 'Overcharge Grid', cost: 0, hpCost: 2, kind: 'Benediction', blurb: '+2 energy this turn. Costs 2 HP.', effect: { kind: 'energy', amount: 2 } },
  { id: 'flesh-is-weak', name: 'Flesh Is Weak', cost: 0, hpCost: 2, kind: 'Benediction', blurb: 'Draw 2 cards. Costs 2 HP.', effect: { kind: 'draw', amount: 2 } },
  { id: 'servo-skull', name: 'Servo-Skull', cost: 1, kind: 'Ritual', blurb: 'Scan: for 2 turns the servo-skull\'s binharic survey reveals enemy data and arms always-on threat.', effect: { kind: 'scan', turns: 2 } },
  { id: 'consecrate', name: 'Consecrate', cost: 1, kind: 'Ritual', blurb: 'Sanctify one tile within range 2.', effect: { kind: 'sanctify', shape: 'tile', range: 2 } },
  { id: 'consecrated-ground', name: 'Consecrated Ground', cost: 2, kind: 'Ritual', blurb: 'Sanctify all tiles within 1 of the priest.', effect: { kind: 'sanctify', shape: 'burst1', range: 1 } },
  { id: 'servitor-turret', name: 'Servitor Turret', cost: 2, kind: 'Ritual', blurb: 'Static turret, 2 damage to nearest enemy in range 3, fires after the enemy turn. Up to three turrets stand at once.', effect: { kind: 'summonTurret', damage: 2 } },
  { id: 'grav-anchor', name: 'Grav-Anchor', cost: 1, kind: 'Ritual', blurb: 'Pull target enemy 1 tile toward the priest. Blocked pulls are wasted.', effect: { kind: 'pull', range: 3, distance: 1 } },
  { id: 'cog-step', name: 'Cog-Step', cost: 0, kind: 'Protocol', blurb: 'Move 1 tile free.', effect: { kind: 'moveStep', distance: 1 } },
  { id: 'binary-chant', name: 'Binary Chant', cost: 1, kind: 'Protocol', blurb: 'Draw 2 cards.', effect: { kind: 'draw', amount: 2 } },
  { id: 'rite-of-calculation', name: 'Rite of Calculation', cost: 1, kind: 'Protocol', blurb: '+2 energy this turn.', effect: { kind: 'energy', amount: 2 } },
  { id: 'stasis-hymn', name: 'Stasis Hymn', cost: 1, kind: 'Protocol', blurb: 'Enemy move range drops by 1 next enemy turn (never below 1).', effect: { kind: 'stasis', turns: 1 } },
  { id: 'phosphor-blast', name: 'Phosphor Blast', cost: 2, kind: 'Rite', blurb: '2 damage, range 4, LOS. The target tile burns as hazard for 2 enemy turns, then reverts to floor.', effect: { kind: 'timedHazard', damage: 2, range: 4, turns: 2 } },
  { id: 'transonic-wave', name: 'Transonic Wave', cost: 1, kind: 'Rite', blurb: '2 damage to every enemy in the front cone; each hit enemy is Scrambled.', effect: { kind: 'damage', amount: 2, range: 1, los: false, shape: 'cone', scramble: true } },
  { id: 'rite-of-rust', name: 'Rite of Rust', cost: 2, kind: 'Rite', blurb: 'Target enemy in range 4 with LOS deals 1 less damage on the next enemy turn (min 0), then the rust clears.', effect: { kind: 'weaken', amount: 1, range: 4 } },
  { id: 'grav-imploder', name: 'Grav-Imploder', cost: 3, kind: 'Rite', blurb: 'A grav field needs no LOS: every alive enemy is pulled 1 tile toward the priest if that tile is passable, then takes 2 damage.', effect: { kind: 'implode', damage: 2 } },
  { id: 'iron-casing', name: 'Iron Casing', cost: 2, kind: 'Benediction', blurb: '+5 armor until your next turn.', effect: { kind: 'armor', amount: 5 } },
  { id: 'combat-stimulant', name: 'Combat Stimulant', cost: 0, hpCost: 2, kind: 'Benediction', blurb: '+2 move range for this player turn. Costs 2 HP.', effect: { kind: 'moveBonus', amount: 2 } },
  { id: 'veil-of-mirrors', name: 'Veil of Mirrors', cost: 1, kind: 'Benediction', blurb: 'The next attack that would damage the priest deals 0 instead. MIRRORED.', effect: { kind: 'veil', hits: 1 } },
  { id: 'servitor-pack', name: 'Servitor Pack', cost: 3, kind: 'Ritual', blurb: 'Deploy two turrets on free tiles within range 2. Each fires like a Servitor Turret. Up to three turrets stand at once.', effect: { kind: 'summonTurret', damage: 2, count: 2 } },
  { id: 'grav-well', name: 'Grav-Well', cost: 2, kind: 'Ritual', blurb: 'Choose a tile within range 2: for the next 2 enemy turns enemies inside the 2-tile radius cannot end their move outside it; enemies caught beyond it close the distance but may still end their move outside. They may still attack from inside.', effect: { kind: 'gravWell', range: 2, turns: 2 } },
  { id: 'binharic-whispers', name: 'Binharic Whispers', cost: 1, kind: 'Protocol', blurb: 'Scan: for the rest of the fight the binharic whispers reveal enemy data and arm always-on threat.', effect: { kind: 'scan', turns: 99 } },
  { id: 'censure-beam', name: 'Censure Beam', cost: 2, kind: 'Rite', blurb: '3 damage to every enemy in a straight line, range 4, LOS.', effect: { kind: 'damage', amount: 3, range: 4, los: true, shape: 'line' } },
  { id: 'rite-of-supplication', name: 'Rite of Supplication', cost: 2, kind: 'Ritual', blurb: 'Sanctify one tile within range 3.', effect: { kind: 'sanctify', shape: 'tile', range: 3 } },
  { id: 'ferric-torch', name: 'Ferric Torch', cost: 1, kind: 'Rite', blurb: '3 damage, range 2, LOS. The target tile burns as hazard for 1 enemy turn, then reverts to floor.', effect: { kind: 'timedHazard', damage: 3, range: 2, turns: 1 } },
  { id: 'iron-vigil', name: 'Iron Vigil', cost: 2, kind: 'Benediction', blurb: 'The next 2 attacks that would damage the priest deal 0 instead. MIRRORED.', effect: { kind: 'veil', hits: 2 } },
  { id: 'threnody-of-rust', name: 'Threnody of Rust', cost: 1, kind: 'Rite', blurb: 'Target enemy in range 2 with LOS deals 2 less damage on the next enemy turn (min 0), then the rust clears.', effect: { kind: 'weaken', amount: 2, range: 2 } },
  { id: 'servo-stride', name: 'Servo-Stride', cost: 1, kind: 'Protocol', blurb: 'Move 2 tiles free.', effect: { kind: 'moveStep', distance: 2 } },
  { id: 'zealot-stance', name: 'Zealot Stance', cost: 1, kind: 'Stance', blurb: 'Enter ZEALOT: your attacks deal +1 damage for the rest of the fight.', effect: { kind: 'stance', stance: 'zealot' } },
  { id: 'aegis-stance', name: 'Aegis Stance', cost: 1, kind: 'Stance', blurb: 'Enter AEGIS: +1 armor each round; your attacks deal 1 less damage (min 0).', effect: { kind: 'stance', stance: 'aegis' } },
  { id: 'overwatch-rite', name: 'Overwatch Rite', cost: 1, kind: 'Protocol', blurb: 'The first enemy that ends a move adjacent to you this round takes 3 damage (rear arc applies) before it acts. Enemies that start their activation adjacent do not trigger it.', effect: { kind: 'overwatch' } },
  { id: 'plasma-vent', name: 'Plasma Vent', cost: 1, kind: 'Rite', blurb: 'Lock a charge: 5 damage to a target in range 3 with LOS, resolving at the start of your next turn.', effect: { kind: 'charge', damage: 5, range: 3, turns: 1 } },
  { id: 'raster-collapse', name: 'Raster Collapse', cost: 2, kind: 'Rite', blurb: 'Lock a charge: 8 damage to a target in range 4 with LOS, resolving after 2 of your turns.', effect: { kind: 'charge', damage: 8, range: 4, turns: 2 } },
  { id: 'litany-sequence', name: 'Litany Sequence', cost: 0, kind: 'Protocol', blurb: 'Draw 1 card.', effect: { kind: 'draw', amount: 1 } },
  { id: 'binary-relay', name: 'Binary Relay', cost: 1, kind: 'Protocol', blurb: 'Draw 2 cards. Combo: repeats of a kind already cast this turn cost 1 less - this chain is cheap by design.', effect: { kind: 'draw', amount: 2 } },
  { id: 'ferro-blessing', name: 'Ferro Blessing', cost: 1, kind: 'Benediction', blurb: '+3 armor until your next turn.', effect: { kind: 'armor', amount: 3 } },
  { id: 'servo-aegis', name: 'Servo Aegis', cost: 2, kind: 'Benediction', blurb: '+2 armor until your next turn and heal 2.', effect: { kind: 'armorHeal', armor: 2, heal: 2 } },
  { id: 'cudgel-of-faith', name: 'Cudgel of Faith', cost: 1, kind: 'Rite', blurb: '3 damage, melee, single target.', effect: { kind: 'damage', amount: 3, range: 1, los: false, shape: 'single' } },
  { id: 'entropic-imposition', name: 'Entropic Imposition', cost: 1, kind: 'Rite', blurb: 'Fix 2 entropic stacks on a target in range 3 with LOS.', effect: { kind: 'entropicApply', stacks: 2, range: 3, los: true } },
  { id: 'entropy-cascade', name: 'Entropy Cascade', cost: 2, kind: 'Rite', blurb: '3 damage, range 3, LOS. Deals 2 more to an entropic target.', effect: { kind: 'damage', amount: 3, range: 3, los: true, shape: 'single', entropicBonus: 2 } },
  { id: 'entropic-reckoning', name: 'Entropic Reckoning', cost: 2, kind: 'Rite', blurb: 'Strip every entropic stack from a target in range 3 with LOS and deal 1 damage per stack stripped.', effect: { kind: 'entropicDetonate', damage: 0, range: 3, los: true } },
  { id: 'dissolution-psalm', name: 'Dissolution Psalm', cost: 3, kind: 'Rite', blurb: 'Fix 1 entropic stack on every alive enemy.', effect: { kind: 'entropicWave', stacks: 1 } },
  { id: 'firewall-litany', name: 'Firewall Litany', cost: 1, kind: 'Rite', blurb: 'Cleanse every marked stack from the priest and deal 2 damage to every alive enemy per stack cleansed.', effect: { kind: 'firewall', perStack: 2 } },
  { id: 'censure-mark', name: 'Censure Mark', cost: 0, kind: 'Protocol', blurb: 'Brand a target in range 2 with LOS: its next attack deals 1 more damage, then the brand burns out. The threat overlay weights the branded machine heavier.', effect: { kind: 'brand', range: 2, los: true } },
  { id: 'twin-consecration', name: 'Twin Consecration', cost: 2, kind: 'Ritual', blurb: 'Sanctify two tiles within range 2.', effect: { kind: 'sanctify', shape: 'tile', range: 2, count: 2 } },
  { id: 'sanctified-blast', name: 'Sanctified Blast', cost: 2, kind: 'Rite', blurb: 'Deal 1 damage to a target in range 3 with LOS per sanctified tile on the field.', effect: { kind: 'sanctifiedStrike', per: 1, range: 3, los: true } },
  { id: 'auspex-litany', name: 'Auspex Litany', cost: 1, kind: 'Protocol', blurb: 'Scan for 2 turns of enemy truth and draw 1 card.', effect: { kind: 'scan', turns: 2 }, second: { kind: 'draw', amount: 1 } },
  { id: 'lumen-stance', name: 'Lumen Stance', cost: 1, kind: 'Stance', blurb: 'Enter LUMEN: gain 2 scan turns on entry; your casts reveal the ground around their target.', effect: { kind: 'stance', stance: 'lumen' } },
  { id: 'revealing-chorus', name: 'Revealing Chorus', cost: 1, kind: 'Rite', blurb: 'Target enemy in range 3 with LOS deals 1 less damage on the next enemy turn, and the cast scans for 1 turn.', effect: { kind: 'weaken', amount: 1, range: 3 }, second: { kind: 'scan', turns: 1 } },
  { id: 'vent-shielding', name: 'Vent Shielding', cost: 1, kind: 'Benediction', blurb: 'Gain 2 armor. Requires the priest to stand on a vent tile.', effect: { kind: 'ventArmor', amount: 2 } },
  { id: 'data-overclock', name: 'Datastack Overclock', cost: 1, kind: 'Protocol', blurb: 'Double the damage of your next cast. Requires the priest to stand on a vent tile.', effect: { kind: 'overclock' } },
  { id: 'suppression-hymn', name: 'Suppression Hymn', cost: 2, kind: 'Ritual', blurb: 'Silence the target warden or congregation core in range 3 with LOS: its living-metal repair does not resolve on the coming enemy turn. The suppression hangs on the machine until the enemy turn ends.', effect: { kind: 'suppressRepair', range: 3, los: true } },
  { id: 'vital-circuit', name: 'Vital Circuit', cost: 0, hpCost: 2, kind: 'Benediction', blurb: '+3 armor until your next turn. Costs 2 HP.', effect: { kind: 'armor', amount: 3 } },
  { id: 'sanguine-offering', name: 'Sanguine Offering', cost: 0, hpCost: 3, kind: 'Rite', blurb: '4 damage, range 2, LOS. Costs 3 HP.', effect: { kind: 'damage', amount: 4, range: 2, los: true, shape: 'single' } },
  { id: 'binary-tithe', name: 'Binary Tithe', cost: 0, hpCost: 2, kind: 'Protocol', blurb: 'Draw 1 card and gain 1 energy. Costs 2 HP.', effect: { kind: 'draw', amount: 1 }, second: { kind: 'energy', amount: 1 } },
  { id: 'shield-breaker-rite', name: 'Shield-Breaker Rite', cost: 1, kind: 'Rite', blurb: '2 damage, range 3, LOS. The blow ignores the necrodermis shield, strips one of its instances and lands unhalved.', effect: { kind: 'shieldBreak', amount: 2, range: 3, los: true } },
  { id: 'phase-lock-litany', name: 'Phase-Lock Litany', cost: 2, kind: 'Protocol', blurb: 'Pin the target elite in range 3 with LOS out of phase-shift for 2 enemy turns: its phasing cadence pauses and grav-wells pin it again.', effect: { kind: 'phaseLock', turns: 2, range: 3, los: true } },
  { id: 'gas-filtration', name: 'Gas Filtration', cost: 1, kind: 'Benediction', blurb: 'For 2 turns gas and hazard clouds cannot burn the priest: timed hazard tiles stay cold underfoot. Standing hazards and reactor vents still bite.', effect: { kind: 'gasFilter', turns: 2 } },
  { id: 'waaagh-dampener', name: 'Waaagh-Dampener', cost: 2, kind: 'Protocol', blurb: 'Silence one ork in range 3 with LOS: its Waaagh bonus drops for 2 enemy turns and its cleaver swings flat.', effect: { kind: 'waaghDampen', turns: 2, range: 3, los: true } },
  { id: 'momentum-denial', name: 'Momentum Denial', cost: 1, kind: 'Protocol', blurb: 'Reset the target ork nob in range 2 with LOS: its wounds-dealt counter returns to nought and its krump lands base again.', effect: { kind: 'momentumDenial', range: 2, los: true } },
  { id: 'corruption-conversion', name: 'Corruption Conversion', cost: 2, kind: 'Rite', blurb: 'Cleanse every corrupted stack from the priest and deal 1 damage per cleansed stack to the nearest living enemy.', effect: { kind: 'corruptionConversion', perStack: 1 } },
  { id: 'choir-counter-song', name: 'Choir Counter-Song', cost: 2, kind: 'Rite', blurb: 'Castable only while a scramble-lock sits in the hand or the priest carries scrambled stacks: consume one lock and return that locked card to play, or unwind one carried stack for 1 damage per stack to every alive enemy.', effect: { kind: 'choirCounterSong', perStack: 1 } },
  { id: 'crusaders-tithe', name: "Crusader's Tithe", cost: 0, hpCost: 3, kind: 'Ritual', blurb: 'Pay 3 HP, reclaim 4 parts. The tithe holds with or without a crusade sworn.', effect: { kind: 'gainParts', amount: 4 } },
  { id: 'debt-ledger', name: 'Debt Ledger', cost: 1, kind: 'Protocol', blurb: 'While LITANY OF DEBT is sworn, open the ledger: your remaining casts this turn each cost 1 energy less. Without the debt the ledger stays shut.', effect: { kind: 'debtLedger' } },
  { id: 'mechadendrite-lash', name: 'Mechadendrite Lash', cost: 1, kind: 'Rite', blurb: '2 damage, range 1. The blessed limb needs no line of sight.', effect: { kind: 'damage', amount: 2, range: 1, los: false, shape: 'single' } },
  { id: 'electoo-overload', name: 'Electoo Overload', cost: 0, hpCost: 3, kind: 'Benediction', blurb: 'Your next 2 Rites this fight deal more damage: the first +2, the second +1. Costs 3 HP.', effect: { kind: 'bless', stacks: 1, untilConsumed: true, bonus: 2 }, second: { kind: 'bless', stacks: 1, untilConsumed: true, bonus: 1 } },
  { id: 'sacred-unguents', name: 'Sacred Unguents', cost: 2, kind: 'Benediction', blurb: 'Heal 4 and cleanse 1 corrupted stack from the priest.', effect: { kind: 'heal', amount: 4 }, second: { kind: 'cleanseSelf', stacks: 1 } },
  { id: 'rite-of-setebos', name: 'Rite of Setebos', cost: 1, hpCost: 2, kind: 'Protocol', blurb: 'Gain 4 energy this turn. Costs 2 HP.', effect: { kind: 'energy', amount: 4 } },
  { id: 'sacrificial-battery', name: 'Sacrificial Battery', cost: 0, hpCost: 3, kind: 'Ritual', blurb: 'Feed the servitors your own blood: your turrets deal 1 more damage on the coming enemy turn. Costs 3 HP.', effect: { kind: 'turretBattery', bonus: 1 } },
  { id: 'canticle-of-ignition', name: 'Canticle of Ignition', cost: 1, kind: 'Rite', canticle: true, blurb: '2 damage, range 3, LOS, plus 1 damage per canticle already sung this fight.', effect: { kind: 'canticleStrike', amount: 2, range: 3, los: true } },
  { id: 'canticle-of-absolution', name: 'Canticle of Absolution', cost: 1, kind: 'Benediction', canticle: true, blurb: 'Gain 2 armor until your next turn, plus 1 per canticle already sung this fight.', effect: { kind: 'canticleWard', amount: 2 } },
  { id: 'chorister-protocol', name: 'Chorister Protocol', cost: 1, kind: 'Protocol', blurb: 'Raise the choir: the canticle count rises by 2, so the canticles to come sing louder.', effect: { kind: 'raiseChoir', amount: 2 } },
  { id: 'doxology-of-the-deeps', name: 'Doxology of the Deeps', cost: 2, kind: 'Ritual', canticle: true, blurb: 'Sanctify one tile within range 2, plus 1 range per 2 canticles already sung this fight.', effect: { kind: 'canticleSanctify', range: 2 } },
  { id: 'imperative-conqueror', name: 'Imperative: Conqueror', cost: 2, kind: 'Protocol', blurb: 'Imperative of the conqueror: your turrets deal 1 more damage for the rest of the fight.', effect: { kind: 'turretConqueror', bonus: 1 } },
  { id: 'imperative-protector', name: 'Imperative: Protector', cost: 2, kind: 'Protocol', blurb: 'Imperative of the protector: each turret acts twice on the coming enemy turn.', effect: { kind: 'turretProtector' } },
  { id: 'repair-cantor', name: 'Repair Cantor', cost: 2, kind: 'Ritual', blurb: 'Deploy a cantor turret on a free tile within range 2. It heals you 2 after the enemy turn instead of firing. Up to three turrets stand at once, cantors counted.', effect: { kind: 'summonCantor', heal: 2 } },
  { id: 'servitor-drill', name: 'Servitor Drill', cost: 1, kind: 'Ritual', blurb: 'Deploy a turret on a free tile within range 3. It fires like a Servitor Turret. Up to three turrets stand at once.', effect: { kind: 'summonTurret', damage: 2, placeRange: 3 } },
  { id: 'datasmiths-verdict', name: "Datasmith's Verdict", cost: 2, kind: 'Rite', blurb: '2 damage, range 3, LOS, plus 1 damage per turret on the field.', effect: { kind: 'turretVerdict', amount: 2, range: 3, los: true } },
];
