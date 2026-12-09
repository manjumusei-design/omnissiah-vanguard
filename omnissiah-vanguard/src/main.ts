import { isBlocked, makeDemoBoard, type TileKind } from './board';
import { AudioEngine, CUE_IDS, castCueForCard, type CueId } from './audio';
import {
  BOSS_VARIANT_NAMES,
  COMMANDER_BONUS_PARTS,
  bossPlateName,
  commanderSpoils,
  SENTINEL_PHASE2_HP,
  sentinelMaxHp,
  sentinelRepair,
  bossPlateMaxHp,
  bossVariantRoll,
  type BossVariant,
} from './boss';
import { type AffixId } from './affixes';
import { CARDS, type CardDef } from './cards';
import {
  gravWellTiles,
  armedVentTiles,
  forecastCastDamage,
  HAZARD_DAMAGE,
  MOVE_RANGE,
  PLAYER_MAX_HP,
  aimAtNearestVisibleFoe,
  applyBoardMutation,
  castRite,
  computeThreatCounts,
  createCombat,
  damageBoostSources,
  damageEnemy,
  diagonalOpen,
  drawCards,
  energyPerTurn,
  endPlayerTurn,
  castRange,
  chebyshev,
  enemyTurn,
  enemyMaxHp,
  facingFromDelta,
  fighterName,
  healCastDoesNothing,
  maxHpForRelics,
  movePlayer,
  playerMaxHp,
  REAPABLE_TYPES,
  riteCost,
  SANCTIFIED_BONUS,
  sanctifiedStrikeDamage,
  scanRevealed,
  scrambleHand,
  setFacing,
  tilesWithin,
  ventArmed,
  type CombatState,
  type CombatEvent,
} from './combat';
import {
  CODEX_ENTRIES,
  DOCTRINE_DOCS,
  GLOSSARY,
  TERRAIN,
  CODEX_KEY,
  codexStats,
  codexUnlocked,
  loadCodex,
  mergeCodex,
  nextCodexSelection,
  saveCodex,
  threatLabel,
  type CodexData,
} from './codex';
import { ENEMY_TYPES, type EnemyTypeId } from './enemies';
import { hideGlossaryPop, installGlossaryHover, moveGlossaryPop, showGlossaryPop } from './glossary';
import { floorEntrySlot } from './servicelog';
import { MECHANIC_PRIMERS } from './tutorial';
import {
  TAU_TYPES, easeDeepPackHp, sealEncounter, spawnPlacements, type SpawnPlacement } from './encounters';
import {
  arenaBossSpawn,
  chamberGateTiles,
  combatThresholdRoom,
  congregationBossSpawn,
  congregationSanctumTiles,
  congregationSatelliteSpawns,
  computeDoors,
  computeVisibility,
  decalAt,
  deriveFloorTerrain,
  generateArena,
  generateCongregationArena,
  generateFloor,
  generateTauArena,
  roomAt,
  roomBoard,
  sealedBoard,
  tauArenaBossSpawn,
  tauArenaEscortSpawn,
  type DecalKind,
  type DungeonFloor,
  type Room,
} from './dungeon';
import { drawEnemyPortrait, enemyHitRect, loadEnemyArt, loadRig, loadTurretArt } from './rig';
import { loadPriest3DFrames } from './priest3d';
import { PRIEST_FOOT_OFFSET, statusPipViews, tileFoot, WALL_HEIGHT, type FloaterView, type GlowView, type TileTint, type UnitView } from './render';
import { setForcedReducedMotion } from './rig';
import {
  clearSave,
  readSaveOutcome,
  writeSave,
  SAVE_KEY,
  SAVE_VERSION,
  type PendingRewardContext,
  type PendingRewardData,
  type SavableMode,
  type SaveData,
} from './save';
import { consumeImportSuppression } from './import-suppression';
import { OPTIONS_KEY, loadOptions, saveOptions, type Options } from './options';
import { BEST_KEY, computeScore, loadBest, saveBest, scoreBreakdown } from './score';
import {
  HISTORY_KEY,
  loadHistory,
  recordRunOnce,
  shouldRecord,
  type HistoryEntry,
} from './runHistory';
import { loadBoardTextures } from './textures';
import {
  clampCameraToGrid,
  readField,
  snapToPixel,
  spriteBodyGridAt,
  toGrid,
  toScreen,
  type GridPos,
  type ScreenPos,
  type SpriteHit,
} from './projection';
import {
  MIN_ZOOM,
  boardFromScreen,
  clampZoom,
  screenFromBoard,
  zoomAfterWheel,
  type Point,
} from './zoom';
import { ASH_GRAY, BRASS, NEAR_BLACK } from './palette';
import {
  createBackground,
  drawScreenBackdrop,
  drawScene,
  drawTerrainSample,
  type TerrainSampleKind,
  type Camera,
  type IntentView,
  type Scene,
} from './render';
import { Presenter } from './present';
import { PresenterClock, PRESENTER_HEARTBEAT_MS } from './presentClock';
import { planEnemyTurn } from './combat';
import { armedCastStatus, blocksNewAction, canConfirm, CONFIRM_HINT, isSelfCast, needsSecondTurretTile, pendingStatus, routeClick, type PendingAction } from './pending';
import { gateDrift, pendingGate, QueuedEndTurn, type PendingGate } from './turnGate';
import { TurnStartDraws } from './turn-start';
import { castHint, castStageTargeting, castTargeting, isNoTargetCast, legalTargetKeys, type CastTargeting } from './targeting';
import { MessageStack, sentenceCase } from './messages';
import { tileKey } from './threat';
import { RELICS, hasRelicHook } from './relics';
import { drawFloorModifier, modifierById, stormRearms } from './modifiers';
import { ACTS, actOf, biomeFor, modifierNoneOdds, resolveDescent } from './floorFlow';
import { genetorGreeting } from './genetor';
import {
  DECK_CAP,
  DOCTRINES,
  FUSION_COST,
  addRelic,
  addReward,
  addParts,
  createRun,
  addKillsByType,
  fuseCards,
  markEncountered,
  MAX_CAST_STAGES,
  payParts,
  purgeCard,
  recordDescend,
  recordVictory,
  recordWin,
  rollConclaveVisit,
  rollRewards,
  SHOP_PRICES,
  runSummary,
  acceptCrusade,
  comboPricingBlocked,
  CRUSADES,
  crusadeBossParts,
  crusadePartsPerKill,
  drawCrusade,
  genetorPrice,
  sanctumHealBlocked,
  startingIntegrity,
  type CrusadeId,
  type Reward,
  type RunState,
  type ShopOffer,
  type ShopOfferKind,
  type ShopVisit,
} from './run';
import {
  hasTuneSlots,
  applyUpgrade,
  canUpgrade,
  cardEffects,
  cardTargetStages,
  effectiveCost,
  isFusedId,
  resolveCard,
  upgradedCardView,
  type UpgradeKind,
} from './upgrades';
import { makeDemoUnits, type Facing } from './units';
import {
  comboCost,
  flashEnergy,
  pushRejectedTile,
  objectiveText,
  renderCodexIndex,
  renderGlossaryIndex,
  renderPurgeList,
  renderPreviewMarkup,
  purgePreviewMarkup,
  renderTerrainIndex,
  renderUpgradePicker,
  renderUpgradeRows,
  setBossPlate,
  setChargeReadout,
  setCodexDetail,
  setGlossaryDetail,
  setTerrainDetail,
  setDeckLabel,
  setEnergy,
  setFloorChip,
  setHand,
  setHandDeckLabel,
  setHandNote,
  setTerrainChip,
  setIntegrity,
  setOverlaySummary,
  setOverlayCoda,
  clearOverlayScore,
  setOverlayScore,
  setOverwatchChip,
  setPileReadout,
  setCrusadePlate,
  setPriestStatus,
  setRelics,
  setRewardCards,
  setMessage,
  setObjective,
  setStanceChip,
  setTurnBanner,
  hideTip,
  showDeckViewer,
  combatBannerLabel,
  UI_SCALE_MIN,
  applyUiScale,
  fusionReady,
  hoverIntentHint,
  refitHandCards,
  uiScaleFor,
  type CodexDetail,
  type CombatBannerLabel,
  type BossPlateView,
  type RewardChoice,
  type HandHandlers,
  type RejectedTile,
  type UpgradePickerState,
} from './ui';
import {
  clearTutorialPending,
  consumeTutorialPending,
  createTutorialController,
  markTutorialPending,
  parseTutorialFloor,
  tutorialGlowTiles,
  TUTORIAL_DECK,
  type TutorialEventName,
  type TutorialGlowState,
  type TutorialHost,
} from './tutorial';
import {
  CHARTER_ACT2,
  CHARTER_ACT3,
  CHARTER_BODY,
  CHARTER_TITLE,
  COMMANDER_TAUNT_F2,
  COMMANDER_WITHDRAWAL,
  CONCLAVE_FRAMING,
  CONGREGATION_GREETING,
  CRANZ_SINGS,
  DEATH_LINE_ACT1,
  DEATH_LINE_ACT2,
  DEATH_LINE_ACT3,
  FOUNDRY_ARRIVAL,
  GENETOR_NAME,
  VAULT_ARRIVAL,
  VICTORY_CODA,
  deploymentNarrative,
} from './narrative';

