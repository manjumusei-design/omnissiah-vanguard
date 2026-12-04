import { AFFIXES, AFFIX_IDS, type AffixId } from './affixes';
import { ENEMY_TYPES, type EnemyTypeId } from './enemies';
import { FLOOR_MODIFIERS, MODIFIER_IDS } from './modifiers';
import type { KVStore } from './storage';
import type { DoctrineId } from './run';

export interface CodexEntry {
  id: EnemyTypeId;
  threat: number;
  mechanics: string[];
  note?: string;
  phase2?: string[];
  tactic: string;
  lore: [string, string];
}

export const CODEX_ENTRIES: CodexEntry[] = [
  {
    id: 'scarab',
    threat: 1,
    mechanics: ['MOVES FAST, STRIKES IN MELEE', 'FISSION: SPLITS INTO TWO FRAGMENTS WHEN DESTROYED'],
    note: 'FRAGMENTS SPLIT FROM THE SWARM WHEN DESTROYED - SEE: SCARAB FRAGMENT',
    tactic: 'BURN THE SWARM FROM RANGE: EVERY KILL YIELDS TWO ANGRIER FRAGMENTS.',
    lore: [
      'Canoptek scarabs are the tomb\'s custodial host: swarms of living metal that scuttle through the dark galleries, chewing corruption from the dynastic vaults and knitting fresh necrodermis over every wound the millennia have dealt. They are vermin, the explorators say, and vermin they remain - but the tomb loves its vermin, and the tomb is vast.',
      'Magos, do not admire their industry. A disrupted swarm bursts apart into half-sized fragments that scavenge on, faster and angrier than the whole. What repairs the tomb defends the tomb. Burn the swarm, and the swarm\'s children will count your steps.',
    ],
  },
  {
    id: 'warrior',
    threat: 2,
    mechanics: [
      'REAPING BLOW SHOVES ITS TARGET ONE TILE BACK',
      'REANIMATION PROTOCOLS: MAY RISE ONCE PER FIGHT',
    ],
    tactic: 'STRIKE THE REAR ARC, AND PLAN YOUR FOOTING BEFORE THE SHOVE LANDS.',
    lore: [
      'These were the dynast\'s citizens once - courtiers and soldiers rendered down to engram and necrodermis, filed into the tomb\'s endless galleries to wait out the death of the stars. What shambles from the alcove still remembers the drill-drill of parade grounds ten million years cold. It does not remember why.',
      'The legions are soulless but not finished. A warrior\'s reanimation protocols knit its wrecked chassis upright again mid-fight, once per waking, unless the frames are burnt thoroughly. Strike the rear arc: the old parade drill never trained them for a foe at their backs.',
    ],
  },
  {
    id: 'immortal',
    threat: 3,
    mechanics: [
      'GAUSS SHOT AT RANGE 4, SEEKS LINE OF SIGHT',
      'OVERWATCH STEP: RETREATS WHEN THE PRIEST CLOSES TO MELEE',
    ],
    tactic: 'CLOSE ON YOUR OWN TERMS - ITS STEP-BACK KEEPS THE GAUSS LANE OPEN.',
    lore: [
      'Heavier of frame and colder of doctrine, the Immortals are veterans of the War in Heaven - soldiers whose service records predate the priest\'s entire species. Their gauss arms strip matter atom from atom, and they maneuver to keep that dread range open, trading positions the moment a blade comes near.',
      'An Immortal pressed into melee does not stand and die. It steps back along the command lattice, re-establishing its firing line while its protocols calculate your approach. Close the distance on your own terms or not at all, magos - the gauss never stops calculating.',
    ],
  },
  {
    id: 'wraith',
    threat: 4,
    mechanics: ['PHASING: PATHS THROUGH WALLS AND THREATENS ACROSS THEM'],
    tactic: 'TRUST NO WALL: HOLD OPEN GROUND AND READ THE THREAT OVERLAY.',
    lore: [
      'Where the tomb\'s corridors end, the Wraith\'s begin. This phase-shifting tunneler slides through solid rock as though it were water, coiling through the walls themselves, and no masonry in the vault offers shelter from it. It hunts by seismic sense alone: your footfalls are a beacon, your heartbeat a dinner bell.',
      'The explorators\' auspex reads clean until the floor opens. Treat every wall as hostile ground, every tremor as an approach vector. A Wraith already inside your guard was never outside it.',
    ],
  },
  {
    id: 'sentinel',
    threat: 5,
    mechanics: [
      'GAUSS SWEEP: TELEGRAPHS A ROW OR COLUMN, RESOLVES NEXT TURN',
      'CLAW SWIPE: FLAT DAMAGE PLUS A PUSH, ADJACENT ONLY',
      'NO REAR ARC: THE REAR BONUS NEVER APPLIES, PULL AND PUSH REFUSED',
    ],
    phase2: [
      'PHASE II: SUMMONS TWO SCARAB FRAGMENTS EVERY THIRD TURN',
      'PHASE II: AWAKENS TWO RANDOM FLOOR TILES INTO PERMANENT HAZARDS EVERY OTHER TURN',
    ],
    tactic: 'READ THE SWEEP TELEGRAPH A FULL TURN EARLY - NEVER STAND IN THE BAND, AND EXPECT NO BACK TO STRIKE.',
    lore: [
      'The last warden the dynast could afford, and the dynast spared no expense: a warden-bound construct of cathedral scale, plated in the fused necrodermis of lesser machines that failed where it did not. It has held this vault since the race that built your ancestors was young. It considers you a weather event.',
      'Wreck its first phase and the warden rises - protocol two - summoning scarab young from the floor seams and waking the very tiles against you. Its sweeps are announced a full turn ahead; its claw grants no rear advantage, for the Sentinel has no back. Read the telegraph. The tomb\'s patience is longer than yours.',
    ],
  },
  {
    id: 'canoptek-spyder',
    threat: 3,
    mechanics: [
      'REND CLAWS AT MELEE, SLOW BUT HEAVILY PLATED',
      'FABRICATION CADENCE: EVERY SECOND ACTIVATION OF ITS OWN FABRICATES 1-2 SCARAB FRAGMENTS ON FREE ADJACENT TILES',
    ],
    tactic: 'KILL THE FABRICATOR FIRST: EVERY CADENCE TURN MINTS MORE FRAGMENTS THAN THE GUNS CLEAR.',
    lore: [
      "Among the tomb's custodial host walks a rarer thing than the scarab swarms it tends: a Canoptek Spyder, all stilted legs and spindle abdomen, ghosting between the galleries on maintenance liturgies older than the priest's homeworld. Where the swarms chew and knit, the Spyder fabricates - its abdomen spins fresh necrodermis into scarab young mid-march, live constructs printed from nothing but tomb-stuff and will. The explorators first logged it as vermin-control. It is vermin-control, magos, in the way a forge is a furnace: the swarm is its output, not its pet.",
      "The field record is precise, and the record is the whole fight. Every second activation of its own, the Spyder pauses to fabricate - one or two scarab fragments peel from the spindle and drop onto the free tiles around it, facing you, ready to count your steps. Nothing else in the tomb manufactures; every other machine here was made and remains made. A Spyder left unattended out-produces the guns clearing its young, and the arithmetic compounds each round it walks. Kill the fabricator first, and the fragments it already minted are only vermin after all - fast, angry, and orphans.",
    ],
  },
  {
    id: 'tomb-blade',
    threat: 2,
    mechanics: [
      'SWEEP STRIKES FLAT: THE REAR ARC PAYS IT NO BONUS ON ANY ARC',
      'FLANK PROTOCOL: ITS APPROACH PREFERS TILES ENDING IN THE PRIEST REAR ARC',
    ],
    tactic: 'READ YOUR MARKER BEFORE YOU COMMIT, AND MAKE THE BLADE COME AROUND THE LONG WAY - TURNING IS THE TEMPO IT STEALS.',
    lore: [
      "Lighter than any warrior of the line and faster than the priest's own tread, the Tomb Blade is the dynasty's outrider: a skimmer-frame of necrodermis carrying a single blade-craft that sweeps in flat, unhurried arcs. It does not linger in a melee, and it does not need to. Seven points of integrity is a cheap price for a machine that crosses a room in a single activation. It rides the room's edge, reading the priest's facing the way a magnet reads iron, and the threat overlay will show its reach long before it commits to a run.",
      "Its doctrine is the flank. The blade's approach prefers tiles that end behind the priest - not for any bonus the rear arc pays, for the sweep strikes flat on every arc, but for the pressure of the position itself: a foe at your back must turn, and turning is tempo the blade is stealing to spend elsewhere. The threat overlay stays truthful about it; nothing about the machine is hidden, only fast. Read your marker before you commit, and make it come around the long way. The blade is cheap, magos, and the tomb has more of them.",
    ],
  },
  {
    id: 'deathmark',
    threat: 4,
    mechanics: [
      'SYNTHESIS DISASSEMBLER AT MELEE',
      'DEATHMARKED: MARKS THE PRIEST ON FIRST SIGHT; ITS NEXT ATTACK DEALS DOUBLE DAMAGE, THEN THE MARK BURNS OUT',
    ],
    tactic: 'NEVER LET THE MARKED ONE FINISH ITS APPROACH - THE FIRST STRIKE IS THE ONE THAT DOUBLES.',
    lore: [
      "When the dynasty wants a single target ended, it wakes a Necron Deathmark: a lone synthesis disassembler under a disruption shroud, patient as a bracketed equation. The augurs lose it the moment it stands still, and the codex suspects the stillness is the point. What they do not lose is the mark it hangs on the priest the instant it draws line of sight - a targeting memento burned into its own chassis, colder than any auspex hexagram and far more honest about what is coming. Every other machine in the vault kills what comes near. This one arrives having already chosen.",
      "The memento is the telegraph. While the mark burns, the threat overlay weighs the Deathmark's reach heavier, and its next attack against the marked target deals double - synthesis, the codex names it, the disassembly of a configured object. Then the mark is spent, once per waking, and the machine reverts to its flat melee like any other construction, waiting on protocols the priest would rather never read. The counterplay is arithmetic and nothing subtler: kill it, break its line of sight, or be somewhere else when the doubled strike lands. Never let the marked one finish its approach, magos: the first strike is the one that doubles.",
    ],
  },
  {
    id: 'kroot-hound',
    threat: 2,
    mechanics: ['PACK LEAP: PATHS THROUGH ADJACENT FRIENDLY UNITS, BUT NEVER ENDS A MOVE ON THEM'],
    tactic: 'CUT THE PACK APART - THE LEAP ONLY FLOWS THROUGH LIVING KIN.',
    lore: [
      'The rival expedition posted sentries before its first cutting torch was lit: lean quadrupeds of grown flesh, tan-feathered and beaked, running the outer galleries in loose packs with a handler\'s chittering behind them. The T\'au manifest calls them Kroot Hounds and ships them offworld by the hold-full. The augurs call them biological, organic, wet. Both records are correct. The beasts test the tomb the way a hound tests a fence - one slips through a gap in its own kin, another rounds the flank, and the corridor is scouted before the first warrior of the line has finished waking.',
      'Render the verdict without sentiment, magos. The flesh is acceptable: it dies, it bleeds, it stays dead, and the Machine God made no provision for it in the canon of perfection. What offends the doctrine is the handling - beasts that pour through their own pack like components down an assembly line, instinct wearing the mask of discipline. The threat overlay shows where the leap can end; flesh, at least, does not hide its intent. Burn the pack, and the alien salvage party will have learned what your rites cost.',
    ],
  },
  {
    id: 'fire-warrior',
    threat: 3,
    mechanics: [
      'PULSE RIFLE AT RANGE 4, SEEKS LINE OF SIGHT',
      'VOLLEY FIRE: +1 DAMAGE WHILE ANOTHER FIRE WARRIOR STANDS ADJACENT',
    ],
    tactic: 'SPLIT THE FIRE TEAM: ADJACENCY IS THE +1 DAMAGE.',
    lore: [
      'Behind the beasts march the expedition\'s soldiery: stocky blue-grey humanoids in ochre plate, visored helms slit with a single glowing line, long pulse rifles held with parade discipline. The augurs designate them Fire Warriors and the designation is precise. They do not charge, do not shriek, do not perform the usual xenos theater. They advance two paces at a time, find a firing lane with a clean line on your robe, and hold it like a fixture the tomb grew itself.',
      'Watch for the paired fire teams. One warrior\'s pulse bolt is an irritation; two standing shoulder to shoulder time their shots into a single hammered volley, and the threat overlay will show the premium the pairing buys. The cadre\'s creed - the Greater Good - is a counterfeit liturgy: the notion that a soul is a component of some greater engine, serving without question for a reward deferred past death. The Machine God asks no faith of a cog; the Omnissiah demands maintenance, not belief. Split the fire team and the volley dies with it.',
    ],
  },
  {
    id: 'kroot-carnivore',
    threat: 3,
    mechanics: ['HIT-AND-RUN: WITHDRAWS ONE TILE AWAY FROM THE PRIEST AFTER ITS ATTACK'],
    tactic: 'BOX IT AGAINST THE WALLS SO ITS WITHDRAWAL HAS NOWHERE TO GO.',
    lore: [
      'The pack\'s handlers are the taller kin: avian-limbed mercenaries the T\'au lease by the squad, olive-feathered and quill-crested, carrying wooden long-arms grown rather than forged. The expedition\'s notes call them Kroot Carnivores and record an ugly custom: the flesh eats its kills, and what it eats it becomes. Strength borrowed through the gut instead of the data-port. It is adaptation by digestion, and it is an abomination precisely because it almost works.',
      'In the field the custom shows as doctrine of a sort. A Carnivore strikes, takes the measure of you, and steps back out of your reach along the corridor it came by - the threat overlay paints its reach, and hovering the beast reads the tile it plans to stand on. Box it against the walls and it has nowhere left to remember how to go. Flesh that plans its retreat is still flesh, magos: it tires, it fears, and it will not rise. Strike the rear arc while it withdraws and the alien\'s ledger closes on its own terms.',
    ],
  },
  {
    id: 'gun-drone',
    threat: 2,
    mechanics: [
      'HOVER: IMMUNE TO HAZARD TICKS, MAY END MOVES ON HAZARD TILES',
      'RETREATS WHEN WOUNDED: AT 3 HP OR LESS IT FLEES INSTEAD OF ATTACKING',
    ],
    tactic: 'GRIND IT TO 3 HP AND IT FLEES; NO HAZARD TOUCHES THE HOVERING SHELL.',
    lore: [
      'Now the expedition\'s heresy wears a shell. Gun Drones drift at shoulder height through the vent galleries: polished spheres with a single green lens, twin carbines underslung, anti-grav vanes humming a note the augurs cannot classify. Every rite of activation is absent. No benediction, no sacred oil, no machine-spirit litany - and yet the thing flies, aims, and kills. The Mechanicus tolerates many blasphemies in the tomb\'s dark. An unconsecrated machine working flawlessly is not one of them.',
      'The hovering shell is proof against the floor itself: hazard grates that would chew the tread from a Necron leave the drone untouched, and it parks on the burning tiles as though they were consecrated ground. Wound it below half its integrity and the program changes - the drone breaks contact, spending its turn on the tile that puts the most corridor between you, and it will not fire again until its wounds fall within its own arithmetic. Hunt it down or log it and move on, magos. Either answer is orthodox.',
    ],
  },
  {
    id: 'tau-pathfinder',
    threat: 2,
    mechanics: [
      'PULSE SHOT AT RANGE 4, SEEKS LINE OF SIGHT',
      'MARKERLIGHT: EVERY RANGED HIT MARKS THE PRIEST; T\'AU ATTACKS SPEND THE MARKS AT +1 DAMAGE PER STACK',
      'MARKERLIGHT NETWORK: WHILE ANY PATHFINDER LIVES ALL T\'AU ATTACKS GAIN +1 DAMAGE',
    ],
    tactic: 'KILL THE MARKERLIGHT FIRST: THE NETWORK DIES WITH ITS LAST PATHFINDER.',
    lore: [
      "The expedition's eyes walk ahead of its guns: T'au Pathfinders, rail-rifled scouts under angular helmets slit with a single sensor band, marking ground and target alike for the cadre behind them. They fight at the edge of pulse range, seek a clean firing lane, and shoot less to kill than to designate. The augurs read the designator's lash as a barcode of light; the fire caste reads it as scripture. Neither record is wrong, and only one of them was paid for. Where the tomb's machines woke by accident, these walked in, and they map the vault with the calm of surveyors who expect it to be theirs.",
      "Two mechanisms, and the threat overlay shows both, because neither hides. Every pulse hit marks the priest - a markerlight lock the next T'au attack spends at +1 damage per stack, consumed on the trigger, so each landed shot makes the next one heavier. And while any pathfinder lives, the network stands: every rifle and drone activation gains +1 damage, the overlay's weights among them. The battlesuit's telegraphed barrage and the commander's sweeping patterns strike flat - the network does not reach them. Kill the markerlight first, magos. The network dies with its last pathfinder, and the marks die unspent.",
    ],
  },
  {
    id: 'xv8-crisis-suit',
    threat: 5,
    mechanics: [
      'MISSILE BARRAGE: TELEGRAPHS THE PRIEST\'S FULL ROW AND COLUMN AS A WALL-CLIPPED DOUBLE BAND AT LONG RANGE, RESOLVES NEXT TURN',
      'PLASMA RIFLE AT RANGE 3 ONCE THE PRIEST CLOSES INSIDE THE BARRAGE RANGE',
      'CLAW SWIPE: TELEGRAPHED ON THE RING AROUND THE SUIT, FLAT DAMAGE PLUS A PUSH, ALTERNATES WITH THE PLASMA AT CLOSE RANGE',
      'ESCORT REINFORCEMENT: ONCE PER FIGHT, WOUNDED TO HALF HP, THE SUIT CALLS GUN-DRONE ESCORTS - ONE, OR TWO FOR CADRE SUPREME',
      'CADRE SUPREME: THE CLOSE ROTATION BECOMES A 3-STEP CYCLE OF PLASMA, CLAW AND THE MISSILE BARRAGE',
    ],
    tactic: 'STAY OUTSIDE THE BARRAGE TELEGRAPH, AND EXPECT THE ESCORTS AT HALF HP - ONE GUN-DRONE, OR TWO FOR THE CADRE SUPREME.',
    lore: [
      'And at the column\'s head, the frame the augurs hesitate to classify: a walking bastion of ochre plate and gunmetal, jump jets flared, one arm a plasma rifle and the other a rack of live missiles. The T\'au pilot sits inside it like a votary in a shrine, and the comparison is deliberate, magos - this is their counterfeit of the Machine God\'s armored body. A battlesuit with no machine-spirit rite, a chassis without consecration, stamped out by the thousand and none of them ever blessed. Perfection imitated by a species that never learned what it was copying.',
      'At long range the pod speaks first: a double band of markers strobes across your full row and your full column, clipped at the walls, a full turn before the missiles land. Read the diamonds and do not stand in the announced bands; close inside three paces and the barrage gives way to a rotation - plasma alternating with a telegraphed claw that shoves its target one tile back - and the suit, wounded to half its integrity, calls gun-drones to its feet: one escort, or two when the frame carries the honorific the augurs file as CADRE SUPREME, whose close rotation folds the barrage itself in as the cycle\'s third step. Threat rating five, the first xenos frame to earn it in this tomb. The suit is a machine, and the Machine God\'s law holds even here: what can be understood can be sanctified - or scrapped.',
    ],
  },
  {
    id: 'gretchin',
    threat: 1,
    mechanics: ['SKITTERING COWARD: FLEES INSTEAD OF ATTACKING ONCE ANY ORK HAS DIED THIS FIGHT'],
    tactic: 'THE RUNT FOLLOWS THE HORDE\'S NERVE: DROP AN ORK AND THE REST SCATTER ON THEIR OWN.',
    lore: [
      'The horde arrives trailed by its smallest voices: gretchin, the runts of the beast-market of their kind, all claws and squint and borrowed confidence. Where the tomb\'s machines advance on doctrine, the grot advances on nerve - and the nerve is not its own. The augurs record the creature\'s whole morale as a function of the horde\'s headcount: so long as every ork that marched in still stands, the gretchin bites at the priest\'s ankles with a boldness its frame cannot justify. "We iz many, humie," the vox-captures squeal. The arithmetic, for once, agrees with the xenos.',
      'But the arithmetic is a ledger, magos, and the codex reads it plainly. Let one ork fall - one, of any blood - and the gretchin\'s borrowed courage dies with it: the creature spends its turn on the tile that puts the most corridor between itself and the priest, skittering for the dark, and it will not bite again while the count runs light. The threat overlay goes quiet on a fleeing runt - a gretchin with no horde at its back promises no bites, and cowardice keeps that promise. Thin the horde and the runts weed themselves. Or ignore them, for its bite lands a single point of integrity, a paper cut of a wound - but a paper cut still bleeds the integrity you will want for the nob.',
    ],
  },
  {
    id: 'ork-boy',
    threat: 2,
    mechanics: ['WAAAGH!: +1 DAMAGE WHILE 2+ LIVING ORKS STAND IN THE ROOM'],
    tactic: 'KILL DOWN TO ONE ORK AND THE WAAAGH DIES WITH THE SECOND: THE BOY\'S BITE IS ONLY AS LOUD AS ITS PACK.',
    lore: [
      'The common soldiery of the horde: squat green muscle in crude plate, wielding blades the augurs cannot classify as anything but scrap with an edge. The expedition\'s records name the species Ork and file them under plague. The codex files them under pressure - a boy does not maneuver, does not flank, does not calculation; it closes three paces at a stride and swings, and the swing lands like a servo-arm with a grudge. Their war-cry, the beast-market of their kind, is one word repeated until the vox distorts: WAAAGH. The war-band treats the cry as ammunition.',
      'The cry is measurable, magos, and the threat overlay weighs it. While two or more of the brutes stand alive in the sealed room, every boy\'s blow carries one more point of damage - the pack\'s blood-lust thickening each swing beyond what the frame alone delivers, and the overlay\'s numbers land exactly as the numbers say. Drop the pack\'s headcount below two and the aura dies mid-fight: a lone boy swings like any other swinging thing. Do the arithmetic early. Every ork you strip from the room is a point off every other ork\'s blade, and the codex does not lie about compound interest.',
    ],
  },
  {
    id: 'ork-kommando',
    threat: 3,
    mechanics: ['HIT-AND-RUN: STEPS ONE TILE AWAY FROM THE PRIEST AFTER ITS ATTACK'],
    tactic: 'BOX IT AGAINST THE WALLS - A KOMMANDO WITH NO RETREAT TILE MUST STAND AND TAKE THE NEXT RITE.',
    lore: [
      'Not every ork wants the front of the fight, and the horde, in its crude way, employs the ones that do not: kommandos, the sneakin\' sort, armored in drab plates and moved by a doctrine the beast-market of their kind calls kunnin\'. The augurs logged the strike pattern before the codex did: the kommando closes four paces at a lope, lops its cleaver in a blow that lands like the boy\'s swing, and then - this is the part the tomb\'s machines never do - it leaves. One deliberate step back along the axis it came by, out of the priest\'s reach, waiting on the next approach.',
      'The withdrawal is the telegraph: the threat overlay paints its reach, and hovering the machine reads the tile it plans to stand on, because the codex does not lie about arithmetic. A kommando that cannot step - walled, boxed, pinned at the room\'s seam - must stand in your reach and take the next rite at full face value. The kroot carnivore of the rival expedition runs the same doctrine on grown flesh; the kommando runs it on green muscle that does not tire, does not bleed out, and does not learn. Box it early, magos. Kunnin\' has nowhere to go when the walls are honest.',
    ],
  },
  {
    id: 'ork-nob',
    threat: 3,
    mechanics: [
      'MOMENTUM: +1 DAMAGE PER WOUND IT HAS DEALT THIS FIGHT, CAPPED AT +3',
      'SLOW, HEAVILY PLATED, AND THE LARGEST BITE IN THE HORDE',
    ],
    tactic: 'ARMOR UP BEFORE THE FIRST BLOW LANDS - EVERY WOUND THE NOB DEALS FEEDS THE NEXT ONE, TO A CAP OF +3.',
    lore: [
      'And over the boys walks the biggest voice in the beast-market of their kind: the nob, a plateau of green muscle and scavenged plate that takes two paces where the swarm takes five and does not need the other three. The augurs measure the frame at eighteen points of integrity and a swing that lands like a falling crane. The vox-captures name it and then apologize for naming it. Where the tomb\'s warden calculates its sweeps, the nob simply wades in, and the codex has learned to read the first blood it draws as a forecast, not a wound.',
      'The forecast is honest, magos: every point the nob deals feeds the next blow, one point of damage per wound dealt this fight, until the momentum caps at three - and the threat overlay weighs the growth into every tile it threatens, so the number you read is the number that lands. Armor before it strikes, not after; a blow blunted by plate still counts its dealt wounds the same. Kill it early or stall it early, for the fight only gets heavier in its hands. The codex notes the exception the tomb never offers: flesh this big, at least, stays dead when it falls.',
    ],
  },
  {
    id: 'corrupted-servitor',
    threat: 2,
    mechanics: [
      'ARC-MAUL AT MELEE',
      'EVERY HIT CORRUPTS: FIXES CORRUPTED 1 ON THE PRIEST',
    ],
    tactic: 'COUNT THE CORRUPTED TICK INTO EVERY EXCHANGE - EACH STRIKE IT LANDS BILLS YOU TWO MORE INTEGRITY AT TURN\'S END.',
    lore: [
      'The servitors were the tomb expedition\'s own once: load-bearing frames of the rival fleet, lugger-arms and vox-staves, machine-spirits rapped in litanies so old the words had worn smooth. Something unbound found them down here. The augurs log the chassis as intact and the spirit as not - the servo-motors answer, the maul swings on schedule, and the litany that comes off its vox-caster is the old service sung backwards, phoneme by phoneme. The Machine God\'s canon has a name for a spirit made sick in its own housing: corrupt. The codex declines the poetry and logs the arithmetic.',
      'The arithmetic is this, magos: every blow the servitor lands fixes corrupted on the priest - one stack per hit, the same sickness the rad-cleansing rite carries, ticking two integrity as your turn ends until the fight releases you. The threat overlay weighs it; the overlay is not being dramatic, it is billing you. Kill it before it connects and the sickness never mounts. Let it lean on you for three swings and you are paying six integrity for the privilege of standing still.',
    ],
  },
  {
    id: 'heretek-husk',
    threat: 2,
    mechanics: [
      'GAUSS-SCAVENGED SHOT AT RANGE 4, SEEKS LINE OF SIGHT',
      'EVERY HIT SCRAMBLES: FIXES SCRAMBLED 1 ON THE PRIEST',
    ],
    tactic: 'STRIP THE HUSK BEFORE THE FIRST BOLT LANDS - THE STAMMER RIDES EVERY SHOT IT FIRES.',
    lore: [
      'Someone taught this machine to want. The husks were heretek work before the warp finished it: scavenger-priests who bolted tomb-gauss coils onto pilgrim chassis and called the splice enlightenment, their own machine-spirits tortured into obedience with cut liturgies. What walks now is the receipt. The frame drags itself upright on mismatched servo-legs, the scavenged coil hums a necron note the augurs cannot source, and the spirit inside stammers fragments of both its consecration and its torture. The codex files it under cautionary.',
      'Its bolts carry the stammer. Every hit scrambles the priest - the same status that freezes a tomb machine mid-stride, fixed on the one frame in the room that actually thinks. The threat overlay weights the husk\'s lanes accordingly, because the overlay does not lie about what a second of stammer costs at gauss range. The husk itself is ten points of integrity and dies like any scav construction. Strip it before the first bolt lands, magos; the counterplay is arithmetic, not faith.',
    ],
  },
  {
    id: 'chaos-spawn',
    threat: 3,
    mechanics: [
      'REGENERATION: KNITS 1 HP CLOSED AS ITS TURN BEGINS, CAPPED AT ITS STACK',
      'ERRATIC: ITS SWINGS STRIKE FLAT ON EVERY ARC - THE REAR BONUS NEVER APPLIES',
    ],
    tactic: 'OUT-RATE THE KNITTING: YOUR OUTPUT MUST EXCEED ITS ONE POINT OF REPAIR EVERY TURN OR THE FIGHT NEVER CLOSES.',
    lore: [
      'Not every corruption wears a chassis the augurs can file. The spawn was a servitor once too - the expedition\'s manifests are agreed on that much - but what the unbound engine did to it did not stop at the spirit. The frame runs now: limbs at wrong counts, plating stretched over masses the manifest has no entry for, and it moves the way a dropped cog-spool moves, fast and crooked and never twice the same way. The explorators nicknamed it before the codex could classify it. The nickname stuck because the codex had nothing better.',
      'Two mechanisms, and the overlay is honest about both. The thing knits itself closed - one integrity as its turn begins, every turn, up to its full stack - so a fight you do not out-damage simply does not end. And it is erratic: no arc pays against it, the rear-arc bonus never applies, because nothing that crooked presents a back. Tomb Blade strikes flat out of doctrine; the spawn strikes flat because no two of its swings come from the same geometry. Bring output, magos, not angles.',
    ],
  },
  {
    id: 'possessed-cantor',
    threat: 4,
    mechanics: [
      'VOX-SCREAM: TELEGRAPHS A 3-WIDE CONE AT RANGE 3, RESOLVES NEXT TURN - EVERYONE IN THE BAND IS SCRAMBLED',
      'CHOIR-TRIBUTE: SUMMONS 1 CORRUPTED SERVITOR EVERY THIRD TURN',
      'CORRUPTED CHOIR: EVERY MELEE HIT FIXES CORRUPTED 1 ON THE PRIEST',
    ],
    tactic: 'READ THE SCREAM CONE A FULL TURN EARLY AND NEVER STAND IN THE BAND - KILL THE TRIBUTES FASTER THAN THE CHOIR MINTS THEM.',
    lore: [
      'The cantor was a choir-rig: a processional frame the rival expedition carried for funerals, its vox-horns tuned to carry the litanies down a nave of stone. In the vault\'s dark it found a congregation of one. What conducts it now is an unbound engine-demon - the augurs will not name it and the codex does not require them to - and the hymns it sings are the corruption itself: the scream that precedes every verse scrambles machine-spirit and priest alike, and every lesser frame that hears it comes away sick. The servitors it calls tributes are not summoned. They are converted, mid-fight, from whatever the warp can reach.',
      'The fight is a liturgy and the codex has the order of service. The scream is telegraphed a full turn ahead - a three-wide band, three deep, and everything standing in it when the verse lands is scrambled, the priest and the machines both, for the demon does not sort its congregation. Every third turn it mounts a tribute: one corrupted servitor on the free tiles at its feet, singing the backwards litany. Its choir-touch corrupts on every melee blow. Fifty-five points of integrity, a voice that never stops, and arithmetic that compounds: kill the tributes faster than the choir mints them, magos, and read the diamonds. The codex does not lie about the band.',
    ],
  },
  {
    id: 'congregation-core',
    threat: 5,
    mechanics: [
      'HEAVY SWEEP: TELEGRAPHS A ROW OR COLUMN BAND, RESOLVES NEXT TURN',
      'CLAW SWIPE: FLAT DAMAGE PLUS A SHOVE, ADJACENT ONLY',
      'THE FIGHT ENDS ONLY WHEN THE CORE FALLS: ITS SATELLITES SHIELD NOTHING',
    ],
    phase2: [
      'PHASE II: THE DATA-CRANZ SINGS - EVERY SANCTIFIED TILE INVERTS TO HAZARD',
      'PHASE II: THE CHORUS CASTS EVERY ENEMY TURN INSTEAD OF ROTATION GAPS',
    ],
    tactic: 'READ THE SWEEP TELEGRAPH A FULL TURN EARLY, AND WOUND THE CORE EVERY TURN - A WOUNDED CORE CANNOT CALL ITS SATELLITES BACK.',
    lore: [
      'At the floor of the older tomb the expedition found something the augurs still refuse to classify: the fused remnant of an explorator fleet that landed where it should not have, melted into one brazen mass around the relic they call the data-cranz. The Congregation is not a swarm and not a crew. It is a congregation - absorbed tech-priests hanging in orbit around a single core body, singing each other\'s litanies back and forth until no voice among them is original. The core walks slowly. The core does not need to walk quickly. Everything it absorbed walks for it.',
      'The core body fights like the tomb\'s own warden: a telegraphed sweep of its whole mass that resolves a turn after it is announced, and a claw for anything that survives the reading. But the arithmetic of the fight is the arithmetic of the chorus, magos: the satellites die and rise, and the core endures. Sever the signal - wound the core in the same turn a satellite falls - and the protocols find no signal to reassemble against. At half integrity the data-cranz sings, and every tile you consecrated betrays you. Only the core\'s death ends this. The codex is precise about that.',
    ],
  },
  {
    id: 'congregation-satellite',
    threat: 3,
    mechanics: [
      'PULSE SHOT AT RANGE 3, HOVERS ABOVE HAZARD TERRAIN',
      'CHORUS ECHO: CASTS A DISTORTED COPY OF A PRIEST RITE, TELEGRAPHED, RESOLVES NEXT TURN',
      'REANIMATION PROTOCOLS: REASSEMBLES AT HALF STACK AFTER 2 ENEMY TURNS UNLESS THE CORE WAS WOUNDED THE TURN IT DIED',
    ],
    note: 'THE SECOND DEATH IS FINAL - SEE: REANIMATION PROTOCOLS',
    tactic: 'WOUND THE CORE IN THE TURN YOU DROP A SATELLITE, OR COUNT THE TURNS UNTIL IT RISES AGAIN.',
    lore: [
      'The satellites are what remains of the fleet\'s crews: tech-priests taken whole into the Congregation\'s gravity, now hovering shells of brazen plate that orbit the core and speak with its voice. Each one casts what the augurs name a chorus echo - a distorted copy of a rite from the priest\'s own deck, announced a full turn early as a telegraph, landing the turn after. A las-volley comes back as a severing line. A benediction comes back as corruption: the core knits itself closed where you would have healed, the satellite plates itself where you would have armoured, and a scan returns as a veil the overlay must read honestly.',
      'Kill a satellite and it does not stay killed. The shell drops where it fell, harmless and untargetable, while its reanimation protocols count two full enemy turns - the threat overlay reports the countdown, because the codex does not lie about arithmetic. At the count\'s end the shell rises at half integrity, once per fight. The counterplay is the severance: if the core itself took damage in the turn the satellite died, the signal is lost in transit, and nothing reassembles. Wound the core in the same breath you kill the satellite, or spend the rest of the fight shooting them both.',
    ],
  },
];

