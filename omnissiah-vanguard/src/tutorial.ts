import type { GridPos } from './projection';
import type { Reward } from './run';
import type { KVStore } from './storage';

export type TutorialEventName =
  | 'card-staged' | 'cast' | 'walk' | 'move-behind' | 'console-step'
  | 'end-turn' | 'kill' | 'reward-taken' | 'reach-exit';

export interface TutorialHost {
  root: HTMLElement;
  beginTutorialRun(): void;
  finishTutorial(): void;
  skipTutorial(): void;
  hideParkedTip(): void;
  setTaskLine(task: string | null): void;
  onEvent(handler: (name: TutorialEventName) => void): () => void;
  onLessonChanged?(): void;
  onLessonEntered?(lesson: TutorialLesson): void;
  onLessonShown?(lesson: TutorialLesson): void;
}

export interface TutorialLesson {
  id: string;
  title: string;
  body: string[];
  task: string | null;
  enterOn?: TutorialEventName;
  advance: { kind: 'continue' } | { kind: 'await'; event: TutorialEventName };
}

export const TUTORIAL_LESSONS: TutorialLesson[] = [
  {
    id: 'welcome',
    title: 'THE PRACTICE FLOOR',
    body: [
      'An enemy stands in front of you.',
      'If you die, the training restarts at the lesson you were on.',
    ],
    task: null,
    advance: { kind: 'continue' },
  },
  {
    id: 'staging',
    title: 'CHOOSING A TARGET',
    body: [
      'Click a card in your hand to select it. The tiles you can target will glow. Click one of them to load the card. Confirm casts it. Cancel puts it back, and the energy is not spent.',
    ],
    task: 'SELECT A CARD, THEN A GLOWING TILE',
    advance: { kind: 'await', event: 'card-staged' },
  },
  {
    id: 'casting',
    title: 'CASTING',
    body: [
      'Confirm fires the loaded card. Damage numbers will appear when you deal damage to a target.',
      'A card that needs no target, like a blessing, will cast on confirm alone.',
    ],
    task: 'PRESS CONFIRM',
    advance: { kind: 'await', event: 'cast' },
  },
  {
    id: 'energy',
    title: 'ENERGY',
    body: [
      'You start each turn with 3 energy. Every card shows its cost in the corner. You just spent 1. It comes back to 3 when your next turn begins.',
    ],
    task: null,
    advance: { kind: 'continue' },
  },
  {
    id: 'moving',
    title: 'MOVING',
    body: [
      'Click an empty tile within reach. You can also spend 1 energy to reposition yourself if you are in sticky situations.',
      'Confirm spends 1 energy for each tile you cross.',
    ],
    task: 'CLICK A TILE, THEN PRESS CONFIRM',
    advance: { kind: 'await', event: 'walk' },
  },
  {
    id: 'rear-arc',
    title: 'STRIKING FROM BEHIND',
    body: [
      'A hit from directly behind does 50 percent more damage (wow).',
      'The warrior in front of you is currently facing away. Move behind a target before you cast.',
    ],
    task: 'WALK BEHIND THE WARRIOR',
    advance: { kind: 'await', event: 'move-behind' },
  },
  {
    id: 'threat-end-turn',
    title: 'THE ENEMY TURN',
    body: [
      'The threat panel marks every tile the enemy can reach and attack before your next turn. The THREAT button in the right panel turns it on and off. End your turn and watch.',
    ],
    task: 'PRESS END TURN',
    advance: { kind: 'await', event: 'end-turn' },
  },
  {
    id: 'console',
    title: 'THE CONSOLE',
    body: [
      'Step on the console. It gives 2 parts and scans the next fight, so you can read what the enemy plans such as moving or attacking.',
    ],
    task: 'STEP ON THE CONSOLE TILE',
    advance: { kind: 'await', event: 'console-step' },
  },
  {
    id: 'the-kill',
    title: 'THE KILL',
    body: [
      'The enemy falls.',
      'Your run begins after the stairs.',
    ],
    task: null,
    enterOn: 'kill',
    advance: { kind: 'continue' },
  },
  {
    id: 'reward',
    title: 'THE REWARD',
    body: [
      'Pick one card of three. Every fight offers a choice like this.',
    ],
    task: 'TAKE ONE CARD',
    advance: { kind: 'await', event: 'reward-taken' },
  },
  {
    id: 'stairs',
    title: 'THE STAIRS',
    body: [
      'Walk to the stairs. The gate is open because no more chambers stand on this floor. On a real floor the gate stays shut until every fight in the vault is cleared.',
    ],
    task: 'WALK TO THE STAIRS',
    advance: { kind: 'await', event: 'reach-exit' },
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

export const TUTORIAL_REWARD: Reward[] = [
  { kind: 'card', id: 'las-volley' },
  { kind: 'card', id: 'iron-vigil' },
  { kind: 'card', id: 'repair-litany' },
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
  sanctum: 'Once per floor the forge sanctum restores 10 integrity for free, no parts asked, no debt recorded; take the benediction before you descend.',
  tau: 'Xenos marksmanship marks what it shoots: each pathfinder hit fixes a mark on the priest, and every attack of the salvage party spends the marks at 1 more damage apiece; Firewall Litany cleanses them all.',
} as const;

export type TutorialFacing = 'north' | 'south' | 'east' | 'west';

export const TUTORIAL_FLOOR: string[] = [
  '#############',
  '#........eee#',
  '#........eee#',
  '#.....hh.eee#',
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

export interface TutorialRooms {
  fight: { x: number; y: number; w: number; h: number };
  exit: { x: number; y: number; w: number; h: number };
}

export function tutorialRooms(): TutorialRooms {
  const tiles = TUTORIAL_FLOOR.map((row) => [...row]);
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = 0;
  let maxY = 0;
  for (const [y, row] of tiles.entries()) {
    for (const [x, tile] of row.entries()) {
      if (tile !== 'e') continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  return {
    fight: { x: 1, y: 1, w: minX - 1, h: tiles.length - 2 },
    exit: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
  };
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
  restartLesson(): void;
  advanceOnEvent(name: TutorialEventName): void;
  destroy(): void;
} {
  let overlay: HTMLElement | null = null;
  let popup: HTMLElement | null = null;
  let index = -1;
  let awaitingEntry = false;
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
    host.setTaskLine(lesson.task);
    host.onLessonShown?.(lesson);
    const overlayElement = ensureOverlay();
    popup?.remove();
    popup = document.createElement('div');
    popup.className = lesson.id === 'reward' ? 'tutorial-popup tutorial-popup-top' : 'tutorial-popup';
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
    const skipButton = document.createElement('button');
    skipButton.id = 'tutorial-skip';
    skipButton.className = 'tutorial-popup-skip';
    skipButton.textContent = 'SKIP THE TRAINING';
    skipButton.addEventListener('click', () => skip());
    popup.appendChild(skipButton);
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
      host.setTaskLine(null);
      host.finishTutorial();
      return;
    }
    const lesson = TUTORIAL_LESSONS[next]!;
    if (lesson.enterOn !== undefined) {
      index = next;
      awaitingEntry = true;
      host.setTaskLine(null);
      host.onLessonEntered?.(lesson);
      const overlayElement = ensureOverlay();
      popup?.remove();
      popup = document.createElement('div');
      popup.className = 'tutorial-popup-paragraph';
      const entryLine = document.createElement('p');
      entryLine.className = 'tutorial-popup-paragraph';
      entryLine.textContent = 'Finish the enemy.';
      popup.appendChild(entryLine);
      const entrySkip = document.createElement('button');
      entrySkip.id = 'tutorial-skip';
      entrySkip.className = 'tutorial-popup-skip';
      entrySkip.textContent = 'SKIP THE TRAINING';
      entrySkip.addEventListener('click', () => skip());
      popup.appendChild(entrySkip);
      overlayElement.appendChild(popup);
      return;
    }
    showLesson(next);
  }

  function continueLesson(): void {
    if (awaitingEntry) return;
    if (currentLesson()?.advance.kind === 'continue') advance();
  }

  function restartLesson(): void {
    host.beginTutorialRun();
    awaitingEntry = false;
    showLesson(index);
  }

  function skip(): void {
    host.skipTutorial();
  }

  function advanceOnEvent(name: TutorialEventName): void {
    const lesson = currentLesson();
    if (lesson === null) return;
    if (awaitingEntry) {
      if (lesson.enterOn !== name) return;
      awaitingEntry = false;
      showLesson(index);
      return;
    }
    if (lesson.advance.kind === 'await' && lesson.advance.event === name) advance();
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
    awaitingEntry = false;
  }

  return {
    start,
    currentLesson,
    wantsThreatOverlay,
    continueLesson,
    restartLesson,
    advanceOnEvent,
    destroy,
  };
}
