import type { GridPos } from './projection';
import type { KVStore } from './storage';

export type TutorialEventName =
  | 'card-staged' | 'cast' | 'walk' | 'console-step'
  | 'end-turn' | 'codex-open';

export interface TutorialHost {
  root: HTMLElement;
  beginTutorialRun(): void;
  finishTutorial(): void;
  hideParkedTip(): void;
  onEvent(handler: (name: TutorialEventName) => void): () => void;
  onLessonChanged?(): void;
}

export interface TutorialLesson {
  id: string;
  title: string;
  body: string[];
  advance: { kind: 'continue' } | { kind: 'await'; event: TutorialEventName };
}

export const TUTORIAL_LESSONS: TutorialLesson[] = [
  {
    id: 'welcome',
    title: 'THE TRAINING FLOOR',
    body: [
      'Ave, initiate. This floor is practice: no score is recorded, and no failure is judged. When the warrior falls it rises again, and you may try each rite as often as you wish.',
      'One verb governs the turn: END TURN closes your phase and wakes the enemy. Everything else this floor teaches hangs from that rhythm.',
    ],
    advance: { kind: 'continue' },
  },
  {
    id: 'card-anatomy',
    title: 'ANATOMY OF A CARD',
    body: [
      'Your hand sits docked at the bottom of the screen. Each card is a data-slate: the cost stud names the energy it demands, the seal marks its kind, and the readout below the name tells exactly what the rite does.',
      'Read the readout before you cast. Every rite obeys its printed word. The tags a card can earn later are named in the codex glossary under UPGRADING A CARD.',
    ],
    advance: { kind: 'continue' },
  },
  {
    id: 'staging',
    title: 'STAGING A RITE',
    body: [
      'Click a card in your hand to select it. Selecting readies the rite but stages nothing: the legal target tiles glow while the selection waits.',
      'Click a glowing tile to stage the rite. Staging is not casting: the rite is loaded, yet unfired. CONFIRM casts the staged rite, and CANCEL backs out with the energy unspent. Select any card, then click a glowing tile to advance this lesson.',
    ],
    advance: { kind: 'await', event: 'card-staged' },
  },
  {
    id: 'casting',
    title: 'THE RITE RESOLVES',
    body: [
      'On your confirm, the rite resolves. Damage floaters rise from the target, and the enemy plates report what remains standing.',
      'A rite that needs no target - a blessing, a scan, a consecration - casts on CONFIRM alone, no tile chosen. Press CONFIRM to cast the staged rite and complete the arc you began in staging.',
    ],
    advance: { kind: 'await', event: 'cast' },
  },
  {
    id: 'rear-arc',
    title: 'THE REAR ARC',
    body: [
      'The Omnissiah rewards the patient blade. A strike delivered from directly behind a foe deals 50 percent more damage, for its plating is thinner at the back.',
      'The training warrior ahead spawned facing away from you. Remember this gift when the moment to strike arrives.',
    ],
    advance: { kind: 'continue' },
  },
  {
    id: 'threat-end-turn',
    title: 'THREAT AND THE ENEMY TURN',
    body: [
      'The threat overlay paints every tile an enemy can reach and strike before your next turn. It is armed now: the marked tiles are the danger. The THREAT toggle above the hand turns it on or off at any time.',
      'Press END TURN and watch the enemy turn resolve.',
    ],
    advance: { kind: 'await', event: 'end-turn' },
  },
  {
    id: 'codex-save',
    title: 'THE CODEX MECHANICA',
    body: [
      'The CODEX MECHANICA holds three tabs: the bestiary of known foes, the glossary of rites and statuses, and the terrain archive. Open it now - it is your ledger of everything the tomb has shown you.',
      'When this lesson closes, the training ends: this run is not kept, and a fresh descent begins at floor 1. The Machine God watches. Proceed.',
    ],
    advance: { kind: 'await', event: 'codex-open' },
  },
];

export const TUTORIAL_DECK: string[] = [
  'las-prayer',
  'severance',
  'servo-skull',
  'consecrate',
  'cog-step',
  'machine-blessing',
];

export const TUTORIAL_PENDING_KEY = 'omnissiah-tutorial-pending-v1';

export function markTutorialPending(store: KVStore): void {
  try {
    store.setItem(TUTORIAL_PENDING_KEY, String(Date.now()));
  } catch {
  }
}

export function clearTutorialPending(store: KVStore): void {
  try {
    store.removeItem(TUTORIAL_PENDING_KEY);
  } catch {
  }
}

export function consumeTutorialPending(store: KVStore): boolean {
  try {
    const pending = store.getItem(TUTORIAL_PENDING_KEY) !== null;
    if (pending) store.removeItem(TUTORIAL_PENDING_KEY);
    return pending;
  } catch {
    return false;
  }
}