if (window.__omvBooted === true) {
  await new Promise<void>(() => {});
}
window.__omvBooted = true;

const DOOR_GRATE_SECONDS = 0.25;
const REVEAL_RING_MS = 60;
const MAX_REVEAL_RINGS = 8;
const REJECT_FLASH_SECONDS = 0.45;
const PANEL_INPUT_GRACE_MS = 400;
const MENU_INPUT_GRACE_MS = 400;
const MENU_GATE_HINT = 'ONE MOMENT - THE GATE IS STILL SETTLING';
const FIZZLE_FLOAT_SECONDS = 0.8;
const FIZZLE_FLOAT_LIFT = 30;
const DESCEND_FADE_MS = 400;
const ACT_RECOVERY_HEAL = 10;
const ACT_RECOVERY_MESSAGE = 'THE MACHINE-SPIRIT TENDS YOUR HULL - TEN INTEGRITY RENEWED';
const EARLY_DESCENT_PARTS = 10;
const EARLY_DESCENT_LABEL =
  'DESCEND EARLY - SKIP THE LAST CHAMBER (10 PARTS) - KEEP YOUR CURRENT INTEGRITY';
const EARLY_DESCENT_STANDING =
  `THE DESCENT OPENS FOR A TITHE OF ${EARLY_DESCENT_PARTS} PARTS - ONE CHAMBER'S SPOILS STAY IN THE TOMB`;
const EARLY_DESCENT_SEALED_LABEL = 'DESCEND EARLY - SEALED BY THE ARENA BENEATH';
const EARLY_DESCENT_SEALED_MESSAGE = 'THE EARLY DESCENT IS SEALED - THE ARENA ANSWERS BENEATH';
const SANCTUM_HEAL_LABEL = 'REJUVENATE +10 INTEGRITY';
const SANCTUM_HEAL_WITHHELD_LABEL = 'REJUVENATE - WITHHELD BY YOUR CRUSADE';
const SANCTUM_HEAL_SPENT_LABEL = 'REJUVENATE - THE ALTAR IS SPENT';
const SANCTUM_HEAL_WITHHELD_MESSAGE = 'THE FORGE SANCTUM WITHHOLDS ITS REJUVENATION';
const BARE_AUGMETICS_SANCTUM_DISCLOSURE =
  "Accepting this crusade voids the sanctum's rejuvenation clause.";
const SCRAMBLE_LOCK_MESSAGE = 'THE SCRAMBLE LOCKS THIS RITE - A COUNTER-SONG CAN UNWIND IT';
const BIONIC_PLATES_HEAL = 3;
const SANCTUM_HEAL = 10;
const CONSOLE_PARTS = 2;
const CONSOLE_HINT_LINE = 'A DATA CONSOLE HUMS NEARBY - STEP ON ITS TILE TO COPY THE STACK';
const GENETOR_HEAL = 10;
const WIN_TEXT = 'TOMB CLEARED - THE OMNISSIAH IS PLEASED';
const DEATH_LINES: Record<1 | 2 | 3, string> = {
  1: DEATH_LINE_ACT1,
  2: DEATH_LINE_ACT2,
  3: DEATH_LINE_ACT3,
};
const WAIT_BUSY_MESSAGE = 'WAIT FOR THE ACTION TO RESOLVE';
const EXPLORE_MOVE_HINT = 'CLICK A TILE TO MARCH';
const RESUME_GATE_MESSAGE = 'A RUN SLEEPS - RESUME OR ABANDON IT';
const NOTHING_TO_ABANDON_MESSAGE = 'NOTHING SLEEPS - THERE IS NO RUN TO ABANDON';
const NO_ESCAPE_MESSAGE = 'NO ESCAPE - EVERY STEP IS COVERED';
const DESCEND_IN_PROGRESS_MESSAGE = 'THE DESCEND IS ALREADY UNDERWAY';
const INTEGRITY_WHOLE_MESSAGE = 'INTEGRITY ALREADY WHOLE';
const EMPTY_DECK_MESSAGE = 'THE DECK IS SPENT - NO RITES TO PLAY';
const FINAL_FLOOR = ACTS[ACTS.length - 1]!.floors[ACTS[ACTS.length - 1]!.floors.length - 1]!;
const COMMANDER_NAME = ENEMY_TYPES['xv8-crisis-suit'].name.toUpperCase();
const COMMANDER_GREETING = `THE ${COMMANDER_NAME} ANSWERS YOUR TRESPASS - DOORS SEALED`;
const COMMANDER_SUPREME_GREETING = `THE ${BOSS_VARIANT_NAMES.supreme} ANSWERS YOUR TRESPASS - ITS VOLLEYS CYCLE AND TWO ESCORTS ANSWER ITS WOUNDS - DOORS SEALED`;
const COMMANDER_ARRIVAL = "A T'AU DROP SHIP BURNS THROUGH THE TOMBS";
const COMMANDER_OBJECTIVE = `SLAY THE ${COMMANDER_NAME}`;
const COMMANDER_REWARD_TITLE = `SPOILS OF THE ${COMMANDER_NAME}`;
const SENTINEL_REWARD_TITLE = 'SPOILS OF THE TOMB SENTINEL';
const CONGREGATION_OBJECTIVE = 'SLAY THE CONGREGATION CORE';
const SPAWN = { x: 6, y: 4 };
const TUTORIAL_OBJECTIVE = 'TRAINING FLOOR - LEARN THE RITES';

type Mode = 'explore' | 'combat' | 'reward' | 'sanctum' | 'won' | 'lost';

interface GameState {
  run: RunState;
  floor: DungeonFloor;
  floorNumber: number;
  playerGrid: GridPos;
  playerHp: number;
  explored: string[];
  revealed: Map<string, number>;
  doorsOpen: boolean;
  activeFight: CombatState | null;
  mode: Mode;
  sanctumHealed: boolean;
  sanctumClaimed: boolean;
  usedShrines: string[];
  usedConclaves: string[];
  consoleIntel: boolean;
  scanArmed: boolean;
  tauIncursionSeen: boolean;
  shrinePrimerSeen: boolean;
  hazardPrimerSeen: boolean;
  statusPrimerSeen: boolean;
  stancePrimerSeen: boolean;
  sanctumPrimerSeen: boolean;
  tauPrimerSeen: boolean;
  crusadeDeclined: boolean;
  rngState: number;
  pendingReward: PendingRewardData | null;
}

const DIRS8: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

function mulberryValue(state: number): number {
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function runRng(): number {
  game.rngState = (game.rngState + 0x6d2b79f5) | 0;
  return mulberryValue(game.rngState);
}

function roomFightRng(room: Room): () => number {
  let state = room.packSeed ?? 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    return mulberryValue(state);
  };
}

function requireElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id} element`);
  return el as T;
}

function demoEnemyPlacements(): { typeId: EnemyTypeId; pos: GridPos }[] {
  return makeDemoUnits()
    .filter((u) => u.typeId !== 'techpriest')
    .map((u) => ({ typeId: u.typeId as EnemyTypeId, pos: { ...u.pos } }));
}

const canvas = requireElement<HTMLCanvasElement>('board');
const ctxOrNull = canvas.getContext('2d');
if (!ctxOrNull) throw new Error('2D context unavailable');
const ctx: CanvasRenderingContext2D = ctxOrNull;

const threatButton = requireElement<HTMLButtonElement>('threat-toggle');
const endTurnButton = requireElement<HTMLButtonElement>('end-turn');
const confirmButton = requireElement<HTMLButtonElement>('confirm');
const cancelButton = requireElement<HTMLButtonElement>('cancel');
const railWest = requireElement<HTMLElement>('rail-west');
const railEast = requireElement<HTMLElement>('rail-east');
const railLeft = requireElement<HTMLElement>('rail-left');
const overlay = requireElement<HTMLElement>('overlay');
const overlayText = requireElement<HTMLElement>('overlay-text');
const overlaySummary = requireElement<HTMLElement>('overlay-summary');
const restartButton = requireElement<HTMLButtonElement>('restart');
const historyToggle = requireElement<HTMLButtonElement>('history-toggle');
const historyPanel = requireElement<HTMLElement>('history');
const historyRows = requireElement<HTMLElement>('history-rows');
const historyClose = requireElement<HTMLButtonElement>('history-close');
const rewardPanel = requireElement<HTMLElement>('reward');
const declineButton = requireElement<HTMLButtonElement>('decline');
const deckViewerPanel = requireElement<HTMLElement>('deck-viewer');
const deckViewerClose = requireElement<HTMLButtonElement>('deck-viewer-close');
const sanctumPanel = requireElement<HTMLElement>('sanctum');
const sanctumIntegrity = requireElement<HTMLElement>('sanctum-integrity');
const sanctumHealButton = requireElement<HTMLButtonElement>('sanctum-heal');
const sanctumReclaimButton = requireElement<HTMLButtonElement>('sanctum-reclaim');
const sanctumDescendButton = requireElement<HTMLButtonElement>('sanctum-descend');
const sanctumLeaveButton = requireElement<HTMLButtonElement>('sanctum-leave');
const sanctumActions = requireElement<HTMLElement>('sanctum-actions');
const sanctumPicker = requireElement<HTMLElement>('sanctum-picker');
const sanctumDeckList = requireElement<HTMLElement>('sanctum-deck-list');
const sanctumPreview = requireElement<HTMLElement>('sanctum-preview');
const sanctumPickActions = requireElement<HTMLElement>('sanctum-pick-actions');
const shrinePanel = requireElement<HTMLElement>('shrine');
const shrineDeckList = requireElement<HTMLElement>('shrine-deck-list');
const shrinePurgeList = requireElement<HTMLElement>('shrine-purge-list');
const shrinePreview = requireElement<HTMLElement>('shrine-preview');
const shrinePickActions = requireElement<HTMLElement>('shrine-pick-actions');
const rewardTitle = requireElement<HTMLElement>('reward-title');
const startOverlay = requireElement<HTMLElement>('start-overlay');
const startOverlayRun = requireElement<HTMLElement>('start-overlay-run');
const resumeButton = requireElement<HTMLButtonElement>('resume-run');
const abandonButton = requireElement<HTMLButtonElement>('abandon-run');
const optionsToggle = requireElement<HTMLButtonElement>('options-toggle');
const optionsPanel = requireElement<HTMLElement>('options');
const optionsClose = requireElement<HTMLButtonElement>('options-close');
const volumeSlider = requireElement<HTMLInputElement>('options-volume');
const volumeValue = requireElement<HTMLElement>('options-volume-value');
const reducedMotionBox = requireElement<HTMLInputElement>('options-reduced-motion');
const colorblindBox = requireElement<HTMLInputElement>('options-colorblind');
const codexToggle = requireElement<HTMLButtonElement>('codex-toggle');
const codexPanel = requireElement<HTMLElement>('codex');
const codexClose = requireElement<HTMLButtonElement>('codex-close');
const codexIndex = requireElement<HTMLElement>('codex-index');
const codexDetail = requireElement<HTMLElement>('codex-detail');
const newGameOverlay = requireElement<HTMLElement>('new-game');
const newGameTrainingNote = requireElement<HTMLElement>('new-game-training-note');
const charterOverlay = requireElement<HTMLElement>('charter');
const topUnit = requireElement<HTMLElement>('top-unit');
const handBar = requireElement<HTMLElement>('hand');
const charterTitle = requireElement<HTMLElement>('charter-title');
const charterBody = requireElement<HTMLElement>('charter-body');
const charterAccept = requireElement<HTMLButtonElement>('charter-accept');
const CHARTER_ACCEPT_LABEL = 'BEGIN THE DESCENT';
const CRUSADE_DECLINE_LABEL = 'DECLINE';
const crusadeDecline = document.createElement('button');
crusadeDecline.type = 'button';
crusadeDecline.id = 'crusade-decline';
crusadeDecline.textContent = CRUSADE_DECLINE_LABEL;
const beginTrainingButton = requireElement<HTMLButtonElement>('begin-training');
const directDeploymentButton = requireElement<HTMLButtonElement>('direct-deployment');
const newGameDeclineButton = requireElement<HTMLButtonElement>('new-game-decline');
const newGameActions = requireElement<HTMLElement>('new-game-actions');
const replayTutorialButton = requireElement<HTMLButtonElement>('options-replay-tutorial');
const tutorialConfirmPanel = requireElement<HTMLElement>('tutorial-confirm');
const tutorialConfirmAccept = requireElement<HTMLButtonElement>('tutorial-confirm-accept');
const tutorialConfirmCancel = requireElement<HTMLButtonElement>('tutorial-confirm-cancel');

const camera: Camera = { x: 0, y: 0 };

let boardZoom = 1;
const zoomFocal: Point = { x: 0, y: 0 };

function boardPoint(canvasX: number, canvasY: number): Point {
  return boardFromScreen({ x: canvasX, y: canvasY }, boardZoom, zoomFocal, camera);
}

function screenPoint(boardX: number, boardY: number): Point {
  return screenFromBoard({ x: boardX, y: boardY }, boardZoom, zoomFocal, camera);
}

const PAN_DRAG_THRESHOLD_PX = 6;
const PAN_RESET_EASE = 0.22;
const PRIEST_CENTER_BIAS = 0.44;
const FIGHT_FRAME_TOP_PX = 84;
let fightFrameMinFootY: number | null = null;
const panOffset = { x: 0, y: 0 };
let panPress: { id: number; startX: number; startY: number; lastX: number; lastY: number } | null = null;
let panGesture = false;
let panReturnPending = false;
let background: HTMLCanvasElement;

function fitCamera(): void {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const pw = Math.round(w * window.devicePixelRatio);
  const ph = Math.round(h * window.devicePixelRatio);
  if (canvas.width === pw && canvas.height === ph) return;
  canvas.width = pw;
  canvas.height = ph;
  background = createBackground(pw, ph);
}

let appliedUiScale = 0;
let autoCollapsedAtFloor = false;

function trackUiScale(): void {
  const scale = uiScaleFor(window.innerWidth, window.innerHeight);
  if (scale !== appliedUiScale) {
    appliedUiScale = scale;
    applyUiScale(window.innerWidth, window.innerHeight);
    refitHandCards();
  }
  if (scale === UI_SCALE_MIN && !autoCollapsedAtFloor) {
    autoCollapsedAtFloor = true;
    setPanelsCollapsed(true);
  } else if (scale > UI_SCALE_MIN) {
    autoCollapsedAtFloor = false;
  }
}

function resize(): void {
  fitCamera();
  trackUiScale();
}

document.fonts.ready.then(() => refitHandCards());
installGlossaryHover();

let game: GameState;
let explore: CombatState;
const presenter = new Presenter();

let selectedSlot: number | null = null;
let pending: PendingAction | null = null;
let paths = new Map<string, GridPos[]>();
let explorePaths = new Map<string, GridPos[]>();
let threat = new Map<string, number>();
let showThreat: boolean | null = null;
let floorTints: TileTint[] = [];
let floorDecals: Map<string, DecalKind> = new Map();
let tileLayerVersion = 0;
function invalidateTileLayer(): void {
  tileLayerVersion++;
}
let stateVersion = 0;
let demoFight = false;
let doorGrates: { key: string; age: number }[] = [];
let rejectedClicks: RejectedTile[] = [];
let descending = false;
let pendingTransitionLine: string | null = null;
const messages = new MessageStack();
let lastMessage: string | null = null;
let reclaimCard: string | null = null;
let reclaimKind: UpgradeKind | null = null;
let reclaimFusing = false;
let reclaimFusionFirst: string | null = null;
let shrineKey: string | null = null;
let pendingPurgeCard: string | null = null;
let shrineOpenedAt = Number.NEGATIVE_INFINITY;
let crusadeOfferedAt = Number.NEGATIVE_INFINITY;
let menuGateArmedAt = Number.NEGATIVE_INFINITY;
let boardCloseGraceUntil = Number.NEGATIVE_INFINITY;
let options = loadOptions(localStorage);
const audio = new AudioEngine(
  { createContext: () => new AudioContext() },
  options.masterVolume / 100,
);
presenter.onCue = (cue) => audio.play(cue);

function tileStatusLine(x: number, y: number): string | null {
  const vs = viewState();
  const key = tileKey(x, y);
  const tile = vs.board[y]?.[x];
  if (tile === 'hazard') {
    return 'Hazard terrain: 2 damage, armor ignored - each machine takes it as its turn begins; the priest takes it when his turn ends here.';
  }
  if (vs.timedHazards.some((h) => h.tile === key)) {
    return 'Phosphor burn: 2 damage, armor ignored - each machine takes it as its turn begins; the priest takes it when his turn ends here. The tile reverts to floor after two enemy turns.';
  }
  if (vs.sanctified.includes(key)) {
    return `Sanctified ground: rites cast from here deal +${SANCTIFIED_BONUS} damage.`;
  }
  if (vs.gravWell && vs.gravWell.turnsLeft > 0 && gravWellTiles(vs.gravWell.center).has(key)) {
    return 'Grav-well: enemies inside the radius cannot end their move outside while it holds; enemies beyond it close the distance but may still end their move outside.';
  }
  if (tile === 'shrine') {
    return game.usedShrines.includes(key)
      ? 'The shrine sleeps: its one rite has been spent.'
      : 'Shrine: one rite - sanctify, tune, purge, or unify two card copies into one litany.';
  }
  if (tile === 'console') {
    return game.consoleIntel
      ? 'Console: one-shot intel - the next fight starts scanned.'
      : 'Console: its protocols are already reclaimed.';
  }
  if (tile === 'vent') {
    return ventArmed(vs.turnCount)
      ? 'Reactor vent ARMED: 2 damage to a machine activating here - armor ignored; the priest takes the burn when his turn ends here.'
      : 'Reactor vent vented: dormant until the next armed turn.';
  }
  if (tile === 'datastack') {
    return game.consoleIntel
      ? 'Archive stack: one-shot intel - the next fight starts scanned - and 2 parts. Step adjacent.'
      : 'Archive stack: its protocols are already reclaimed.';
  }
  if (enemyAt({ x, y })) return hoverIntentHint();
  const room = roomAt(game.floor, { x, y });
  if (room?.type === 'exit') {
    const standing = unclearedCombatChambers();
    if (standing === 0) return 'The descent is open: cross this vault to leave the floor.';
    if (standing === 1) {
      return `One chamber stands: the sanctum offers an early descent for ${EARLY_DESCENT_PARTS} parts.`;
    }
    return 'The exit vault: the descent opens when every combat chamber falls.';
  }
  return null;
}

let statusLineKey: string | null = null;
let arrivalHold: GridPos | null = null;
let bodyCombatClass = false;

function refreshBodyCombatClass(): void {
  const combat = game.mode !== 'explore' && game.mode !== 'sanctum';
  if (combat === bodyCombatClass) return;
  bodyCombatClass = combat;
  document.body.classList.toggle('combat', combat);
}

function repairPreviewLine(): string | null {
  if (game.mode !== 'combat' || hoverGrid === null) return null;
  const vs = viewState();
  if (vs.turn !== 'player') return null;
  const sentinel = enemyAt(hoverGrid);
  if (!sentinel || sentinel.typeId !== 'sentinel' || sentinel.reprise !== true) return null;
  if (!fightVisibility(vs).has(tileKey(sentinel.pos.x, sentinel.pos.y))) return null;
  const repair = sentinelRepair(vs, sentinel);
  if (repair <= 0) return null;
  return `Living metal: the Sentinel repairs ${repair} integrity as its next cycle begins.`;
}

function exploreMoveHint(): string {
  if (game.mode !== 'explore' || pending !== null || descending) return '';
  if (presenter.busy || blockingOverlayId() !== null) return '';
  return EXPLORE_MOVE_HINT;
}

function refreshTileStatusLine(grid: GridPos): void {
  if (messages.isFlashing()) return;
  if (shrineDeadEndShowing()) return;
  if (arrivalHold !== null && grid.x === arrivalHold.x && grid.y === arrivalHold.y) {
    messages.setIdleHint(exploreMoveHint());
    return;
  }
  arrivalHold = null;
  const status = tileStatusLine(grid.x, grid.y) ?? repairPreviewLine() ?? armedHintLine();
  const hint = status === null ? exploreMoveHint() : '';
  const key = `${grid.x},${grid.y}:${status ?? 'n'}:${hint}`;
  if (key === statusLineKey) return;
  statusLineKey = key;
  messages.setAmbient(status ?? '');
  messages.setIdleHint(hint);
}

function hideMenuOverlays(): void {
  startOverlay.classList.add('hidden');
  newGameOverlay.classList.add('hidden');
  charterOverlay.classList.add('hidden');
  crusadeReview = null;
  refreshCharterChrome();
}

function refreshCharterChrome(): void {
  const charterUp = !charterOverlay.classList.contains('hidden')
    || !startOverlay.classList.contains('hidden');
  railEast.classList.toggle('hidden', charterUp);
  topUnit.classList.toggle('hidden', charterUp);
  handBar.classList.toggle('hidden', charterUp);
  railLeft.inert = charterUp;
  railEast.inert = charterUp;
  newGameOverlay.inert = charterUp;
}

function armAudio(): void {
  if (!audio.arm()) return;
  if (messages.isFlashing()) return;
  messages.setBase('SOUND ARMED');
}

window.addEventListener('pointerdown', armAudio);
window.addEventListener('keydown', armAudio);
let codexData = loadCodex(localStorage);
let codexSelected: string | null = null;
let codexMode: 'bestiary' | 'glossary' | 'terrain' = 'bestiary';
let glossarySelected: string | null = null;
let terrainSelected: string | null = null;
let pendingResume: SaveData | null = null;
let abandonArmed = false;
let runAdopted = false;
let runRecorded = false;
let charterAcknowledged = false;
let consoleHintGiven = false;
let crusadeOfferPending = false;
let crusadeOffer: CrusadeId | null = null;
let crusadeReview: CrusadeId | null = null;

function applyOptions(): void {
  setForcedReducedMotion(options.reducedMotion);
  document.body.classList.toggle('no-motion', options.reducedMotion);
}

function refreshOptionsControl(): void {
  volumeSlider.value = String(options.masterVolume);
  volumeValue.textContent = String(options.masterVolume);
  reducedMotionBox.checked = options.reducedMotion;
  colorblindBox.checked = options.colorblindThreat;
}

function setOptions(next: Options): void {
  options = next;
  saveOptions(localStorage, options);
  applyOptions();
  audio.setMasterVolume(options.masterVolume / 100);
  audio.play('uiTick');
  refreshOptionsControl();
}

function snapshotSave(): SaveData {
  return {
    version: SAVE_VERSION,
    consoleIntel: game.consoleIntel,
    scanArmed: game.scanArmed,
    tauIncursionSeen: game.tauIncursionSeen,
    shrinePrimerSeen: game.shrinePrimerSeen,
    hazardPrimerSeen: game.hazardPrimerSeen,
    statusPrimerSeen: game.statusPrimerSeen,
    stancePrimerSeen: game.stancePrimerSeen,
    sanctumPrimerSeen: game.sanctumPrimerSeen,
    tauPrimerSeen: game.tauPrimerSeen,
    crusadeDeclined: game.crusadeDeclined,
    rngState: game.rngState,
    run: game.run,
    floorNumber: game.floorNumber,
    floor: game.floor,
    playerGrid: { ...game.playerGrid },
    playerHp: game.playerHp,
    explored: [...game.explored],
    sanctumHealed: game.sanctumHealed,
    sanctumClaimed: game.sanctumClaimed,
    usedShrines: [...game.usedShrines],
    usedConclaves: [...game.usedConclaves],
    ...(game.pendingReward ? { pendingReward: game.pendingReward } : {}),
    mode: (game.mode === 'reward' ? 'explore' : game.mode) as SavableMode,
  };
}

function persistSnapshot(data: SaveData = snapshotSave()): void {
  if (!writeSave(localStorage, data)) flashError('THE ARCHIVE REJECTS THE RECORD');
}

function persistSave(): void {
  if (consumeImportSuppression()) return;
  if (tutorialController !== null) return;
  if (game === undefined) return;
  if (!runAdopted && !charterAcknowledged) return;
  if (game.mode !== 'explore' && game.mode !== 'sanctum' && game.mode !== 'reward') return;
  persistSnapshot();
}

window.addEventListener('beforeunload', () => persistSave());

function renderMessage(): void {
  const text = rewardPanel.classList.contains('hidden') ? messages.current() : '';
  if (text !== lastMessage) {
    lastMessage = text;
    setMessage(text);
  }
}

function say(text: string): void {
  messages.setBase(sentenceCase(text));
}

function flashError(text: string): void {
  audio.play('rejectBuzz');
  messages.flashError(text);
}

function viewState(): CombatState {
  return game.activeFight ?? explore;
}

function replaceState(next: CombatState): void {
  if (game.activeFight) game.activeFight = next;
  else explore = next;
  syncKillTally();
  invalidateTileLayer();
  stateVersion++;
  refreshCombatChrome();
}

function threatShown(): boolean {
  if (viewState().scannedTurns > 0) return true;
  return (showThreat ?? false) || (tutorialController?.wantsThreatOverlay() ?? false);
}

function refreshThreatButton(): void {
  threatButton.textContent = threatShown() ? 'THREAT: ON' : 'THREAT: OFF';
}

let enemyPhasePlaying = false;
let playerActionPlaying = false;
const turnStartDraws = new TurnStartDraws();
const queuedEndTurn = new QueuedEndTurn();

function bossActive(): boolean {
  return game.floor.rooms.some((r) => r.boss === true);
}

function commanderArena(): boolean {
  return game.floor.rooms.some((r) => r.commander === true && r.cleared !== true);
}

function congregationArena(): boolean {
  return game.floor.rooms.some((r) => r.congregation === true && r.cleared !== true);
}

function setTauTurnBanner(label: CombatBannerLabel | null): void {
  if (label !=="T'AU CYCLE") {
    setTurnBanner(label);
    return;
  }
  setTurnBanner('ENEMY TURN');
  requireElement('turn-banner').textContent = "T'AU CYCLE";
}

function bossPlateView(): BossPlateView | null {
  if (game.mode !== 'combat') return null;
  const vs = viewState();
  const boss = vs.enemies.find((e) => e.hp > 0
    && (e.typeId === 'sentinel' || e.commander === true || e.typeId === 'congregation-core'));
  if (!boss) return null;
  const maxHp = bossPlateMaxHp(boss);
  const phase = boss.typeId === 'sentinel'
    ? (boss.hp <= SENTINEL_PHASE2_HP ? 'PHASE II' : 'PHASE I')
    : null;
  const repair = boss.typeId === 'sentinel' ? sentinelRepair(vs, boss) : 0;
  return {
    name: bossPlateName(boss.variant, fighterName(boss).toUpperCase()),
    hp: boss.hp,
    maxHp,
    phase,
    repair: repair > 0 ? repair : null,
  };
}

function refreshCombatChrome(): void {
  const vs = viewState();
  const boss = vs.enemies.some((e) => e.typeId === 'sentinel' && e.hp > 0);
  const commander = vs.enemies.some((e) => e.commander === true && e.hp > 0);
  setTauTurnBanner(combatBannerLabel(game.mode === 'combat', vs.turn, boss, commander, enemyPhasePlaying));
  setObjective(
    tutorialController !== null
      ? TUTORIAL_OBJECTIVE
      : congregationArena()
        ? CONGREGATION_OBJECTIVE
        : commanderArena()
          ? COMMANDER_OBJECTIVE
          : objectiveText(unclearedCombatChambers(), bossActive()),
  );
  setStanceChip(vs.stance);
  setOverwatchChip(vs.overwatchArmed);
  setChargeReadout(vs.pendingCharges.length);
  setPileReadout(game.mode === 'combat'
    ? { draw: vs.deck.length, discard: vs.discard.length }
    : null);
  setBossPlate(bossPlateView());
}

function makeExploreState(): CombatState {
  return createCombat(
    game.floor.board,
    game.playerGrid,
    [],
    game.run.deck,
    game.run.relics,
    game.playerHp,
    game.run.upgrades,
    game.run.fusedCards,
    game.run.crusade,
  );
}

function startRoom(floor: DungeonFloor): Room {
  const room = floor.rooms.find((r) => r.id === floor.startRoomId);
  if (!room) throw new Error('floor without a start room');
  return room;
}

function floorEntry(floor: DungeonFloor): GridPos {
  return floor.entry ?? startRoom(floor).center;
}

function revealRingDelay(origin: GridPos, key: string): number {
  const [x, y] = key.split(',').map(Number) as [number, number];
  const ring = Math.min(MAX_REVEAL_RINGS, Math.max(Math.abs(x - origin.x), Math.abs(y - origin.y)));
  return ring * REVEAL_RING_MS;
}

function stampExplored(key: string, delayMs: number, now: number): void {
  if (game.explored.includes(key)) return;
  game.explored.push(key);
  if (!options.reducedMotion && delayMs > 0) game.revealed.set(key, now + delayMs);
  invalidateTileLayer();
}

function reveal(pos: GridPos): void {
  const now = performance.now();
  for (const key of computeVisibility(game.floor, pos)) {
    stampExplored(key, revealRingDelay(pos, key), now);
  }
}

function roomTintKind(room: Room): TileTint['kind'] {
  if (room.type === 'exit') return 'exit';
  return game.usedShrines.includes(tileKey(room.center.x, room.center.y)) ? 'shrine-spent' : 'shrine';
}

function computeRoomTints(floor: DungeonFloor): TileTint[] {
  const tints: TileTint[] = [];
  for (const room of floor.rooms) {
    if (room.type !== 'shrine' && room.type !== 'exit') continue;
    const kind = roomTintKind(room);
    for (let y = room.y; y < room.y + room.h; y++) {
      for (let x = room.x; x < room.x + room.w; x++) {
        tints.push({ key: tileKey(x, y), kind });
      }
    }
  }
  return tints;
}

function consoleInteractionTints(): TileTint[] {
  if (game.mode !== 'explore' || !game.consoleIntel) return [];
  const tints: TileTint[] = [];
  for (let y = game.playerGrid.y - 1; y <= game.playerGrid.y + 1; y++) {
    for (let x = game.playerGrid.x - 1; x <= game.playerGrid.x + 1; x++) {
      if (game.floor.board[y]?.[x] === 'console') {
        tints.push({ key: tileKey(x, y), kind: 'console' });
      }
    }
  }
  return tints;
}

function newRun(): void {
  runRecorded = false;
  pendingResume = null;
  closeCrusadeOffer();
  document.getElementById('log-entries')?.replaceChildren();
  const run = createRun();
  const floor = generateFloor(1, Math.random, biomeFor(1));
  const first = createCombat(floor.board, floorEntry(floor), [], run.deck, run.relics, undefined, run.upgrades, run.fusedCards, run.crusade);
  game = {
    run,
    floor,
    floorNumber: 1,
    playerGrid: { ...floorEntry(floor) },
    playerHp: first.player.hp,
    explored: [],
    revealed: new Map(),
    doorsOpen: true,
    activeFight: null,
    mode: 'explore',
    sanctumHealed: false,
    consoleIntel: true,
    scanArmed: false,
    tauIncursionSeen: false,
    shrinePrimerSeen: false,
    hazardPrimerSeen: false,
    statusPrimerSeen: false,
    stancePrimerSeen: false,
    sanctumPrimerSeen: false,
    tauPrimerSeen: false,
    sanctumClaimed: false,
    usedShrines: [],
    usedConclaves: [],
    crusadeDeclined: false,
    rngState: (Math.random() * 0x100000000) >>> 0,
    pendingReward: null,
  };
  demoFight = false;
  doorGrates = [];
  rejectedClicks = [];
  descending = false;
  explore = first;
  floorTints = computeRoomTints(floor);
  floorDecals = decalAt(floor);
  invalidateTileLayer();
  reveal(game.playerGrid);
  selectedSlot = null;
  clearPending();
  presenter.reset(explore);
  overlay.classList.add('hidden');
  overlay.classList.remove('fading');
  rewardPanel.classList.add('hidden');
  sanctumPanel.classList.add('hidden');
  shrinePanel.classList.add('hidden');
  hideMenuOverlays();
  restartButton.textContent = 'BEGIN AGAIN';
  overlaySummary.innerHTML = '';
  clearOverlayScore();
  refreshCombatChrome();
  refreshHud();
  logFloorEntry();
  const deployment = deploymentNarrative(false);
  if (deployment.charter) showCharter(CHARTER_TITLE, CHARTER_BODY);
  arrivalHold = { ...game.playerGrid };
  if (deployment.greeting) say(deployment.greeting);
}

function showCharter(title: string, body: string): void {
  if (charterAcknowledged) return;
  if (pendingRresume !== null) return;
  if (!startOverlay.classList.contains('hidden))')) return;
  if (game.mode === 'combat' || game.activeFight !== null) return;
  charterTitle.textContent = title;
  charterBody.textContent = body;
  charterOverlay.classList.remove('hidden');
  refreshCharterChrome();
}

function showCrusadeOffer(): void {
  if (crusadeOffer === null) return;
  if (game.mode === 'combat' || game.activeFight !== null) return;
  const crusade = CRUSADES[crusadeOffer];
  charterTitle.textContent = `CRUSADE OFFER - ${crusade.name}`;
  charterBody.style.whiteSpace = 'pre-line';
  const disclosure = crusade.id === 'bare-augmetics' ? [BARE_AUGMETICS_SANCTUM_DISCLOSURE] : [];
  charterBody.textContent = [...crusade.drawback, ...disclosure, ...crusade.payoff].join('\n');
  charterAccept.textContent = 'ACCEPT THE CRUSADE';
  charterAccept.after(crusadeDecline);
  crusadeOfferPending = false;
  charterOverlay.classList.remove('hidden');
  crusadeOfferedAt = performance.now();
  refreshCharterChrome();
}

function closeCrusadeOffer(): void {
  crusadeOffer = null;
  crusadeOfferPending = false;
  charterAccept.textContent = CHARTER_ACCEPT_LABEL;
  charterBody.style.whiteSpace = '';
  charterBody.textContent = '';
  crusadeDecline.remove();
  charterOverlay.classList.add('hidden');
  refreshCharterChrome();
}

function offerFirstCrusade(): void {
  if (game.run.crusade !== null || game.run.fightsWon !== 1 || game.crusadeDeclined) return;
  if (crusadeOffer !== null || crusadeOfferPending) return;
  crusadeOffer = drawCrusade(Math.random);
  crusadeOfferPending = false;
  showCrusadeOffer();
}

function openCrusadeReview(): void {
  if (crusadeReview !== null) return;
  if (game.run.crusade === null) return;
  if (crusadeOffer !== null || crusadeOfferPending) return;
  if (!charterOverlay.classList.contains('hidden')) return;
  if (!startOverlay.classList.contains('hidden')) return;
  crusadeReview = game.run.crusade;
  const crusade = CRUSADES[crusadeReview];
  charterTitle.textContent = `SWORN CRUSADE - ${crusade.name}`;
  charterBody.style.whiteSpace = 'pre-line';
  charterBody.textContent = [...crusade.drawback, ...crusade.payoff].join('\n');
  charterAccept.textContent = 'CLOSE';
  charterOverlay.classList.remove('hidden');
  refreshCharterChrome();
}

function closeCrusadeReview(): void {
  if (crusadeReview === null) return;
  crusadeReview = null;
  charterAccept.textContent = CHARTER_ACCEPT_LABEL;
  charterBody.style.whiteSpace = '';
  charterBody.textContent = '';
  charterOverlay.classList.add('hidden');
  refreshCharterChrome();
}

function acceptCrusadeOffer(): void {
  if (performance.now() - crusadeOfferedAt < PANEL_INPUT_GRACE_MS) return;
  const id = crusadeOffer;
  if (id === null) return;
  closeCrusadeOffer();
  game.run = acceptCrusade(game.run, id);
  game.playerHp = Math.min(game.playerHp, startingIntegrity(id, PLAYER_MAX_HP));
  explore = makeExploreState();
  appendRunLog(`CRUSADE - ${CRUSADES[id].name}`);
  refreshHud();
  persistSnapshot();
  say('The crusade is sworn. The Omnissiah counts the cost.');
}

function declineCrusadeOffer(): void {
  game.crusadeDeclined = true;
  closeCrusadeOffer();
  persistSnapshot();
}

function reclaimClearedArena(): boolean {
  if (game.floor.rooms.length !== 1) return false;
  const room = game.floor.rooms[0]!;
  if (room.cleared !== true) return false;
  if (room.congregation === true) {
    victory();
    return true;
  }
  if (room.boss !== true && room.commander !== true) return false;
  game.mode = 'reward';
  refreshHud();
  openCommanderRewards(room.commander === true ? 'commander' : 'sentinel');
  return true;
}

function remountPendingReward(): boolean {
  const pending = game.pendingReward;
  if (pending === null) return false;
  game.mode = 'reward';
  refreshHud();
  if (pending.context === 'commander' || pending.context === 'sentinel') {
    openCommanderRewards(pending.context, pending);
  } else {
    openRewards(pending.context, pending);
  }
  return true;
}

function resumeIdentityLine(save: SaveData): string {
  return `FLOOR ${save.floorNumber} - INTEGRITY ${save.playerHp}/${maxHpForRelics(save.run.relics)}`
    + ` - DECK ${save.run.deck.length} - PARTS ${save.run.parts ?? 0} - FIGHTS WON ${save.run.fightsWon}`;
}

function resumeRun(saved: SaveData): void {
  if (fightLive()) return;
  restoreSavedRun(saved);
  runAdopted = true;
  appendRunLog(`THE MACHINE-SPIRIT REMEMBERS - ${resumeIdentityLine(saved)}`);
  if (remountPendingReward()) return;
  if (reclaimClearedArena()) return;
  if (game.mode === 'sanctum') enterSanctum();
  else say(`THE MACHINE-SPIRIT REMEMBERS - ${resumeIdentityLine(saved)}`);
  offerFirstCrusade();
}

function restoreSavedRun(saved: SaveData): void {
  runRecorded = false;
  resetKillTally();
  stateVersion++;
  game = {
    run: {
      ...saved.run,
      deck: [...saved.run.deck],
      relics: [...saved.run.relics],
      upgrades: { ...saved.run.upgrades },
      killsByType: { ...saved.run.killsByType },
      encounteredByType: { ...saved.run.encounteredByType },
      sentinelPhase2Survived: saved.run.sentinelPhase2Survived === true,
      parts: saved.run.parts ?? 0,
      tuneSlotsBonus: saved.run.tuneSlotsBonus ?? 0,
    },
    floor: saved.floor,
    floorNumber: saved.floorNumber,
    playerGrid: { ...saved.playerGrid },
    playerHp: saved.playerHp,
    explored: [...saved.explored],
    revealed: new Map(),
    doorsOpen: true,
    activeFight: null,
    mode: saved.mode,
    sanctumHealed: saved.sanctumHealed,
    consoleIntel: saved.consoleIntel ?? true,
    scanArmed: saved.scanArmed === true,
    tauIncursionSeen: saved.tauIncursionSeen === true,
    shrinePrimerSeen: saved.shrinePrimerSeen === true,
    hazardPrimerSeen: saved.hazardPrimerSeen === true,
    statusPrimerSeen: saved.statusPrimerSeen === true,
    stancePrimerSeen: saved.stancePrimerSeen === true,
    sanctumPrimerSeen: saved.sanctumPrimerSeen === true,
    tauPrimerSeen: saved.tauPrimerSeen === true,
    sanctumClaimed: saved.sanctumClaimed,
    usedShrines: [...saved.usedShrines],
    usedConclaves: [...saved.usedConclaves],
    crusadeDeclined: saved.crusadeDeclined === true,
    rngState: saved.rngState ?? 0,
    pendingReward: saved.pendingReward ?? null,
  };
  demoFight = false;
  doorGrates = [];
  rejectedClicks = [];
  descending = false;
  floorTints = computeRoomTints(game.floor);
  floorDecals = decalAt(game.floor);
  invalidateTileLayer();
  reveal(game.playerGrid);
  explore = makeExploreState();
  selectedSlot = null;
  clearPending();
  charterAcknowledged = true;
  closeCrusadeOffer();
  hideMenuOverlays();
  presenter.reset(explore);
  overlay.classList.add('hidden');
  overlay.classList.remove('fading');
  rewardPanel.classList.add('hidden');
  sanctumPanel.classList.add('hidden');
  shrinePanel.classList.add('hidden');
  restartButton.textContent = 'BEGIN AGAIN';
  overlaySummary.innerHTML = '';
  clearOverlayScore();
  refreshCombatChrome();
  refreshHud();
}

let tutorialController: ReturnType<typeof createTutorialController> | null = null;
let tutorialEventHandler: ((name: TutorialEventName) => void) | null = null;

function emitTutorial(name: TutorialEventName): void {
  tutorialEventHandler?.(name);
}

function tutorialTile(tile: string): TileKind {
  switch (tile) {
    case '#':
    case 'm':
      return 'wall';
    case 'h': return 'hazard';
    case 'c': return 'console';
    case 's': return 'shrine';
    default: return 'floor';
  }
}

function tutorialFloor(): DungeonFloor {
  const parsed = parseTutorialFloor();
  const room: Room = {
    id: 'tutorial-floor',
    x: 1,
    y: 1,
    w: parsed.width - 2,
    h: parsed.height - 2,
    center: { x: Math.floor(parsed.width / 2), y: Math.floor(parsed.height / 2) },
    type: 'start',
  };
  const board = parsed.tiles.map((row) => row.map(tutorialTile));
  return {
    board,
    rooms: [room],
    startRoomId: room.id,
    gridW: parsed.width,
    gridH: parsed.height,
    entry: { ...parsed.priestStart },
    terrain: deriveFloorTerrain(board),
  };
}

function startTutorialRun(): void {
  runRecorded = true;
  hideMenuOverlays();
  closeCrusadeOffer();
  const parsed = parseTutorialFloor();
  const floor = tutorialFloor();
  const run: RunState = { ...createRun(), deck: [...TUTORIAL_DECK] };
  game = {
    run,
    floor,
    floorNumber: 1,
    playerGrid: { ...parsed.priestStart },
    playerHp: PLAYER_MAX_HP,
    explored: [],
    revealed: new Map(),
    doorsOpen: false,
    activeFight: null,
    mode: 'explore',
    sanctumHealed: false,
    sanctumClaimed: false,
    consoleIntel: true,
    scanArmed: false,
    tauIncursionSeen: false,
    shrinePrimerSeen: false,
    hazardPrimerSeen: false,
    statusPrimerSeen: false,
    stancePrimerSeen: false,
    sanctumPrimerSeen: false,
    tauPrimerSeen: false,
    usedShrines: [],
    usedConclaves: [],
    crusadeDeclined: false,
    rngState: (Math.random() * 0x100000000) >>> 0,
    pendingReward: null,
  };
  demoFight = false;
  doorGrates = [];
  rejectedClicks = [];
  descending = false;
  explore = makeExploreState();
  floorTints = computeRoomTints(floor);
  floorDecals = decalAt(floor);
  const deckOrderDraw = (): number => 0;
  const fight = drawCards(
    createCombat(
      floor.board,
      parsed.priestStart,
      [{ typeId: 'warrior', pos: { x: parsed.warrior.x, y: parsed.warrior.y }, facing: 0 }],
      run.deck,
      run.relics,
      game.playerHp,
      run.upgrades,
      run.fusedCards,
      run.crusade,
    ),
    deckOrderDraw,
  );
  game.activeFight = fight;
  aimAtNearestVisibleFoe(fight, fightVisibility(fight));
  resetKillTally();
  game.mode = 'combat';
  selectedSlot = null;
  clearPending();
  revealFightRoom(floor.rooms[0]!);
  invalidateTileLayer();
  presenter.reset(fight);
  overlay.classList.add('hidden');
  overlay.classList.remove('fading');
  rewardPanel.classList.add('hidden');
  sanctumPanel.classList.add('hidden');
  shrinePanel.classList.add('hidden');
  restartButton.textContent = 'BEGIN AGAIN';
  overlaySummary.innerHTML = '';
  clearOverlayScore();
  refreshCombatChrome();
  refreshHud();
  say('TRAINING FLOOR - THE OMNISSIAH OBSERVES');
}

const tutorialHost: TutorialHost = {
  root: document.body,
  beginTutorialRun: startTutorialRun,
  hideParkedTip: hideTip,
  finishTutorial: () => {
    tutorialController = null;
    clearTutorialPending(localStorage);
    newRun();
    persistSave();
  },
  onEvent: (handler) => {
    tutorialEventHandler = handler;
    return () => {
      if (tutorialEventHandler === handler) tutorialEventHandler = null;
    };
  },
  onLessonChanged: refreshThreatButton,
};

function startTutorial(): void {
  if (tutorialController === null) tutorialController = createTutorialController(tutorialHost);
  markTutorialPending(localStorage);
  tutorialController.start();
}

function cardDef(id: string): CardDef {
  const def = resolveCard(id, game.run.fusedCards);
  if (!def) throw new Error(`unknown card ${id}`);
  return def;
}

function handCards(): CardDef[] {
  return viewState().hand.map(cardDef);
}

function handPrices(vs: CombatState): number[] {
  return handCards().map((card) => riteCost(vs, card));
}

function comboKinds(vs: CombatState): readonly string[] {
  if (comboPricingBlocked(game.run.crusade)) return [];
  return game.mode === 'combat' ? vs.kindsCastThisTurn : [];
}

function canAct(): boolean {
  return game.mode === 'combat'
    && viewState().turn === 'player'
    && !presenter.busy
    && overlay.classList.contains('hidden')
    && rewardPanel.classList.contains('hidden')
    && sanctumPanel.classList.contains('hidden')
    && shrinePanel.classList.contains('hidden')
    && startOverlay.classList.contains('hidden')
    && optionsPanel.classList.contains('hidden')
    && codexPanel.classList.contains('hidden');
}

function fightLive(): boolean {
  return game.mode === 'combat' || game.activeFight !== null;
}

function visibleEnemies(vs: CombatState): typeof vs.enemies {
  const visible = fightVisibility(vs);
  return vs.enemies.filter((e) => e.hp > 0 && visible.has(tileKey(e.pos.x, e.pos.y)));
}

function refreshHud(): void {
  audio.setAmbienceIntensity(game.mode === 'combat' ? 'combat' : 'explore');
  presenter.setRestFacing(game.mode === 'combat' ? null : 1);
  const vs = viewState();
  setEnergy(vs.energy, energyPerTurn(vs));
  setIntegrity(vs.player.hp, playerMaxHp(vs), vs.player.armor);
  audio.cueLowIntegrity(vs.player.hp / playerMaxHp(vs));
  setPriestStatus(statusPipViews(vs.player.statuses));
  setRelics(game.run.relics);
  setFloorChip(game.floorNumber, game.run.floorModifier);
  setTerrainChip(game.floor.terrain);
  setCrusadePlate(game.run.crusade);
  refreshPartsHud();
  setHandDeckLabel(game.run.deck.length, DECK_CAP);
  const combat = game.mode === 'combat';
    if (combat) {
      paths = computePaths(vs);
      threat = computeThreatCounts(vs, demoFight ? undefined : visibleEnemies(vs));
      if (vs.pendingTelegraph) {
        for (const key of vs.pendingTelegraph.tiles) {
          threat.set(key, Math.max(2, (threat.get(key) ?? 0) + 2));
        }
      }
      setHand(handCards(), vs.energy, selectedSlot, canvas, handHandlers, game.run.upgrades, comboKinds(vs), vs.scrambledLocks, pending?.kind === 'cast' ? selectedSlot : null, handPrices(vs));
      setHandNote(vs.hand.length === 0 && vs.deck.length === 0 && vs.discard.length === 0
        ? EMPTY_DECK_MESSAGE
        : null);
    } else {
      if (game.mode === 'explore' || game.mode === 'sanctum') explorePaths = computeExplorePaths();
      threat = new Map();
      setHand([], vs.energy, null, canvas, handHandlers, game.run.upgrades);
      setHandNote(null);
    }
  applyPendingGate();
  refreshThreatButton();
  refreshCombatChrome();
}

function armedSelfCastReady(): boolean {
  if (game.mode !== 'combat' || pending !== null || selectedSlot === null) return false;
  const cardId = viewState().hand[selectedSlot];
  return cardId !== undefined && isSelfCast(cardDef(cardId));
}

function currentGate(): PendingGate{
  const gate = pendingGate(game.mode, pending);
  if (gate.confirmDisabled && armedSelfCastReady()) return { ...gate, confirmDisabled: false };
  return gate;
}

function applyPendingGate(): void {
  applyGate(currentGate());
}

function applyGate(gate: PendingGate): void {
  confirmButton.disabled = gate.confirmDisabled;
  cancelButton.disabled = gate.cancelDisabled;
  endTurnButton.disabled = gate.endTurnDisabled;
  endTurnButton.classList.toggle('hidden', gate.endTurnHidden);
  threatButton.disabled = gate.threatDisabled;
}

function armedCastLine(cardId: string): string {
  const card = cardDef(cardId);
  const vs = viewState();
  const combo = comboKinds(vs).includes(card.kind);
  const price = riteCost(vs, card);
  const undiscounted = comboCost(effectiveCost(card, game.run), combo);
  const discounted = !combo && price < undiscounted;
  return armedCastStatus(card, combo || discounted ? price : null, discounted);
}

function pendingBaseMessage(): string {
  if (!pending) return armedHintLine() ?? '';
  if (pending.kind === 'cast' && awaitingSecondPlacement()) {
    const card = cardDef(pending.cardId);
    const label = needsSecondTurretTile(card) ? 'CHOOSE SECOND PLACEMENT' : 'CHOOSE SECOND TARGET';
    return `${label} FOR ${card.name.toUpperCase()} - ${CONFIRM_HINT}`;
  }
  if (pending.kind === 'cast') return armedCastLine(pending.cardId);
  return pendingStatus(pending);
}

function armedHintLine(): string | null {
  if (game.mode !== 'combat' || selectedSlot === null) return null;
  const cardId = viewState().hand[selectedSlot];
  if (cardId === undefined) return null;
  return armedCastLine(cardId);
}

function refreshPendingUi(): void {
  applyPendingGate();
  messages.setBase(pendingBaseMessage());
}

function clearPending(): void {
  pending = null;
  refreshPendingUi();
}

function stageMove(path: GridPos[]): void {
  fightFrameMinFootY = null;
  pending = { kind: 'move', path };
  refreshPendingUi();
}

function stageCast(
  slot: number,
  cardId: string,
  targetUnitId: string | null,
  targetTile: GridPos | null,
): void {
  pending = { kind: 'cast', cardId, targetUnitId, targetTile, extraTile: null };
  selectedSlot = slot;
  refreshHud();
  refreshPendingUi();
  emitTutorial('card-staged');
}

function awaitingSecondPlacement(): boolean {
  const action = pending;
  if (action?.kind !== 'cast') return false;
  const stage = nextCastStage(action, cardDef(action.cardId));
  return stage !== null && stageClickable(viewState(), action, stage);
}

function nextCastStage(
  action: Extract<PendingAction, { kind: 'cast' }>,
  card: CardDef,
): number | null {
  const stages = cardTargetStages(card);
  for (let i = 0; i < stages.length; i++) {
    const need = stages[i]!;
    const staged = i === 0
      ? (need === 'unit' ? action.targetUnitId !== null : action.targetTile !== null)
      : (need === 'unit' ? action.extraUnitId != null : action.extraTile != null);
    if (!staged) return i;
  }
  return null;
}

function stageClickable(
  vs: CombatState,
  action: Extract<PendingAction, { kind: 'cast' }>,
  stage: number,
): boolean {
  const targets = castStageTargeting(vs, action.cardId, stage);
  return targets.tiles.size > 0 || targets.enemies.size > 0;
}

function cancelPending(): void {
  if (game.mode !== 'combat') return;
  if (pending) {
    selectedSlot = null;
    clearPending();
    refreshHud();
    return;
  }
  if (selectedSlot !== null) {
    selectedSlot = null;
    refreshHud();
  }
}

function armSelfCast(): boolean {
  const slot = selectedSlot;
  if (slot === null) return false;
  const cardId = viewState().hand[slot];
  if (cardId === undefined || !isSelfCast(cardDef(cardId))) return false;
  attemptCast(slot, cardId, viewState().player.pos);
  return pending?.kind === 'cast'
    && pending.cardId === cardId
    && !awaitingSecondPlacement();
}

function confirmPending(): void {
  if (!canAct()) {
    if (presenter.busy) flashError(WAIT_BUSY_MESSAGE);
    return;
  }
  if (pending === null && !armSelfCast()) return;
  const action = pending;
  if (action === null) return;
  const vs = viewState();
  const card = action.kind === 'cast' ? cardDef(action.cardId) : undefined;
  if (action.kind === 'cast' && card) {
    const stage = nextCastStage(action, card);
    if (stage !== null && stageClickable(vs, action, stage)) {
      flashError(needsSecondTurretTile(card) ? 'CHOOSE THE SECOND PLACEMENT' : 'CHOOSE THE SECOND TARGET');
      return;
    }
  }
  const priced = card ? { ...card, cost: riteCost(vs, card) } : undefined;
  if (!canConfirm(action, vs.energy, priced)) {
    cancelPending();
    refuseConsumedAction('NOT ENOUGH ENERGY');
    return;
  }
  audio.play('uiTick');
  messages.clearOverride();
  selectedSlot = null;
  clearPending();
  if (action.kind === 'move') {
    const next = movePlayer(vs, action.path);
    if (next === vs) {
      refuseConsumedAction(stagedMoveRefusal(vs, action.path));
      refreshHud();
      return;
    }
    replaceState(next);
    setEnergy(next.energy, energyPerTurn(next));
    paths = new Map();
    playerActionPlaying = true;
    presenter.play([{ type: 'move', unitId: 'player', path: action.path }], next, {}, () => {
      playerActionPlaying = false;
      afterMove();
    });
    return;
  }
  cast(action.cardId, action.targetUnitId, action.targetTile, action.extraTile ?? null, action.extraUnitId ?? null);
}