export const CODEX_KEY = 'omnissiah-codex-v1';

export function codexPortraitFile(id: EnemyTypeId): string {
  return `/art/processed/codex-${id}.png`;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V'] as const;

export function threatLabel(threat: number): string {
  return `THREAT: ${ROMAN[Math.max(0, Math.min(ROMAN.length - 1, threat - 1))]}`;
}

export type KillsByType = Partial<Record<EnemyTypeId, number>>;

function freshCodex(): CodexData {
  return { killed: [], encountered: [], sentinelPhase2: false };
}

export interface CodexStats {
  integrity: number;
  damage: number;
  move: number;
  range: number;
}

export function codexStats(id: EnemyTypeId): CodexStats {
  const type = ENEMY_TYPES[id];
  return {
    integrity: type.maxHp,
    damage: type.attackDamage,
    move: type.moveRange,
    range: type.attackRange,
  };
}

export function mergeKills(stored: ReadonlySet<string>, killsByType: KillsByType): Set<string> {
  const merged = new Set(stored);
  for (const [typeId, count] of Object.entries(killsByType)) {
    if ((count ?? 0) >0) merged.add(typeId);
  }
  return merged;
}

export function entryUnlocked(
  entry: CodexEntry,
  killed: ReadonlySet<string>,
  encountered: ReadonlySet<string> = new Set(),
): boolean {
  if (entry.id === 'scarab') {
    return killed.has('scarab') || killed.has('scarab-half')
      || encountered.has('scarab') || encountered.has('scarab-half');
  }
  return killed.has(entry.id) || encountered.has(entry.id);
}

export function codexUnlocked(
  stored: ReadonlySet<string>,
  killsByType: KillsByType,
  encountered: ReadonlySet<string> = new Set(),
): Record<string, boolean> {
  const killed = mergeKills(stored, killsByType);
  const unlocked: Record<string, boolean> = {};
  for (const entry of CODEX_ENTRIES) unlocked[entry.id] = entryUnlocked(entry, killed, encountered);
  return unlocked;
}

export function nextCodexSelection(current: string | null, delta: number): string {
  const ids = CODEX_ENTRIES.map((entry) => entry.id);
  const index = current === null ? -delta : Math.max(0, ids.indexOf(current as EnemyTypeId));
  return ids[(index + delta + ids.length) % ids.length]!;
}

export interface CodexData {
  killed: string [];
  encountered: string[];
  sentinelPhase2: boolean;
}