export const MECHANIC_PRIMERS = {
  shrine: 'The deeper shrines answer a fourth rite: the Rite of Unification trades 12 parts and two of your cards for one fused litany that casts both halves in sequence at the cheaper cost.',
  hazard: 'Hazard terrain is unclean ground: end your turn upon the grate and it burns 2 integrity from the priest.',
  status: 'Beyond the training floor the tombs hang states upon the priest; read every new mark upon your frame, for the codex glossary names each affliction and its cure.',
  stance: 'A stance rite fixes the weapon posture of the priest for the whole fight; cast another to change it, and a fresh fight returns the posture to standard.',
  sanctum: 'Once per floor the forge sanctum restores 10 integrity for free - no parts asked, no debt recorded; take the benediction before you descend.',
  tau: 'Xenos marksmanship marks what it shoots: each pathfinder hit fixes a mark on the priest, and every attack of the salvage party spends the marks at 1 more damage apiece; Firewall Litany cleanses them all.',
} as const;

export type TutorialFacing = 'north' | 'south' | 'east' | 'west';

export const TUTORIAL_FLOOR: string[] = [
  '#############',
  '#.......mm..#',
  '#........mm.#',
  '#.....hh....#',
  '#PW.........#',
  '#...........#',
  '#...........#',
  '#...c....s..#',
  '#############',
];

export const TUTORIAL_WARRIOR_FACING: TutorialFacing = 'east';

export interface TutorialFloorParse {
  tiles: string[][];
  width: number;
  height: number;
  priestStart: { x: number; y: number };
  warrior: { x: number; y: number; facing: TutorialFacing };
}

export function parseTutorialFloor(): TutorialFloorParse {
  const tiles = TUTORIAL_FLOOR.map((row) => [...row]);
  let priestStart: TutorialFloorParse['priestStart'] | null = null;
  let warrior: TutorialFloorParse['warrior'] | null = null;
  for (const [y, row] of tiles.entries()) {
    for (const [x, tile] of row.entries()) {
      if (tile === 'P') priestStart = { x, y };
      if (tile === 'W') warrior = { x, y, facing: TUTORIAL_WARRIOR_FACING };
    }
  }
  if (!priestStart || !warrior) {
    throw new Error('TUTORIAL_FLOOR must contain one P and one W');
  }
  const width = tiles[0]?.length ?? 0;
  return { tiles, width, height: tiles.length, priestStart, warrior };
}

export interface TutorialGlowState {
  lessonId: string | null;
  cardStaged: boolean;
  stagedTargets: readonly GridPos[];
  player: GridPos;
  reachable: ReadonlySet<string>;
}

export function tutorialGlowTiles(state: TutorialGlowState): GridPos[] {
  switch (state.lessonId) {
    case 'staging':
    case 'casting':
      return state.cardStaged ? [...state.stagedTargets] : [];
    default:
      return [];
  }
}

export function createTutorialController(host: TutorialHost): {
  start(): void;
  currentLesson(): TutorialLesson | null;
  wantsThreatOverlay(): boolean;
  continueLesson(): void;
  advanceOnEvent(name: TutorialEventName): void;
  destroy(): void;
} {
  let overlay: HTMLElement | null = null;
  let popup: HTMLElement | null = null;
  let index = -1;
  const unsubscribe = host.onEvent(advanceOnEvent);

  function currentLesson(): TutorialLesson | null {
    return TUTORIAL_LESSONS[index] ?? null;
  }

  function wantsThreatOverlay(): boolean {
    return currentLesson()?.id === 'threat-end-turn';
  }

  function ensureOverlay(): HTMLElement {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'tutorial-overlay';
      host.root.appendChild(overlay);
    }
    return overlay;
  }

  function showLesson(lessonIndex: number): void {
    const lesson = TUTORIAL_LESSONS[lessonIndex];
    if (!lesson) return;
    index = lessonIndex;
    host.hideParkedTip();
    host.onLessonChanged?.();
    const overlayElement = ensureOverlay();
    popup?.remove();
    popup = document.createElement('div');
    popup.className = 'tutorial-popup';
    const title = document.createElement('h2');
    title.className = 'tutorial-popup-title';
    title.textContent = lesson.title;
    popup.appendChild(title);
    for (const paragraph of lesson.body) {
      const body = document.createElement('p');
      body.className = 'tutorial-popup-paragraph';
      body.textContent = paragraph;
      popup.appendChild(body);
    }
    if (lesson.advance.kind === 'continue') {
      const button = document.createElement('button');
      button.className = 'tutorial-popup-continue';
      button.textContent = 'CONTINUE';
      button.addEventListener('click', () => continueLesson());
      popup.appendChild(button);
    }
    overlayElement.appendChild(popup);
  }

  function advance(): void {
    const next = index + 1;
    if (next >= TUTORIAL_LESSONS.length) {
      popup?.remove();
      popup = null;
      overlay?.remove();
      overlay = null;
      index = -1;
      host.finishTutorial();
      return;
    }
    showLesson(next);
  }

  function continueLesson(): void {
    if (currentLesson()?.advance.kind === 'continue') advance();
  }

  function advanceOnEvent(name: TutorialEventName): void {
    const lesson = currentLesson();
    if (lesson?.advance.kind === 'await' && lesson.advance.event === name) advance();
  }

  function start(): void {
    host.beginTutorialRun();
    showLesson(0);
  }

  function destroy(): void {
    unsubscribe();
    popup?.remove();
    popup = null;
    overlay?.remove();
    overlay = null;
    index = -1;
  }

  return { start, currentLesson, wantsThreatOverlay, continueLesson, advanceOnEvent, destroy };
}

