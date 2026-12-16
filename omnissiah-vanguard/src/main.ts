import { isBlocked, makeDemoBoard, type TileKind } from './board';
import { AudioEngine, CUE_IDS, castCueForCard, type CueId } from './audio';
import { loadArtImage, type ArtImage } from './assets';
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
  isRear,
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
  type Fighter,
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
import { drawFloorModifier, modifierById, stormRearms, FLOOR_MODIFIERS } from './modifiers';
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
  renderCodexIndex,
  renderGlossaryIndex,
  renderPurgeList,
  renderPreviewMarkup,
  purgePreviewMarkup,
  renderTerrainIndex,
  renderUpgradePicker,
  renderUpgradeRows,
  setBossPlate,
  setCodexDetail,
  setGlossaryDetail,
  setTerrainDetail,
  setDeckLabel,
  setEnergy,
  setFloorChip,
  setHand,
  setHandDeckLabel,
  setHandNote,
  setIntegrity,
  setOverlaySummary,
  setOverlayCoda,
  clearOverlayScore,
  setOverlayScore,
  setOverwatchChip,
  setPriestStatus,
  setRelics,
  setRewardCards,
  setMessage,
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
  TUTORIAL_REWARD,
  tutorialRooms,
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
  CRANZ_LOG_LINE,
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
const MENU_CLOSE_LEAK_MS = 600;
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
const COMMANDER_REWARD_TITLE = `SPOILS OF THE ${COMMANDER_NAME}`;
const SENTINEL_REWARD_TITLE = 'SPOILS OF THE TOMB SENTINEL';
const SPAWN = { x: 6, y: 4 };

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
const optionsArchiveButton = requireElement<HTMLButtonElement>('options-archive');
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
const codexBox = requireElement<HTMLElement>('codex-box');
const codexClose = requireElement<HTMLButtonElement>('codex-close');
const modifierPanel = requireElement<HTMLElement>('modifier-panel');
const modifierBox = requireElement<HTMLElement>('modifier-box');
const modifierBody = requireElement<HTMLElement>('modifier-body');
const modifierInfo = requireElement<HTMLButtonElement>('modifier-info');
const modifierClose = requireElement<HTMLButtonElement>('modifier-close');
const codexIndex = requireElement<HTMLElement>('codex-index');
const codexDetail = requireElement<HTMLElement>('codex-detail');
const newGameOverlay = requireElement<HTMLElement>('new-game');
const newGameTrainingNote = requireElement<HTMLElement>('new-game-training-note');
const newGameNotice = requireElement<HTMLElement>('new-game-notice');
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
let telegraphIcon: ArtImage | null = null;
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

function refreshEndChrome(): void {
  const ended = !overlay.classList.contains('hidden');
  document.body.classList.toggle('ended', ended);
  if (ended) {
    railLeft.inert = true;
    railEast.inert = true;
    handBar.inert = true;
    return;
  }
  handBar.inert = false;
  refreshCharterChrome();
}

function hideMenuOverlays(): void {
  startOverlay.classList.add('hidden');
  newGameOverlay.classList.add('hidden');
  charterOverlay.classList.add('hidden');
  modifierPanel.classList.add('hidden');
  refreshCharterChrome();
}

function refreshCharterChrome(): void {
  const charterUp = !charterOverlay.classList.contains('hidden');
  const gateUp = charterUp || !startOverlay.classList.contains('hidden');
  const menuUp = gateUp || !newGameOverlay.classList.contains('hidden');
  railEast.classList.toggle('hidden', menuUp);
  topUnit.classList.toggle('hidden', menuUp);
  handBar.classList.toggle('hidden', menuUp);
  railLeft.inert = menuUp;
  railEast.inert = menuUp;
  newGameOverlay.inert = gateUp;
}

function armAudio(): void {
  if (!audio.arm()) return;
  if (messages.isFlashing() || messages.current() !== '') return;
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

function applyOptions(): void {
  setForcedReducedMotion(options.reducedMotion);
  document.body.classList.toggle('no-motion', options.reducedMotion);
}

function refreshOptionsControls(): void {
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
  refreshOptionsControls();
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
  const text = rewardPanel.classList.contains('hidden')
    ? messages.current()
    : messages.currentTask();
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
  if (showThreat !== null) return showThreat;
  return tutorialController?.wantsThreatOverlay() ?? false;
}

function refreshThreatButton(): void {
  threatButton.textContent = threatShown() ? 'THREAT: ON' : 'THREAT: OFF';
}

let enemyPhasePlaying = false;
let playerActionPlaying = false;
const turnStartDraws = new TurnStartDraws();
const queuedEndTurn = new QueuedEndTurn();

function setTauTurnBanner(label: CombatBannerLabel | null): void {
  if (label !== "T'AU CYCLE") {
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
  setStanceChip(vs.stance);
  setOverwatchChip(vs.overwatchArmed);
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
  if (pendingResume !== null) return;
  if (!startOverlay.classList.contains('hidden')) return;
  if (!newGameOverlay.classList.contains('hidden')) return;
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

function openCrusadeOffer(): void {
  crusadeOffer = drawCrusade(Math.random);
  crusadeOfferPending = false;
  showCrusadeOffer();
}

function offerFirstCrusade(): void {
  if (game.run.crusade !== null || game.run.fightsWon !== 1 || game.crusadeDeclined) return;
  if (crusadeOffer !== null || crusadeOfferPending) return;
  if (!sanctumPanel.classList.contains('hidden')) {
    crusadeOfferPending = true;
    return;
  }
  openCrusadeOffer();
}

function acceptCrusadeOffer(): void {
  if (performance.now() - crusadeOfferedAt < PANEL_INPUT_GRACE_MS) return;
  const id = crusadeOffer;
  if (id === null) return;
  closeCrusadeOffer();
  game.run = acceptCrusade(game.run, id);
  game.playerHp = Math.min(game.playerHp, startingIntegrity(id, PLAYER_MAX_HP));
  explore = makeExploreState();
  appendRunLog(`You swear the ${CRUSADES[id].name} crusade.`);
  refreshHud();
  persistSnapshot();
  say('The crusade is sworn. The Omnissiah counts the cost.');
}

function declineCrusadeOffer(): void {
  game.crusadeDeclined = true;
  closeCrusadeOffer();
  say('THE CRUSADE OFFER IS WITHDRAWN - IT WILL NOT RETURN');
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

function resumeLogLine(save: SaveData): string {
  return `Previous run: Floor ${save.floorNumber}, integrity ${save.playerHp}/${maxHpForRelics(save.run.relics)}`
    + `, deck ${save.run.deck.length}, parts ${save.run.parts ?? 0}, fights won ${save.run.fightsWon}.`;
}

function resumeRun(saved: SaveData): void {
  if (fightLive()) return;
  restoreSavedRun(saved);
  runAdopted = true;
  appendRunLog(resumeLogLine(saved));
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
    case 'e': return 'floor';
    case 'h': return 'hazard';
    case 'c': return 'console';
    case 's': return 'shrine';
    default: return 'floor';
  }
}

function tutorialFloor(): DungeonFloor {
  const parsed = parseTutorialFloor();
  const rooms = tutorialRooms();
  const board = parsed.tiles.map((row) => row.map(tutorialTile));
  const fightRoom: Room = {
    id: 'tutorial-floor',
    ...rooms.fight,
    center: { ...parsed.warrior },
    type: 'start',
  };
  const exitRoom: Room = {
    id: 'tutorial-exit',
    ...rooms.exit,
    center: {
      x: rooms.exit.x + Math.floor(rooms.exit.w / 2),
      y: rooms.exit.y + Math.floor(rooms.exit.h / 2),
    },
    type: 'exit',
  };
  return {
    board,
    rooms: [fightRoom, exitRoom],
    startRoomId: fightRoom.id,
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
    audio.play('descendSweep');
    newRun();
    persistSave();
  },
  skipTutorial: skipTutorial,
  setTaskLine: (task) => {
    messages.setTask(task ?? '');
  },
  onLessonEntered: (lesson) => {
    if (lesson.id === 'the-kill') softenTrainingWarrior();
  },
  onLessonShown: (lesson) => {
    if (lesson.id !== 'reward') return;
    game.mode = 'reward';
    refreshHud();
    openRewards('fight', { context: 'fight', cards: TUTORIAL_REWARD });
  },
  onEvent: (handler) => {
    tutorialEventHandler = handler;
    return () => {
      if (tutorialEventHandler === handler) tutorialEventHandler = null;
    };
  },
  onLessonChanged: refreshThreatButton,
};

function skipTutorial(): void {
  const controller = tutorialController;
  if (controller === null) return;
  controller.destroy();
  tutorialController = null;
  messages.setTask('');
  clearTutorialPending(localStorage);
  newRun();
  persistSave();
}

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
  setFloorChip(game.floorNumber, game.run.floorModifier, arenaName());
  refreshPartsHud();
  setHandDeckLabel(game.run.deck.length, DECK_CAP);
  const combat = game.mode === 'combat';
    if (combat) {
      paths = computePaths(vs);
      threat = computeThreatCounts(
        vs,
        demoFight ? undefined : visibleEnemies(vs),
        tutorialController !== null,
      );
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
  refreshEndChrome();
}

function armedSelfCastReady(): boolean {
  if (game.mode !== 'combat' || pending !== null || selectedSlot === null) return false;
  const cardId = viewState().hand[selectedSlot];
  return cardId !== undefined && isSelfCast(cardDef(cardId));
}

function currentGate(): PendingGate {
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

function showOverlay(text: string, coda: string = ''): void {
  hideMenuOverlays();
  overlayText.textContent = text;
  setOverlayCoda(coda);
  setOverlaySummary(runSummary(game.run, game.playerHp));
  overlay.classList.remove('hidden');
}

function afterAction(): void {
  refreshHud();
  const vs = viewState();
  if (vs.player.hp <= 0) loseRun();
  else if (vs.turn === 'won') winFight();
  else if (vs.turn === 'lost') loseRun();
}

function afterMove(): void {
  const vs = viewState();
  presenter.snapFacing(vs.player.facing);
  const lessonBeforeMove = tutorialController?.currentLesson()?.id ?? null;
  emitTutorial('walk');
  if (lessonBeforeMove === 'rear-arc'
    && vs.enemies.some((enemy) => enemy.hp > 0 && isRear(vs.player.pos, enemy))) {
    emitTutorial('move-behind');
  }
  if (game.floor.board[vs.player.pos.y]?.[vs.player.pos.x] === 'console') touchConsole();
  afterAction();
}

function persistCodex(): void {
  codexData = mergeCodex(
    codexData,
    game.run.killsByType,
    game.run.sentinelPhase2Survived,
    game.run.encounteredByType,
  );
  saveCodex(localStorage, codexData);
}

let talliedKills = 0;
let talliedKillsByType: Partial<Record<EnemyTypeId, number>> = {};

function resetKillTally(): void {
  talliedKills = 0;
  talliedKillsByType = {};
}

function syncKillTally(): void {
  const vs = viewState();
  if (vs.kills < talliedKills) {
    talliedKills = 0;
    talliedKillsByType = {};
  }
  const killsDelta = vs.kills - talliedKills;
  const byTypeDelta: Partial<Record<EnemyTypeId, number>> = {};
  for (const [typeId, count] of Object.entries(vs.killsByType)) {
    const delta = (count ?? 0) - (talliedKillsByType[typeId as EnemyTypeId] ?? 0);
    if (delta > 0) byTypeDelta[typeId as EnemyTypeId] = delta;
  }
  if (killsDelta === 0 && Object.keys(byTypeDelta).length === 0) return;
  const crusadeParts = crusadePartsPerKill(game.run.crusade) * killsDelta;
  game.run = {
    ...game.run,
    kills: game.run.kills + killsDelta,
    killsByType: addKillsByType(game.run.killsByType, byTypeDelta),
    parts: game.run.parts + crusadeParts,
  };
  if (crusadeParts > 0) {
    appendRunLog(`Your crusade yields ${crusadeParts} parts.`);
    refreshPartsHud();
  }
  talliedKills = vs.kills;
  talliedKillsByType = { ...vs.killsByType };
  persistCodex();
}

function recordFightTally(): void {
  syncKillTally();
  const vs = viewState();
  game.run = { ...game.run, turns: game.run.turns + vs.turnCount };
}

function congregationCoreDown(): boolean {
  return !viewState().enemies.some((e) => e.typeId === 'congregation-core' && e.hp > 0);
}

function writeExploreSnapshot(): void {
  persistSnapshot({ ...snapshotSave(), mode: 'explore' });
}

function softenTrainingWarrior(): void {
  const fight = game.activeFight;
  if (fight === null) return;
  game.activeFight = {
    ...fight,
    enemies: fight.enemies.map((enemy) => (enemy.hp > 0 && enemy.typeId === 'warrior'
      ? { ...enemy, hp: 1 }
      : enemy)),
  };
  refreshHud();
}

function winFight(): void {
  if (tutorialController !== null) {
    game.playerHp = viewState().player.hp;
    if (tutorialController.currentLesson()?.id === 'the-kill') {
      emitTutorial('kill');
    } else {
      tutorialController.restartLesson();
      flashError('THE FLOOR REBUILDS - THE SAME LESSON CONTINUES');
    }
    return;
  }
  if (game.mode === 'won' || game.mode === 'lost') return;
  game.playerHp = viewState().player.hp;
  recordFightTally();
  game.run = { ...game.run, chambersCleared: game.run.chambersCleared + 1 };
  const room = roomAt(game.floor, game.playerGrid);
  if (room) room.cleared = true;
  if (room?.congregation === true && congregationCoreDown()) {
    victory();
    return;
  }
  if (room?.boss === true || room?.commander === true) {
    game.run = recordWin(game.run);
    game.run = addParts(game.run, COMMANDER_BONUS_PARTS);
    const bossTithe = crusadeBossParts(game.run.crusade);
    if (bossTithe > 0) {
      game.run = addParts(game.run, bossTithe);
      appendRunLog(`Your crusade yields ${bossTithe} parts.`);
    }
    refreshPartsHud();
    writeExploreSnapshot();
    game.mode = 'reward';
    refreshHud();
    openCommanderRewards(room?.commander === true ? 'commander' : 'sentinel');
    return;
  }
  game.run = recordWin(game.run);
  writeExploreSnapshot();
  game.mode = 'reward';
  refreshHud();
  openRewards('fight');
}

let rewardLeave: (() => void) | null = null;

function applyBionicPlates(): void {
  game.playerHp = Math.min(maxHpForRelics(game.run.relics), game.playerHp + BIONIC_PLATES_HEAL);
  if (game.activeFight === null) explore = makeExploreState();
}

function mountStancePrimer(rolled: Reward[]): void {
  if (game.stancePrimerSeen) return;
  if (!rolled.some((pick) => pick.kind === 'card' && cardDef(pick.id).kind === 'Stance')) return;
  game.stancePrimerSeen = true;
  appendRunLog(MECHANIC_PRIMERS.stance);
}

const COMMANDER_SPOILS_TITLES: Record<Exclude<PendingRewardContext, 'fight' | 'conclave'>, string> = {
  commander: COMMANDER_REWARD_TITLE,
  sentinel: SENTINEL_REWARD_TITLE,
};

function rewardChoices(picks: Reward[]): RewardChoice[] {
  return picks.map((pick) =>
    pick.kind === 'relic'
      ? { kind: 'relic' as const, relic: RELICS[pick.id]! }
      : { kind: 'card' as const, card: cardDef(pick.id), doctrine: DOCTRINES[pick.id] ?? null },
  );
}

function potentiaCoilLine(): string {
  return `The potentia coil binds - the hull caps at ${maxHpForRelics(game.run.relics)} integrity`;
}

function openCommanderRewards(
  context: Exclude<PendingRewardContext, 'fight' | 'conclave'>,
  pending?: PendingRewardData,
): void {
  messages.setBase('');
  messages.clearOverride();
  setDeckLabel(game.run.deck.length, DECK_CAP);
  rewardTitle.textContent = COMMANDER_SPOILS_TITLES[context];
  const floorHasVent = game.floor.board.some((row) => row.includes('vent'));
  const rolled = pending
    ? pending.cards
    : commanderSpoils(
      rollRewards(
        game.run.fightsWon,
        game.run.relics,
        game.run.deck,
        Math.random,
        game.floorNumber,
        { crusade: game.run.crusade, floorHasVent },
      ),
      game.run.relics,
      Math.random,
    );
  mountStancePrimer(rolled);
  const leave = (): void => {
    rewardLeave = null;
    descending = true;
    closeFight();
    writeExploreSnapshot();
    audio.play('descendSweep');
    if (game.floorNumber === 4) say(COMMANDER_WITHDRAWAL);
    beginDescend();
  };
  rewardLeave = leave;
  game.pendingReward = { context, cards: rolled };
  setRewardCards(
    rewardChoices(rolled),
    {
      onTake(id) {
        if (rewardPanel.classList.contains('hidden') || runIsDead()) return;
        audio.play('blessChime');
        const pick = rolled.find((reward) => reward.id === id)!;
        game.run = pick.kind === 'card' ? addReward(game.run, id) : addRelic(game.run, id);
        if (pick.kind === 'relic') {
          appendRunLog(`You take up the ${RELICS[id]?.name ?? id}.`);
        }
        const platesTaken = pick.kind === 'relic' && id === 'bionic-plates';
        if (platesTaken) applyBionicPlates();
        leave();
        if (platesTaken) pendingTransitionLine = 'Bionic plates installed - +3 integrity';
        else if (pick.kind === 'relic' && id === 'potentia-coil') pendingTransitionLine = potentiaCoilLine();
      },
    },
    game.run.upgrades,
  );
  shopVisit = null;
  renderGenetor();
  rewardPanel.classList.remove('hidden');
}

function victory(): void {
  audio.play('victoryFanfare');
  game.run = recordVictory(game.run, FINAL_FLOOR);
  game.pendingReward = null;
  game.mode = 'won';
  sanctumPanel.classList.add('hidden');
  shrinePanel.classList.add('hidden');
  rewardPanel.classList.add('hidden');
  showOverlay(WIN_TEXT, VICTORY_CODA);
  showFinalScore();
  archiveRun();
  clearSave(localStorage);
  restartButton.textContent = 'BEGIN AGAIN';
  refreshHud();
}

function showFinalScore(): void {
  const breakdown = scoreBreakdown(game.run, game.playerHp);
  setOverlayScore(breakdown, saveBest(localStorage, breakdown.total));
}

function finishedRunEntry(): HistoryEntry {
  return {
    finishedAt: Date.now(),
    won: game.mode === 'won',
    floorsCleared: game.run.floorsCleared,
    chambersCleared: game.run.chambersCleared,
    kills: game.run.kills,
    turns: game.run.turns,
    relics: [...game.run.relics],
    deckSize: game.run.deck.length,
    hp: game.playerHp,
    score: computeScore(game.run, game.playerHp),
    crusade: game.run.crusade,
  };
}

function archiveRun(): void {
  if (!shouldRecord(runRecorded)) return;
  runRecorded = true;
  recordRunOnce(localStorage, finishedRunEntry());
}

function runIsDead(): boolean {
  return game.mode === 'lost' || game.playerHp <= 0;
}

function loseRun(): void {
  if (game.mode === 'lost') return;
  if (tutorialController !== null) {
    tutorialController.restartLesson();
    return;
  }
  audio.play('deathDrone');
  if (game.activeFight) {
    recordFightTally();
    game.playerHp = viewState().player.hp;
  }
  game.mode = 'lost';
  game.pendingReward = null;
  selectedSlot = null;
  clearPending();
  rewardPanel.classList.add('hidden');
  optionsPanel.classList.add('hidden');
  codexPanel.classList.add('hidden');
  sanctumPanel.classList.add('hidden');
  shrinePanel.classList.add('hidden');
  showOverlay(DEATH_LINES[actOf(game.floorNumber)]);
  showFinalScore();
  archiveRun();
  persistSnapshot({ ...snapshotSave(), mode: 'explore', lost: true });
  restartButton.textContent = 'BEGIN AGAIN';
  refreshHud();
}

function closeFight(): void {
  fightFrameMinFootY = null;
  if (!rewardPanel.classList.contains('hidden')) armBoardCloseGrace();
  const endedFight = game.activeFight;
  if (endedFight !== null) game.playerGrid = { ...endedFight.player.pos };
  game.activeFight = null;
  demoFight = false;
  enemyPhasePlaying = false;
  doorGrates = [];
  game.doorsOpen = true;
  game.pendingReward = null;
  game.mode = 'explore';
  selectedSlot = null;
  clearPending();
  explore = makeExploreState();
  presenter.reset(explore);
  overlay.classList.add('hidden');
  rewardPanel.classList.add('hidden');
  sanctumPanel.classList.add('hidden');
  shrinePanel.classList.add('hidden');
  restartButton.textContent = 'BEGIN AGAIN';
  refreshHud();
  if (!descending) persistSave();
}

function unclearedCombatChambers(): number {
  return game.floor.rooms.filter((r) => r.type === 'combat' && r.cleared !== true).length;
}

function exitSanctumAt(pos: GridPos): Room | null {
  const room = roomAt(game.floor, pos);
  return room !== null && room.type === 'exit' && unclearedCombatChambers() <= 1 ? room : null;
}

function canLeaveSanctum(): boolean {
  return game.mode === 'sanctum' && !descending;
}

function sanctumDescentTease(): string {
  switch (resolveDescent(game.floorNumber)) {
    case 'commander':
      return `THE ${COMMANDER_NAME} WAITS BENEATH`;
    case 'sentinel':
      return 'THE TOMB SENTINEL STIRS BENEATH';
    case 'congregation':
      return 'THE BRAZEN CONGREGATION STIRS BENEATH';
    case 'next':
      return 'The forge sanctum opens';
  }
}

function enterSanctum(): void {
  if (!game.sanctumPrimerSeen) {
    game.sanctumPrimerSeen = true;
    appendRunLog(MECHANIC_PRIMERS.sanctum);
  }
  game.mode = 'sanctum';
  reclaimCard = null;
  sanctumActions.classList.remove('hidden');
  sanctumPicker.classList.add('hidden');
  sanctumHealButton.disabled = game.sanctumHealed
    || sanctumHealBlocked(game.run.crusade)
    || game.playerHp >= playerMaxHp(viewState());
  sanctumHealButton.textContent = sanctumHealBlocked(game.run.crusade)
    ? SANCTUM_HEAL_WITHHELD_LABEL
    : game.sanctumHealed
      ? SANCTUM_HEAL_SPENT_LABEL
      : SANCTUM_HEAL_LABEL;
  sanctumReclaimButton.disabled = game.sanctumClaimed;
  const standing = unclearedCombatChambers();
  sanctumDescendButton.textContent = descentLabel();
  sanctumDescendButton.disabled = standing > 0;
  sanctumDescendEarlyButton.hidden = standing !== 1;
  const titheShort = EARLY_DESCENT_PARTS - game.run.parts;
  const earlySealed = resolveDescent(game.floorNumber) !== 'next';
  sanctumDescendEarlyButton.disabled = titheShort > 0;
  sanctumDescendEarlyButton.textContent = earlySealed
    ? EARLY_DESCENT_SEALED_LABEL
    : titheShort > 0
      ? `DESCEND EARLY - ${titheShort} PARTS SHORT`
      : EARLY_DESCENT_LABEL;
  sanctumIntegrity.textContent =
    `INTEGRITY ${game.playerHp}/${playerMaxHp(viewState())}`;
  sanctumPanel.classList.remove('hidden');
  refreshHud();
  if (standing === 1) say(EARLY_DESCENT_STANDING);
  else if (standing > 0) say(sealedDescentLine());
  else say(sanctumDescentTease());
  persistSave();
}

function leaveSanctum(): void {
  if (game.mode !== 'sanctum') return;
  armBoardCloseGrace();
  if (descending) {
    flashError(DESCEND_IN_PROGRESS_MESSAGE);
    return;
  }
  game.mode = 'explore';
  sanctumPanel.classList.add('hidden');
  if (crusadeOfferPending && crusadeOffer === null) openCrusadeOffer();
  reclaimCard = null;
  reclaimKind = null;
  resetFusionPicks();
  messages.setBase('');
  refreshHud();
  persistSave();
  say('The sanctum waits.');
}

function sanctumHeal(): void {
  if (game.mode !== 'sanctum' || game.sanctumHealed) return;
  if (sanctumHealBlocked(game.run.crusade)) {
    flashError(SANCTUM_HEAL_WITHHELD_MESSAGE);
    return;
  }
  const maxHp = playerMaxHp(viewState());
  if (game.playerHp >= maxHp) {
    flashError(INTEGRITY_WHOLE_MESSAGE);
    return;
  }
  game.sanctumHealed = true;
  game.playerHp = Math.min(maxHp, game.playerHp + SANCTUM_HEAL);
  sanctumHealButton.disabled = true;
  sanctumHealButton.textContent = SANCTUM_HEAL_SPENT_LABEL;
  sanctumIntegrity.textContent = `INTEGRITY ${game.playerHp}/${maxHp}`;
  explore = makeExploreState();
  refreshHud();
  persistSave();
  audio.play('blessChime');
}

function shrineFusionCost(): number {
  return hasRelicHook(game.run.relics, 'shrineFusionFree') && game.run.fusedCards.length === 0
    ? 0
    : FUSION_COST;
}

function reclaimPickerState(): UpgradePickerState {
  return {
    deck: game.run.deck,
    upgrades: game.run.upgrades,
    selectedId: reclaimCard,
    kind: reclaimKind,
    tunesUsed: game.run.tunesUsed ?? 0,
    tuneSlotsBonus: game.run.tuneSlotsBonus ?? 0,
    fusedCards: game.run.fusedCards ?? [],
    parts: game.run.parts,
    fusionCost: shrineFusionCost(),
    fusing: reclaimFusing,
    fusionFirstId: reclaimFusionFirst,
  };
}

function renderSanctumPicker(): void {
  renderUpgradePicker(
    sanctumDeckList,
    sanctumPreview,
    sanctumPickActions,
    reclaimPickerState(),
    {
      onSelect(cardId) {
        if (game.mode !== 'sanctum' || !canUpgrade(game.run, cardId)) return;
        reclaimCard = cardId;
        reclaimKind = null;
        renderSanctumPicker();
      },
      onKind(kind) {
        reclaimKind = kind;
        renderSanctumPicker();
      },
      onConfirm() {
        if (reclaimKind !== null) applyReclaim(reclaimKind);
      },
      onBack() {
        reclaimKind = null;
        renderSanctumPicker();
      },
      onLeave() {
        reclaimCard = null;
        reclaimKind = null;
        sanctumActions.classList.remove('hidden');
        sanctumPicker.classList.add('hidden');
      },
    },
    'BACK',
  );
}

function openReclaimPicker(): void {
  reclaimCard = null;
  reclaimKind = null;
  renderSanctumPicker();
  sanctumActions.classList.add('hidden');
  sanctumPicker.classList.remove('hidden');
}

function selectReclaim(cardId: string): void {
  if (game.mode !== 'sanctum' || !canUpgrade(game.run, cardId)) return;
  reclaimCard = cardId;
  reclaimKind = null;
  renderSanctumPicker();
}

function applyReclaim(kind: UpgradeKind): void {
  if (game.mode !== 'sanctum' || game.sanctumClaimed) return;
  if (reclaimCard === null || reclaimKind !== kind || !canUpgrade(game.run, reclaimCard)) return;
  const cardId = reclaimCard;
  if (kind === 'tune' && !hasTuneSlots(game.run)) {
    say('NO TUNE SLOTS REMAIN THIS RUN');
    return;
  }
  game.run = applyUpgrade(game.run, cardId, kind);
  game.sanctumClaimed = true;
  explore = makeExploreState();
  sanctumReclaimButton.disabled = true;
  sanctumActions.classList.remove('hidden');
  sanctumPicker.classList.add('hidden');
  reclaimCard = null;
  reclaimKind = null;
  audio.play('riteChime');
  refreshHud();
  persistSave();
  say(`${cardDef(cardId).name} ${kind === 'sanctify' ? 'sanctified' : 'tuned'}`);
}

function arenaName(): string | null {
  if (game.floor.rooms.length !== 1) return null;
  const room = game.floor.rooms[0]!;
  if (room.commander === true) return 'COMMANDER ARENA';
  if (room.congregation === true) return 'THE CONGREGATION';
  if (room.boss === true) return 'SENTINEL ARENA';
  return null;
}

function descentLabel(): string {
  const target = resolveDescent(game.floorNumber);
  if (target === 'sentinel') return 'DESCEND INTO THE SENTINEL ARENA';
  if (target === 'commander') return 'DESCEND INTO THE COMMANDER ARENA';
  if (target === 'congregation') return 'DESCEND INTO THE CONGREGATION';
  return 'DESCEND';
}

function dispatchDescent(): void {
  audio.play('descendSweep');
  const target = resolveDescent(game.floorNumber);
  if (target === 'sentinel') beginArenaDescend();
  else if (target === 'commander') beginTauArenaDescend();
  else if (target === 'congregation') beginCongregationDescend();
  else beginDescend();
}

function sealedDescentLine(): string {
  const standing = unclearedCombatChambers();
  const tail = standing === 1 ? 'CHAMBER STILL STANDS' : 'CHAMBERS STILL STAND';
  return `THE DESCENT IS SEALED - ${standing} ${tail}`;
}

function sanctumDescend(): void {
  if (game.mode !== 'sanctum' || descending) return;
  if (unclearedCombatChambers() > 0) {
    flashError(sealedDescentLine());
    return;
  }
  dispatchDescent();
}

function sanctumDescendEarly(): void {
  if (game.mode !== 'sanctum' || descending) return;
  if (unclearedCombatChambers() !== 1) return;
  if (resolveDescent(game.floorNumber) !== 'next') {
    flashError(EARLY_DESCENT_SEALED_MESSAGE);
    return;
  }
  if (game.run.parts < EARLY_DESCENT_PARTS) return;
  game.run = payParts(game.run, EARLY_DESCENT_PARTS);
  appendRunLog(`You descend early for ${EARLY_DESCENT_PARTS} parts, one chamber uncounted.`);
  refreshPartsHud();
  dispatchDescent();
}

let descendTimer: number | null = null;
let finishPendingDescend: (() => void) | null = null;

function beginDescendTransition(finish: () => void): void {
  descending = true;
  finishPendingDescend = finish;
  sanctumPanel.classList.add('fading');
  descendTimer = window.setTimeout(completeDescend, DESCEND_FADE_MS);
}

function cancelDescend(): void {
  if (descendTimer !== null) {
    window.clearTimeout(descendTimer);
    descendTimer = null;
  }
  descending = false;
  finishPendingDescend = null;
}

function completeDescend(): void {
  if (!descending) return;
  const finish = finishPendingDescend;
  cancelDescend();
  finish?.();
}

function beginDescend(): void {
  beginDescendTransition(finishDescend);
}

function rollFloorModifier(): void {
  game.run = {
    ...game.run,
    floorModifier: drawFloorModifier(
      game.floorNumber,
      Math.random,
      game.run.crusade === 'marked-by-the-void' ? 0 : modifierNoneOdds(actOf(game.floorNumber)),
    ),
  };
}

function announceFloorModifier(): void {
  const modifier = game.run.floorModifier;
  if (modifier !== null) say(modifierById(modifier).announce);
}

function finishDescend(): void {
  game.floorNumber += 1;
  game.run = recordDescend(game.run);
  const crossedAct = actOf(game.floorNumber) !== actOf(game.floorNumber - 1);
  if (crossedAct) {
    game.playerHp = Math.min(maxHpForRelics(game.run.relics), game.playerHp + ACT_RECOVERY_HEAL);
  }
  game.floor = generateFloor(game.floorNumber, Math.random, biomeFor(game.floorNumber));
  rollFloorModifier();
  panOffset.x = 0;
  panOffset.y = 0;
  game.playerGrid = { ...floorEntry(game.floor) };
  settleFloor();
  logFloorEntry();
  const act = actOf(game.floorNumber);
  if (crossedAct) {
    say(act === 2 ? FOUNDRY_ARRIVAL : VAULT_ARRIVAL);
    charterAcknowledged = false;
    showCharter(CHARTER_TITLE, act === 2 ? CHARTER_ACT2 : CHARTER_ACT3);
  }
  announceFloorModifier();
  if (crossedAct) {
    say(ACT_RECOVERY_MESSAGE);
    appendRunLog(`You recover ${ACT_RECOVERY_HEAL} integrity between acts.`);
  }
  speakPendingTransitionLine();
}

function speakPendingTransitionLine(): void {
  if (pendingTransitionLine === null) return;
  const line = pendingTransitionLine;
  pendingTransitionLine = null;
  say(line);
}

function beginArenaDescend(): void {
  beginDescendTransition(finishArenaDescend);
}

function finishArenaDescend(): void {
  game.floor = generateArena();
  rollFloorModifier();
  panOffset.x = 0;
  panOffset.y = 0;
  game.playerGrid = { ...floorEntry(game.floor) };
  settleFloor();
  appendRunLog('You enter the Sentinel arena.');
  say('THE TOMB SENTINEL STIRS - IT WAKES AS YOU APPROACH');
  announceFloorModifier();
}

function beginTauArenaDescend(): void {
  beginDescendTransition(finishTauArenaDescend);
}

function finishTauArenaDescend(): void {
  game.floor = generateTauArena();
  rollFloorModifier();
  panOffset.x = 0;
  panOffset.y = 0;
  game.playerGrid = { ...floorEntry(game.floor) };
  settleFloor();
  appendRunLog('You enter the Commander arena.');
  say(COMMANDER_ARRIVAL);
  announceFloorModifier();
}

function beginCongregationDescend(): void {
  beginDescendTransition(finishCongregationDescend);
}

function finishCongregationDescend(): void {
  game.floor = generateCongregationArena();
  rollFloorModifier();
  panOffset.x = 0;
  panOffset.y = 0;
  game.playerGrid = { ...floorEntry(game.floor) };
  settleFloor();
  appendRunLog('You enter the Congregation arena.');
  say(CONGREGATION_GREETING);
  announceFloorModifier();
}

function settleFloor(): void {
  game.explored = [];
  game.revealed = new Map();
  game.doorsOpen = true;
  game.activeFight = null;
  game.mode = 'explore';
  game.sanctumHealed = false;
  game.sanctumClaimed = false;
  game.consoleIntel = true;
  game.scanArmed = false;
  consoleHintGiven = false;
  game.tauIncursionSeen = false;
  game.shrinePrimerSeen = false;
  game.hazardPrimerSeen = false;
  game.statusPrimerSeen = false;
  game.stancePrimerSeen = false;
  game.usedShrines = [];
  game.usedConclaves = [];
  floorTints = computeRoomTints(game.floor);
  floorDecals = decalAt(game.floor);
  invalidateTileLayer();
  reveal(game.playerGrid);
  explore = makeExploreState();
  selectedSlot = null;
  clearPending();
  presenter.reset(explore);
  overlay.classList.add('hidden');
  overlay.classList.remove('fading');
  sanctumPanel.classList.add('hidden');
  sanctumPanel.classList.remove('fading');
  closeShrine();
  restartButton.textContent = 'BEGIN AGAIN';
  refreshHud();
  persistSave();
}

function renderShrinePicker(): void {
  renderUpgradePicker(
    shrineDeckList,
    shrinePreview,
    shrinePickActions,
    reclaimPickerState(),
    {
      onSelect(cardId) {
        shrineSelect(cardId);
      },
      onKind(kind) {
        reclaimKind = kind;
        renderShrinePicker();
      },
      onConfirm() {
        if (reclaimFusing) {
          applyFusion();
          return;
        }
        if (reclaimKind !== null) applyShrine(reclaimKind);
      },
      onBack() {
        if (reclaimFusing) {
          resetFusionPicks();
          say(fusionPromptLine());
        } else {
          reclaimKind = null;
        }
        renderShrinePicker();
      },
      onFuse() {
        if (!fusionReady(reclaimPickerState())) {
          flashError(shrineFusionCost() === 0
            ? 'THE RITE OF UNIFICATION DEMANDS ONLY TWO UNFUSED RITES'
            : `THE RITE OF UNIFICATION DEMANDS ${FUSION_COST} PARTS AND TWO UNFUSED RITES`);
          return;
        }
        resetFusionPicks();
        reclaimCard = null;
        reclaimKind = null;
        reclaimFusing = true;
        say(fusionPromptLine());
        renderShrinePicker();
      },
      onLeave() {
        closeShrine();
      },
    },
    'LEAVE',
  );
  const deadEnd = shrineDeadEndLine();
  if (deadEnd !== null) say(deadEnd);
}

function hasReclaimableRite(): boolean {
  return game.run.deck.some((id) => canUpgrade(game.run, id));
}

function hasUnfusedReclaimableRite(): boolean {
  return game.run.deck.some((id) => !isFusedId(id) && canUpgrade(game.run, id));
}

function hasValidSecondRite(firstId: string): boolean {
  const firstStages = cardTargetStages(cardDef(firstId)).length;
  return game.run.deck.some((id) => {
    if (isFusedId(id) || !canUpgrade(game.run, id)) return false;
    if (id === firstId) return game.run.deck.filter((entry) => entry === id).length >= 2;
    return firstStages + cardTargetStages(cardDef(id)).length <= MAX_CAST_STAGES;
  });
}

function shrineDeadEndLine(): string | null {
  if (reclaimKind !== null || reclaimCard !== null) return null;
  if (reclaimFusing) {
    if (reclaimFusionFirst !== null) {
      return hasValidSecondRite(reclaimFusionFirst) ? null : 'NO VALID SECOND RITE REMAINS';
    }
    if (hasUnfusedReclaimableRite()) return null;
  } else if (hasReclaimableRite()) {
    return null;
  }
  return 'NO ELIGIBLE RITES REMAIN THIS RUN';
}

function shrineDeadEndShowing(): boolean {
  return !shrinePanel.classList.contains('hidden') && shrineDeadEndLine() !== null;
}

function fusionPromptLine(): string {
  return shrineFusionCost() === 0
    ? 'PICK TWO RITES TO UNIFY - THE SACRISTY KEY FORGOES THE PRICE'
    : `PICK TWO RITES TO UNIFY - THE SHRINE DEMANDS ${FUSION_COST} PARTS`;
}

function openShrine(key: string): void {
  if (!game.shrinePrimerSeen) {
    game.shrinePrimerSeen = true;
    appendRunLog(MECHANIC_PRIMERS.shrine);
  }
  shrineOpenedAt = performance.now();
  shrineKey = key;
  pendingPurgeCard = null;
  reclaimCard = null;
  reclaimKind = null;
  resetFusionPicks();
  renderPurgeList(shrinePurgeList, game.run.deck, game.run, shrinePurgePick);
  hideTip();
  shrinePanel.classList.remove('hidden');
  say('THE SHRINE WAKES - RECLAIM ONE RITE');
  renderShrinePicker();
}

function shrineSelect(cardId: string): void {
  if (shrinePanel.classList.contains('hidden')) return;
  if (performance.now() - shrineOpenedAt < PANEL_INPUT_GRACE_MS) return;
  if (pendingPurgeCard !== null) {
    pendingPurgeCard = null;
    renderPurgeList(shrinePurgeList, game.run.deck, game.run, shrinePurgePick);
  }
  if (reclaimFusing) {
    if (isFusedId(cardId)) {
      flashError('THE RITE OF UNIFICATION TAKES ONLY UNFUSED RITES');
      return;
    }
    if (reclaimFusionFirst === null) reclaimFusionFirst = cardId;
    else reclaimCard = cardId;
    renderShrinePicker();
    return;
  }
  if (!canUpgrade(game.run, cardId)) return;
  reclaimCard = cardId;
  reclaimKind = null;
  renderShrinePicker();
}

function resetFusionPicks(): void {
  reclaimFusing = false;
  reclaimFusionFirst = null;
}

function applyFusion(): void {
  if (shrinePanel.classList.contains('hidden') || shrineKey === null) return;
  if (!reclaimFusing) return;
  if (reclaimFusionFirst === null || reclaimCard === null) {
    flashError('CHOOSE TWO CARDS TO UNIFY');
    return;
  }
  const first = cardDef(reclaimFusionFirst);
  const second = cardDef(reclaimCard);
  const sizeBefore = game.run.deck.length;
  const partsBefore = game.run.parts;
  const cost = shrineFusionCost();
  game.run = fuseCards(game.run, reclaimFusionFirst, reclaimCard, Math.random, cost);
  if (game.run.deck.length !== sizeBefore - 1 || game.run.parts !== partsBefore - cost) {
    flashError('THE SHRINE REFUSES THAT UNIFICATION');
    return;
  }
  const fused = game.run.fusedCards[game.run.fusedCards.length - 1]!;
  const partsSpent = cost > 0 ? ` for ${cost} parts` : '';
  appendRunLog(`You fuse ${first.name} and ${second.name} into ${fused.name}${partsSpent}.`);
  game.usedShrines.push(shrineKey);
  explore = makeExploreState();
  closeShrine();
  refreshHud();
  persistSave();
  audio.play('fusionChime');
  say(`${fused.name} unified from ${first.name} and ${second.name}`);
}

function applyShrine(kind: UpgradeKind): void {
  if (shrinePanel.classList.contains('hidden') || shrineKey === null) return;
  if (reclaimCard === null || reclaimKind !== kind || !canUpgrade(game.run, reclaimCard)) return;
  if (!game.run.deck.includes(reclaimCard)) {
    flashError('THE SHRINE REFUSES A RITE NO LONGER IN THE DECK');
    return;
  }
  const cardId = reclaimCard;
  if (kind === 'tune' && !hasTuneSlots(game.run)) {
    say('NO TUNE SLOTS REMAIN THIS RUN');
    return;
  }
  game.run = applyUpgrade(game.run, cardId, kind);
  game.usedShrines.push(shrineKey);
  appendRunLog(`The shrine sleeps: its ${kind} rite is spent.`);
  explore = makeExploreState();
  closeShrine();
  audio.play('riteChime');
  refreshHud();
  persistSave();
  say(`${cardDef(cardId).name} ${kind === 'sanctify' ? 'sanctified' : 'tuned'}`);
}

function closeShrine(): void {
  messages.setAmbient('');
  messages.clearNotice();
  if (!shrinePanel.classList.contains('hidden')) armBoardCloseGrace();
  shrinePanel.classList.add('hidden');
  shrineKey = null;
  pendingPurgeCard = null;
  reclaimCard = null;
  reclaimKind = null;
  resetFusionPicks();
  messages.clearNotice();
  arrivalHold = null;
  statusLineKey = null;
  floorTints = computeRoomTints(game.floor);
}

function renderPurgePreview(): void {
  if (pendingPurgeCard === null) return;
  renderPreviewMarkup(shrinePreview, purgePreviewMarkup(cardDef(pendingPurgeCard)));
}

function shrinePurgePick(cardId: string): void {
  if (shrinePanel.classList.contains('hidden') || shrineKey === null) return;
  if (performance.now() - shrineOpenedAt < PANEL_INPUT_GRACE_MS) return;
  if (pendingPurgeCard !== cardId) {
    pendingPurgeCard = cardId;
    renderPurgeList(shrinePurgeList, game.run.deck, game.run, shrinePurgePick, pendingPurgeCard);
    renderPurgePreview();
    return;
  }
  pendingPurgeCard = null;
  const deckSize = game.run.deck.length;
  game.run = purgeCard(game.run, cardId);
  if (game.run.deck.length === deckSize) {
    flashError('THE SHRINE REFUSES THAT PURGE');
    return;
  }
  game.usedShrines.push(shrineKey);
  explore = makeExploreState();
  closeShrine();
  refreshHud();
  persistSave();
  say(`${cardDef(cardId).name} purged from the deck`);
}

function conclaveKey(roomId: string): string {
  return `${game.floorNumber}:${roomId}`;
}

function arrive(pos: GridPos, startedInsideSanctum: boolean, isPathTerminal: boolean): void {
  arrivalHold = { x: pos.x, y: pos.y };
  reveal(pos);
  refreshHud();
  const room = roomAt(game.floor, pos);
  const tile = game.floor.board[pos.y]![pos.x];
  if (room?.type === 'combat' && room.cleared !== true) {
    if (game.activeFight === null) {
      if (room.commander === true && tile === 'console' && game.consoleIntel) {
        beginRoomFight(room, pos);
        touchConsole();
        return;
      }
      beginRoomFight(room, pos);
      return;
    }
    if (room.commander === true && tile === 'console' && game.consoleIntel) touchConsole();
    return;
  }
  if (room) {
    if (room.type === 'exit') {
      if (tutorialController !== null) {
        emitTutorial('reach-exit');
        return;
      }
      if (startedInsideSanctum) persistSave();
      else if (isPathTerminal && exitSanctumAt(pos) !== null) {
        say('Exit chamber - the forge awaits');
        enterSanctum();
      } else {
        say('Exit chamber - sealed until the chambers fall');
      }
      return;
    }
    if (room.type === 'conclave' && !game.usedConclaves.includes(conclaveKey(room.id))) {
      say(genetorGreeting(game.floorNumber));
      openRewards('conclave');
      persistSave();
      return;
    }
  }
  if (tile === 'shrine') {
    if (!game.usedShrines.includes(tileKey(pos.x, pos.y))) {
      openShrine(tileKey(pos.x, pos.y));
    } else {
      say('The shrine sleeps. Its rite has been reclaimed.');
    }
    return;
  }
  if (tile === 'console') {
    touchConsole();
    return;
  }
  if (adjacentTile(pos, 'datastack')) {
    touchDatastack();
    return;
  }
  if (!consoleHintGiven && game.consoleIntel && adjacentTile(pos, 'console')) {
    consoleHintGiven = true;
    say(CONSOLE_HINT_LINE);
  }
  if (room) {
    if (room.type === 'combat') say('Combat chamber - cleared');
    else if (room.type === 'shrine') say('Shrine chamber');
    else if (room.type === 'conclave') say('Conclave chamber');
  }
  persistSave();
}

function touchConsole(): void {
  emitTutorial('console-step');
  if (game.consoleIntel) {
    game.consoleIntel = false;
    game.run = addParts(game.run, CONSOLE_PARTS);
    refreshPartsHud();
    if (game.activeFight) {
      game.activeFight.scannedTurns = 99;
      say('THE CONSOLE YIELDS ITS INTEL AND 2 PARTS');
    } else {
      game.scanArmed = true;
      say('THE CONSOLE YIELDS 2 PARTS - THE NEXT FIGHT STARTS SCANNED');
    }
  } else {
    say('The console sleeps. Its protocols are already reclaimed.');
  }
  persistSave();
}

function adjacentTile(pos: GridPos, kind: TileKind): boolean {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (game.floor.board[pos.y + dy]?.[pos.x + dx] === kind) return true;
    }
  }
  return false;
}

function touchDatastack(): void {
  if (game.consoleIntel) {
    game.consoleIntel = false;
    game.run = addParts(game.run, CONSOLE_PARTS);
    refreshPartsHud();
    if (game.activeFight) {
      game.activeFight.scannedTurns = 99;
      say('THE ARCHIVE STACK YIELDS ITS INTEL AND 2 PARTS');
    } else {
      game.scanArmed = true;
      say('THE ARCHIVE STACK YIELDS 2 PARTS - THE NEXT FIGHT STARTS SCANNED');
    }
  } else {
    say('The archive stack sleeps. Its protocols are already reclaimed.');
  }
  persistSave();
}

function firstTriggerTile(path: GridPos[]): number {
  for (let i = 0; i < path.length; i++) {
    if (combatThresholdRoom(game.floor, path[i]!)) return i;
  }
  return path.length - 1;
}

function resetPresenterToFight(fight: CombatState): void {
  presenter.reset(fight);
}

function mergePresenterToFight(fight: CombatState): void {
  presenter.mergeFight(fight);
}

type ChamberPresentation = (fight: CombatState) => void;

function playFightIntro(fight: CombatState, typeId: EnemyTypeId): void {
  const boss = fight.enemies.find((e) => e.typeId === typeId);
  if (!boss) return;
  playerActionPlaying = false;
  presenter.playIntro(boss.id, fight.board, () => {});
}

function frameFightPack(fight: CombatState): void {
  const feet = fight.enemies
    .filter((enemy) => enemy.hp > 0)
    .map((enemy) => tileFoot(fight.board, enemy.pos, ENEMY_TYPES[enemy.typeId as EnemyTypeId].footOffset).y);
  fightFrameMinFootY = feet.length === 0 ? null : Math.min(...feet);
}

function beginRoomFight(room: Room, entry: GridPos, present: ChamberPresentation = resetPresenterToFight): void {
  if (room.cleared === true) return;
  showThreat = null;
  if (room.boss === true) {
    beginBossFight(room, entry, present);
    return;
  }
  if (room.commander === true) {
    beginCommanderFight(room, entry, present);
    return;
  }
  if (room.congregation === true) {
    beginCongregationFight(room, entry, present);
    return;
  }
  const fightRng = roomFightRng(room);
  const encounter = sealEncounter(
    game.floorNumber,
    game.run.fightsWon,
    fightRng,
    biomeFor(game.floorNumber),
  );
  const tauParty = encounter.some((e) => TAU_TYPES.includes(e.typeId));
  if (tauParty && !game.tauIncursionSeen) {
    game.tauIncursionSeen = true;
    say("A T'AU SALVAGE PARTY BREACHED THE SHRINE");
  }
  if (tauParty && !game.tauPrimerSeen) {
    game.tauPrimerSeen = true;
    appendRunLog(MECHANIC_PRIMERS.tau);
  }
  const isEliteLed = encounter.some((slot) => slot.elite);
  const placements = spawnPlacements(
    encounter,
    entry,
    roomBoard(game.floor, room),
    fightRng,
    { rect: { x: room.x, y: room.y, w: room.w, h: room.h }, center: room.center },
  ).map((placement) => ({
    ...placement,
    hp: easeDeepPackHp(enemyMaxHp(placement.typeId, placement.elite === true), game.floorNumber, isEliteLed),
  }));
  lockChamber(placements, entry, room, '', undefined, present);
  if (game.activeFight !== null) frameFightPack(game.activeFight);
}

function bossVariantKey(room: Room): string {
  return `${game.floorNumber}:${room.id}:${game.rngState}`;
}

function beginBossFight(room: Room, entry: GridPos, present: ChamberPresentation = resetPresenterToFight): void {
  lockChamber(
    [{
      typeId: 'sentinel',
      pos: arenaBossSpawn(game.floor),
      facing: 2,
      reprise: game.floorNumber === 4,
      variant: bossVariantRoll(bossVariantKey(room)) ? 'prime' : undefined,
    }],
    entry,
    room,
    'THE TOMB SENTINEL WAKES - DOORS SEALED',
    undefined,
    (fight) => {
      present(fight);
      playFightIntro(fight, 'sentinel');
    },
  );
}

function beginCommanderFight(room: Room, entry: GridPos, present: ChamberPresentation = resetPresenterToFight): void {
  const commanderPos = tauArenaBossSpawn(game.floor);
  const supreme = bossVariantRoll(bossVariantKey(room));
  lockChamber(
    [
      {
        typeId: 'xv8-crisis-suit',
        pos: commanderPos,
        facing: 2,
        commander: true,
        variant: supreme ? 'supreme' : undefined,
      },
      { typeId: 'gun-drone', pos: tauArenaEscortSpawn(game.floor), facing: 2 },
    ],
    entry,
    room,
    supreme ? COMMANDER_SUPREME_GREETING : COMMANDER_GREETING,
    commanderPos,
    (fight) => {
      present(fight);
      playFightIntro(fight, 'xv8-crisis-suit');
    },
  );
  appendRunLog(COMMANDER_TAUNT_F2);
}

function beginCongregationFight(room: Room, entry: GridPos, present: ChamberPresentation = resetPresenterToFight): void {
  const corePos = congregationBossSpawn(game.floor);
  const [satelliteLeft, satelliteRight] = congregationSatelliteSpawns(game.floor);
  const deep = bossVariantRoll(bossVariantKey(room));
  const satellites: { typeId: 'congregation-satellite'; pos: GridPos; facing: Facing }[] = [
    { typeId: 'congregation-satellite', pos: satelliteLeft, facing: 2 },
    { typeId: 'congregation-satellite', pos: satelliteRight, facing: 2 },
  ];
  if (deep) {
    const below = { x: corePos.x, y: corePos.y + 4 };
    if (game.floor.board[below.y]?.[below.x] !== 'floor') {
      throw new Error('congregation variant without a free third satellite flank');
    }
    satellites.push({ typeId: 'congregation-satellite', pos: below, facing: 2 });
  }
  lockChamber(
    [
      { typeId: 'congregation-core', pos: corePos, facing: 2, variant: deep ? 'deep' : undefined },
      ...satellites,
    ],
    entry,
    room,
    CONGREGATION_GREETING,
    corePos,
    (fight) => {
      present(fight);
      playFightIntro(fight, 'congregation-core');
    },
    congregationSanctumTiles(game.floor),
  );
  audio.play('chorusDrone');
}

function lockChamber(
  placements: { typeId: EnemyTypeId; pos: GridPos; elite?: boolean; facing?: Facing; commander?: boolean; reprise?: boolean; variant?: BossVariant; hp?: number }[],
  entry: GridPos,
  room: Room,
  greeting: string,
  faceTarget?: GridPos,
  present: ChamberPresentation = resetPresenterToFight,
  seedSanctified?: readonly string[],
): void {
  charterAcknowledged = true;
  fightFrameMinFootY = null;
  charterOverlay.classList.add('hidden');
  const fight = drawCards(
    createCombat(
      sealedBoard(game.floor, computeDoors(game.floor)),
      entry,
      placements,
      game.run.deck,
      game.run.relics,
      game.playerHp,
      game.run.upgrades,
      game.run.fusedCards,
      game.run.crusade,
    ),
    runRng,
  );
  fight.floorModifier = game.run.floorModifier;
  for (const enemy of fight.enemies) {
    if (enemy.reprise === true) enemy.hp = sentinelMaxHp(enemy);
  }
  if (seedSanctified !== undefined) fight.sanctified = [...seedSanctified];
  game.activeFight = fight;
  aimAtNearestVisibleFoe(fight, fightVisibility(fight));
  if (faceTarget) {
    fight.player.facing = facingFromDelta(faceTarget.x - fight.player.pos.x, faceTarget.y - fight.player.pos.y);
  }
  resetKillTally();
  if (game.scanArmed) {
    fight.scannedTurns = 99;
    game.scanArmed = false;
  }
  demoFight = false;
  game.doorsOpen = false;
  game.mode = 'combat';
  showThreat = null;
  playerActionPlaying = false;
  selectedSlot = null;
  clearPending();
  reveal(entry);
  revealFightRoom(room, true);
  sealDoorGrates(room);
  audio.play('gateSlam');
  present(fight);
  presenter.snapFacing(fight.player.facing);
  overlay.classList.add('hidden');
  rewardPanel.classList.add('hidden');
  restartButton.textContent = 'BEGIN AGAIN';
  refreshHud();
  if (greeting) say(greeting);
  if (fight.scannedTurns === 99) say('THE SCAN INTEL TAKES HOLD - THE CHAMBER IS REVEALED');
}

function sealDoorGrates(room: Room): void {
  const door = computeDoors(game.floor).find((d) => d.roomId === room.id);
  doorGrates = door
    ? door.tiles.map((t) => ({ key: tileKey(t.x, t.y), age: 0 }))
    : [];
}

function fightGateTiles(): Set<string> {
  if (demoFight || game.doorsOpen || game.activeFight === null) return EMPTY_GATE_TILES;
  const room = roomAt(game.floor, game.activeFight.player.pos);
  return chamberGateTiles(game.floor, room?.id ?? null, game.doorsOpen);
}

function revealFightRoom(room: Room, instant = false): void {
  const now = performance.now();
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const key = tileKey(x, y);
      stampExplored(key, instant ? 0 : revealRingDelay(room.center, key), now);
    }
  }
}

function fightVisibility(vs: CombatState): Set<string> {
  const visible = computeVisibility(game.floor, vs.player.pos);
  if (!game.activeFight) return visible;
  const room = roomAt(game.floor, game.activeFight.player.pos);
  if (!room) return visible;
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      visible.add(tileKey(x, y));
    }
  }
  return visible;
}

function frameVisibility(vs: CombatState): Set<string> {
  const visible = fightVisibility(vs);
  const grid = presenter.playerGrid();
  if (grid) {
    for (const key of computeVisibility(game.floor, grid)) visible.add(key);
  }
  return visible;
}

function computePaths(state: CombatState): Map<string, GridPos[]> {
  const occupied = new Set(
    [
      ...[state.player, ...state.enemies].filter((f) => f.hp > 0),
      ...state.turrets,
    ].map((f) => tileKey(f.pos.x, f.pos.y)),
  );
  const start = tileKey(state.player.pos.x, state.player.pos.y);
  const reachable = new Map<string, GridPos[]>([[start, []]]);
  const queue: Array<{ pos: GridPos; path: GridPos[] }> = [{ pos: { ...state.player.pos }, path: [] }];
  while (queue.length > 0) {
    const node = queue.shift()!;
    if (node.path.length >= MOVE_RANGE + state.moveBonus) continue;
    for (const [dx, dy] of DIRS8) {
      if (!diagonalOpen((p) => !isBlocked(state.board, p.x, p.y), node.pos.x, node.pos.y, dx, dy)) continue;
      const next: GridPos = { x: node.pos.x + dx, y: node.pos.y + dy };
      const key = tileKey(next.x, next.y);
      if (reachable.has(key) || isBlocked(state.board, next.x, next.y) || occupied.has(key)) continue;
      const path = [...node.path, next];
      reachable.set(key, path);
      queue.push({ pos: next, path });
    }
  }
  reachable.delete(start);
  return reachable;
}

function computeExplorePaths(): Map<string, GridPos[]> {
  const start = game.playerGrid;
  const reachable = new Map<string, GridPos[]>();
  const seen = new Set<string>([tileKey(start.x, start.y)]);
  const queue: Array<{ pos: GridPos; path: GridPos[] }> = [{ pos: { ...start }, path: [] }];
  while (queue.length > 0) {
    const node = queue.shift()!;
    for (const [dx, dy] of DIRS8) {
      if (!diagonalOpen((p) => !isBlocked(game.floor.board, p.x, p.y), node.pos.x, node.pos.y, dx, dy)) continue;
      const next: GridPos = { x: node.pos.x + dx, y: node.pos.y + dy };
      const key = tileKey(next.x, next.y);
      if (seen.has(key) || isBlocked(game.floor.board, next.x, next.y)) continue;
      seen.add(key);
      const path = [...node.path, next];
      reachable.set(key, path);
      queue.push({ pos: next, path });
    }
  }
  return reachable;
}

function beginExploreMove(path: GridPos[]): void {
  if (game.mode === 'sanctum') {
    game.mode = 'explore';
    sanctumPanel.classList.add('hidden');
    messages.setBase('');
  }
  const start = { ...game.playerGrid };
  const trimmed = path.slice(0, firstTriggerTile(path) + 1);
  const dest = trimmed[trimmed.length - 1]!;
  reveal(dest);
  game.playerGrid = { ...dest };
  explore = makeExploreState();
  const room = combatThresholdRoom(game.floor, dest);
  const isPathTerminal = trimmed.length === path.length;
  messages.clearOverride();
  messages.clearNotice();
  presenter.play([{ type: 'move', unitId: 'player', path: trimmed }], explore, {
    cross: room === null ? undefined : { tile: dest, onCross: () => sealAtThreshold(room, dest) },
  }, () => arrive(dest, exitSanctumAt(start) !== null, isPathTerminal));
}

function sealAtThreshold(room: Room, entry: GridPos): void {
  beginRoomFight(room, entry, mergePresenterToFight);
}

function enemyAt(g: GridPos) {
  return viewState().enemies.find((e) => e.hp > 0 && e.pos.x === g.x && e.pos.y === g.y);
}

function stagedMoveRefusal(vs: CombatState, path: GridPos[]): string {
  const blocked = path.find(
    (step) => isBlocked(vs.board, step.x, step.y) || tileOccupied(step),
  );
  return blocked !== undefined && tileOccupied(blocked)
    ? 'THE TILE IS OCCUPIED'
    : 'NO PATH - THE WAY IS SEALED';
}

function tileOccupied(g: GridPos): boolean {
  const vs = viewState();
  const fighterOn = (f: { pos: GridPos; hp: number }) => f.hp > 0 && f.pos.x === g.x && f.pos.y === g.y;
  return fighterOn(vs.player) || enemyAt(g) !== undefined
    || vs.turrets.some((t) => t.pos.x === g.x && t.pos.y === g.y);
}

function intentView(): IntentView | null {
  const vs = viewState();
  if (!hoverGrid || game.mode !== 'combat' || vs.turn !== 'player') return null;
  const enemy = enemyAt(hoverGrid);
  if (!enemy) return null;
  if (enemy.typeId === 'sentinel' || enemy.commander === true) return null;
  if (enemy.typeId === 'xv8-crisis-suit' && vs.pendingTelegraph) return null;
  const visible = fightVisibility(vs);
  if (!visible.has(tileKey(enemy.pos.x, enemy.pos.y))) return null;
  const plan = planEnemyTurn(vs, enemy);
  const path = plan.movePath.filter((p) => visible.has(tileKey(p.x, p.y)));
  return {
    path,
    destination: path.length > 0 ? path[path.length - 1]! : null,
    target: plan.attackTarget ? { ...vs.player.pos } : null,
    strong: vs.scannedTurns > 0,
  };
}

function invalidCast(text: string): void {
  flashEnergy();
  flashError(text);
}

function refuseConsumedAction(text: string): void {
  flashEnergy();
  messages.setBase(text);
  messages.flashError(text);
}

function castLogLine(
  card: CardDef,
  events: readonly CombatEvent[],
  vs: CombatState,
): string {
  const hits: number[] = [];
  const struck: number[] = [];
  const targetIds = new Set<string>();
  for (const event of events) {
    if (event.type === 'attack' && event.attackerId === 'player') {
      hits.push(event.damage);
      struck.push(event.nominal ?? event.damage);
      targetIds.add(event.targetId);
    }
    if (event.type === 'damage' && event.unitId !== 'player') {
      hits.push(event.amount);
      struck.push(event.nominal ?? event.amount);
      targetIds.add(event.unitId);
    }
  }
  const dealt = hits.reduce((sum, amount) => sum + amount, 0);
  if (hits.length === 0) return `You cast ${card.name}.`;
  const targets = [...targetIds].flatMap((id) => vs.enemies.filter((e) => e.id === id));
  const target = targets.length === 1
    ? ` to the ${logFighterName(targets[0]!)}`
    : targets.length > 1 ? ` to ${targets.length} foes` : '';
  const nominal = struck.reduce((sum, amount) => sum + amount, 0);
  if (dealt === 0) {
    return nominal > 0
      ? `You cast ${card.name}: armor turns all ${nominal}${target}.`
      : `You cast ${card.name}: no damage${target}.`;
  }
  const breakdown = hits.length > 1 ? ` (${hits.join(' and ')})` : '';
  const blocked = nominal > dealt ? `, ${nominal - dealt} blocked` : '';
  const sources = castHitSources(events, vs, card).map((source) => `, ${source}`).join('');
  return `You cast ${card.name}: ${dealt} damage${target}${breakdown}${blocked}${sources}.`;
}

function castHitSources(
  events: readonly CombatEvent[],
  vs: CombatState,
  card: CardDef,
): string[] {
  const sources = damageBoostSources(vs, card).map((source) => source.toLowerCase());
  const strikes = events.filter(
    (event): event is Extract<CombatEvent, { type: 'attack' }> =>
      event.type === 'attack' && event.attackerId === 'player',
  );
  if (strikes.some((strike) => strike.rear)) sources.push('rear arc x1.5');
  const entropic = strikes.find((strike) => (strike.entropic ?? 0) > 0);
  if (entropic) sources.push(`entropic +${entropic.entropic}`);
  return sources;
}

function cast(
  cardId: string,
  targetUnitId: string | null,
  targetTile: GridPos | null,
  extraTile: GridPos | null = null,
  extraUnitId: string | null = null,
): { ok: boolean; error?: string } {
  const vs = viewState();
  if (!vs.hand.includes(cardId)) {
    refuseConsumedAction('NOT IN HAND - THE RITE IS UNCAST');
    return { ok: false, error: 'not-in-hand' };
  }
  const card = cardDef(cardId);
  if (vs.energy < riteCost(vs, card)) {
    refuseConsumedAction('NOT ENOUGH ENERGY');
    return { ok: false, error: 'energy' };
  }
  if (healCastDoesNothing(vs, card)) {
    refuseConsumedAction(INTEGRITY_WHOLE_MESSAGE);
    refreshHud();
    return { ok: false, error: 'full-integrity' };
  }
  const result = castRite(vs, cardId, targetUnitId, targetTile, Math.random, extraTile, extraUnitId);
  if (result.state === vs) {
    const targetGrid = targetTile
      ?? (targetUnitId ? vs.enemies.find((e) => e.id === targetUnitId)?.pos ?? null : null);
    refuseConsumedAction(
      sanctifiedBlastRefusal(vs, cardId, targetGrid)
        ?? sanctifyRefusal(vs, cardId, targetTile)
        ?? castHint(cardId),
    );
    refreshHud();
    return { ok: false, error: 'no-target' };
  }
  if (result.state.stance === 'lumen') {
    const enemy = targetUnitId ? result.state.enemies.find((e) => e.id === targetUnitId) : undefined;
    const center = targetTile ?? enemy?.pos ?? null;
    if (center) {
      for (const tile of tilesWithin(center, 1)) reveal(tile);
    }
  }
  replaceState(result.state);
  presenter.snapFacing(result.state.player.facing);
  selectedSlot = null;
  refreshHud();
  messages.clearOverride();
  emitTutorial('cast');
  appendRunLog(castLogLine(card, result.events, vs));
  applyPartsDeltas(result.events);
  const effect = card.effect;
  const arcHit = effect.kind === 'damage' && effect.shape === 'arc1'
    ? result.events.some((e) => e.type === 'attack')
    : false;
  if (effect.kind === 'damage' && effect.shape === 'arc1' && !arcHit) {
    say('The lash finds no target');
  }
  const arcMiss = effect.kind === 'damage' && effect.shape === 'arc1' && !arcHit;
  const projectileCast = effect.kind === 'damage' && effect.shape === 'single' && effect.los;
  const cue = castCueForCard(effect);
  if (cue !== null && !arcMiss && !projectileCast) audio.play(cue);
  const opts = projectileCast
    ? { projectile: true }
    : effect.kind === 'damage' && effect.shape === 'arc1'
      ? { ring: arcHit }
      : { priestGlowColor: BRASS };
  presenter.notifyPriestCast();
  playerActionPlaying = true;
  presenter.play(result.events, result.state, opts, () => {
    playerActionPlaying = false;
    afterAction();
  });
  return { ok: true };
}

function enemySpriteGridAt(canvasX: number, canvasY: number): GridPos | null {
  const vs = viewState();
  const hits: SpriteHit[] = [];
  for (const enemy of vs.enemies) {
    if (enemy.hp <= 0) continue;
    const typeId = enemy.typeId as EnemyTypeId;
    const foot = tileFoot(vs.board, enemy.pos, ENEMY_TYPES[typeId].footOffset);
    const sp = screenPoint(foot.x, foot.y);
    hits.push({ pos: enemy.pos, foot: sp, band: enemyHitRect(typeId, sp.x, sp.y) });
  }
  return spriteBodyGridAt({ x: canvasX, y: canvasY }, hits);
}

function legalSpriteGrid(spriteGrid: GridPos | null, cardId: string): GridPos | null {
  if (spriteGrid === null) return null;
  const targeting = castTargeting(viewState(), cardId);
  const legal = new Set([...targeting.tiles, ...targeting.enemies]);
  return legal.has(tileKey(spriteGrid.x, spriteGrid.y)) ? spriteGrid : null;
}

function castClickGrid(g: GridPos, spriteGrid: GridPos | null, cardId: string): GridPos {
  const occupied = viewState().enemies.some(
    (enemy) => enemy.hp > 0 && enemy.pos.x === g.x && enemy.pos.y === g.y,
  );
  if (occupied) return g;
  return legalSpriteGrid(spriteGrid, cardId) ?? g;
}

function isAreaStrike(card: CardDef): boolean {
  return cardEffects(card).some(
    (effect) => effect.kind === 'damage' && effect.shape !== 'single',
  );
}

type StageClickDecision =
  | { kind: 'unit'; unitId: string }
  | { kind: 'tile'; tile: GridPos; unitId: string | null }
  | { kind: 'empty'; unitId: string | null }
  | { kind: 'reject' };

function stageClickDecision(
  vs: CombatState,
  cardId: string,
  g: GridPos,
  stage: number,
): StageClickDecision {
  const targets = castStageTargeting(vs, cardId, stage);
  const key = tileKey(g.x, g.y);
  const enemy = vs.enemies.find((e) => e.hp > 0 && e.pos.x === g.x && e.pos.y === g.y);
  if (enemy && targets.enemies.has(key)) return { kind: 'unit', unitId: enemy.id };
  if (targets.tiles.has(key)) return { kind: 'tile', tile: g, unitId: enemy?.id ?? null };
  if (targets.tiles.size === 0 && targets.enemies.size === 0) {
    if (enemy && isAreaStrike(cardDef(cardId)) && !castTargeting(vs, cardId).enemies.has(key)) {
      return { kind: 'reject' };
    }
    return { kind: 'empty', unitId: isAreaStrike(cardDef(cardId)) ? enemy?.id ?? null : null };
  }
  return { kind: 'reject' };
}

function applyStageClick(
  action: Extract<PendingAction, { kind: 'cast' }>,
  stage: number,
  decision: StageClickDecision,
): boolean {
  if (decision.kind === 'unit') {
    pending = stage === 0
      ? { ...action, targetUnitId: decision.unitId }
      : { ...action, extraUnitId: decision.unitId };
    return true;
  }
  if (decision.kind === 'tile') {
    const other = stage === 0 ? action.extraTile : action.targetTile;
    if (other && other.x === decision.tile.x && other.y === decision.tile.y) return false;
    pending = stage === 0
      ? { ...action, targetTile: decision.tile, targetUnitId: decision.unitId }
      : { ...action, extraTile: { ...decision.tile }, extraUnitId: decision.unitId };
    return true;
  }
  if (decision.kind === 'empty') {
    pending = stage === 0
      ? { ...action, targetUnitId: decision.unitId, targetTile: null }
      : { ...action, extraUnitId: decision.unitId, extraTile: null };
    return true;
  }
  return false;
}

function refuseCast(vs: CombatState, cardId: string): void {
  invalidCast(castHint(cardId));
}

function sanctifiedBlastRefusal(
  vs: CombatState,
  cardId: string,
  target: GridPos | null,
): string | null {
  const card = cardDef(cardId);
  if (card.effect.kind !== 'sanctifiedStrike') return null;
  if (target !== null) {
    const key = tileKey(target.x, target.y);
    const enemyOnTile = vs.enemies.some(
      (e) => e.hp > 0 && e.pos.x === target.x && e.pos.y === target.y,
    );
    if (enemyOnTile && !castTargeting(vs, cardId).enemies.has(key)) return castHint(cardId);
  }
  return sanctifiedStrikeDamage(vs, card) > 0
    ? null
    : 'NO SANCTIFIED GROUND TO FEED THE BLAST';
}

function sanctifyRefusal(
  vs: CombatState,
  cardId: string,
  targetTile: GridPos | null,
): string | null {
  const effect = cardDef(cardId).effect;
  if (effect.kind !== 'sanctify' || effect.shape !== 'tile' || targetTile === null) return null;
  if (chebyshev(vs.player.pos, targetTile) > castRange(vs, effect.range)) return null;
  if (isBlocked(vs.board, targetTile.x, targetTile.y)) return null;
  return vs.sanctified.includes(tileKey(targetTile.x, targetTile.y))
    ? 'THE GROUND IS ALREADY SANCTIFIED'
    : null;
}

function attemptCast(slot: number, cardId: string, g: GridPos): void {
  fightFrameMinFootY = null;
  const vs = viewState();
  if (vs.energy < riteCost(vs, cardDef(cardId))) {
    invalidCast('NOT ENOUGH ENERGY');
    return;
  }
  const blastRefusal = sanctifiedBlastRefusal(vs, cardId, g);
  if (blastRefusal !== null) {
    invalidCast(blastRefusal);
    return;
  }
  const action = pending?.kind === 'cast' && pending.cardId === cardId ? pending : null;
  if (action) {
    const stage = nextCastStage(action, cardDef(cardId));
    if (stage === null) {
      refuseCast(vs, cardId);
      return;
    }
    const decision = stageClickDecision(vs, cardId, g, stage);
    if (applyStageClick(action, stage, decision)) {
      refreshPendingUi();
      return;
    }
    refuseCast(vs, cardId);
    return;
  }
  const decision = stageClickDecision(vs, cardId, g, 0);
  if (decision.kind === 'unit') {
    stageCast(slot, cardId, decision.unitId, null);
    return;
  }
  if (decision.kind === 'tile') {
    stageCast(slot, cardId, decision.unitId, decision.tile);
    return;
  }
  if (decision.kind === 'empty') {
    stageCast(slot, cardId, decision.unitId, null);
    return;
  }
  refuseCast(vs, cardId);
}

const BOARD_DOUBLE_CLICK_MS = 500;
const BOARD_DOUBLE_CLICK_SLOP_PX = 6;
let walkPress: { x: number; y: number; at: number } | null = null;

function repeatsWalkPress(e: PointerEvent, at: number): boolean {
  return walkPress !== null
    && at - walkPress.at <= BOARD_DOUBLE_CLICK_MS
    && Math.hypot(e.clientX - walkPress.x, e.clientY - walkPress.y) <= BOARD_DOUBLE_CLICK_SLOP_PX;
}

function canStageMove(g: GridPos): boolean {
  const path = computePaths(viewState()).get(tileKey(g.x, g.y));
  return path !== undefined && path.length <= viewState().energy;
}

function handleBoardPress(e: PointerEvent) {
  if (performance.now() < boardCloseGraceUntil) return;
  if (menuCloseLeak(e.clientX, e.clientY)) return;
  presenter.skipPan();
  const rect = canvas.getBoundingClientRect();
  const g = toGrid(boardPoint(e.clientX - rect.left, e.clientY - rect.top));
  if (game.mode === 'explore' || canLeaveSanctum()) {
    if (!sanctumPanel.classList.contains('hidden')) return;
    if (presenter.busy
      || !overlay.classList.contains('hidden')
      || !rewardPanel.classList.contains('hidden')
      || !shrinePanel.classList.contains('hidden')
      || !startOverlay.classList.contains('hidden')
      || !optionsPanel.classList.contains('hidden')) return;
    const at = Date.now();
    if (repeatsWalkPress(e, at)) return;
    explorePaths = computeExplorePaths();
    const path = explorePaths.get(tileKey(g.x, g.y));
    if (path) {
      walkPress = { x: e.clientX, y: e.clientY, at };
      beginExploreMove(path);
      return;
    }
    rejectedClicks = pushRejectedTile(rejectedClicks, g);
    flashError('NO PATH - THE WAY IS SEALED');
    return;
  }
  if (!canAct()) {
    if (presenter.busy) flashError(WAIT_BUSY_MESSAGE);
    else if (!startOverlay.classList.contains('hidden')) flashError(RESUME_GATE_MESSAGE);
    return;
  }
  const stagedSlot = selectedSlot;
  const stagedId = stagedSlot !== null ? viewState().hand[stagedSlot] : undefined;
  const armedOnly = stagedSlot !== null && stagedId !== undefined && pending === null;
  const route = routeClick(
    pending,
    stagedSlot !== null && stagedId !== undefined,
    awaitingSecondPlacement(),
  );
  let droppedToMove = false;
  if (route === 'attempt-cast' && stagedSlot !== null && stagedId !== undefined) {
    const spriteGrid = enemySpriteGridAt(
      e.clientX - rect.left,
      e.clientY - rect.top,
    );
    const clickGrid = castClickGrid(g, spriteGrid, stagedId);
    let fallsToMove = false;
    if (armedOnly) {
      const decision = stageClickDecision(viewState(), stagedId, clickGrid, 0);
      fallsToMove = (decision.kind === 'reject'
          || (decision.kind === 'empty' && decision.unitId === null))
        && spriteGrid === null
        && !tileOccupied(clickGrid);
      if (fallsToMove && canStageMove(clickGrid)) {
        droppedToMove = true;
        selectedSlot = null;
        refreshHud();
      }
    }
    if (selectedSlot !== null && !droppedToMove) {
      attemptCast(stagedSlot, stagedId, clickGrid);
      return;
    }
  }
  if (route !== 'retarget-move' && !armedOnly) return;
  paths = computePaths(viewState());
  const path = paths.get(tileKey(g.x, g.y));
  if (!path) {
    rejectedClicks = pushRejectedTile(rejectedClicks, g);
    flashError(tileOccupied(g) ? 'THE TILE IS OCCUPIED' : 'NO PATH - THE WAY IS SEALED');
    return;
  }
  if (path.length > viewState().energy) {
    invalidCast('NOT ENOUGH ENERGY');
    return;
  }
  stageMove(path);
  if (droppedToMove) flashError('NO TARGET THERE - MOVE STAGED');
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  beginPinchPointer(e);
  panPress = { id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY };
  panGesture = false;
});

canvas.addEventListener('wheel', (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const next = zoomAfterWheel(boardZoom, e.deltaY);
  if (next === boardZoom) return;
  zoomFocal.x = e.clientX - rect.left;
  zoomFocal.y = e.clientY - rect.top;
  boardZoom = next;
}, { passive: false });

const pinchTouches = new Map<number, Point>();
let pinchStartDist = 0;
let pinchStartZoom = MIN_ZOOM;

function pinchDistance(): number {
  const [a, b] = [...pinchTouches.values()];
  return Math.hypot(a!.x - b!.x, a!.y - b!.y);
}

function pinchMidpoint(): Point {
  const [a, b] = [...pinchTouches.values()];
  return { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 };
}

function beginPinchPointer(e: PointerEvent): void {
  if (e.pointerType !== 'touch') return;
  const rect = canvas.getBoundingClientRect();
  pinchTouches.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top });
  if (pinchTouches.size !== 2) return;
  panPress = null;
  panGesture = true;
  pinchStartDist = pinchDistance();
  pinchStartZoom = boardZoom;
  Object.assign(zoomFocal, pinchMidpoint());
}

function updatePinchPointer(e: PointerEvent): void {
  if (!pinchTouches.has(e.pointerId)) return;
  const rect = canvas.getBoundingClientRect();
  pinchTouches.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top });
  if (pinchTouches.size !== 2 || pinchStartDist === 0) return;
  boardZoom = clampZoom(pinchStartZoom * (pinchDistance() / pinchStartDist));
  Object.assign(zoomFocal, pinchMidpoint());
}

function endPinchPointer(e: PointerEvent): void {
  if (!pinchTouches.delete(e.pointerId)) return;
  if (pinchTouches.size < 2) {
    pinchTouches.clear();
    panGesture = false;
  }
}

window.addEventListener('pointermove', (e) => {
  updatePinchPointer(e);
});

window.addEventListener('pointerup', endPinchPointer);
window.addEventListener('pointercancel', endPinchPointer);

window.addEventListener('pointermove', (e) => {
  if (!panPress || e.pointerId !== panPress.id) return;
  const dx = e.clientX - panPress.startX;
  const dy = e.clientY - panPress.startY;
  if (!panGesture && Math.hypot(dx, dy) < PAN_DRAG_THRESHOLD_PX) return;
  panGesture = true;
  panOffset.x += e.clientX - panPress.lastX;
  panOffset.y += e.clientY - panPress.lastY;
  panPress.lastX = e.clientX;
  panPress.lastY = e.clientY;
});

window.addEventListener('pointerup', (e) => {
  if (!panPress || e.pointerId !== panPress.id) return;
  panPress = null;
  if (panGesture) {
    panGesture = false;
    return;
  }
  handleBoardPress(e);
});

window.addEventListener('pointercancel', () => {
  panPress = null;
  panGesture = false;
});

let hoverGrid: GridPos | null = null;
let tilePopKey: string | null = null;

function updateTileGlossaryPop(screenX: number, screenY: number): void {
  const line = hoverGrid === null ? null : tileStatusLine(hoverGrid.x, hoverGrid.y);
  const key = line === null || hoverGrid === null ? null : `${hoverGrid.x},${hoverGrid.y}`;
  if (key !== tilePopKey) {
    tilePopKey = key;
    if (line === null) hideGlossaryPop();
    else showGlossaryPop(null, line, screenX, screenY);
    return;
  }
  if (key !== null) moveGlossaryPop(screenX, screenY);
}

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const bp = boardPoint(e.clientX - rect.left, e.clientY - rect.top);
  hoverGrid = toGrid(bp);
  updateTileGlossaryPop(e.clientX, e.clientY);
});

canvas.addEventListener('pointerleave', () => {
  hoverGrid = null;
  tilePopKey = null;
  hideGlossaryPop();
});

function handSelectBlocked(): boolean {
  if (!canAct()) {
    if (!startOverlay.classList.contains('hidden')) flashError(RESUME_GATE_MESSAGE);
    return true;
  }
  return false;
}

function handActionBlocked(): boolean {
  if (handSelectBlocked()) return true;
  if (blocksNewAction(pending)) {
    flashError('CONFIRM OR CANCEL THE STAGED ACTION FIRST');
    return true;
  }
  return false;
}

function flashUnaffordableSelect(cardId: string): void {
  const vs = viewState();
  if (vs.energy >= riteCost(vs, cardDef(cardId))) return;
  flashError('NOT ENOUGH ENERGY');
}

const handHandlers: HandHandlers = {
  canBegin() {
    return canAct();
  },
  onLift(slot, cardId) {
    if (handSelectBlocked()) return;
    if (pending !== null) cancelPending();
    selectedSlot = slot;
    flashUnaffordableSelect(cardId);
    audio.play('servoClick');
  },
  onLand(slot, cardId) {
    if (pending?.kind === 'cast' && pending.cardId === cardId) return;
    if (selectedSlot === slot) {
      selectedSlot = null;
      refreshHud();
    }
  },
  onDrop(slot, cardId, canvasX, canvasY) {
    if (handActionBlocked()) return;
    const spriteGrid = enemySpriteGridAt(canvasX, canvasY);
    attemptCast(
      slot,
      cardId,
      castClickGrid(toGrid(boardPoint(canvasX, canvasY)), spriteGrid, cardId),
    );
  },
  onSelect(slot, cardId) {
    if (handSelectBlocked()) return;
    if (awaitingSecondPlacement()) {
      flashError('CONFIRM OR CANCEL THE STAGED ACTION FIRST');
      return;
    }
    if (pending !== null) cancelPending();
    const wasSelected = selectedSlot === slot;
    selectedSlot = wasSelected ? null : slot;
    if (!wasSelected) flashUnaffordableSelect(cardId);
    audio.play('servoClick');
    refreshHud();
  },
  onSelfCast(slot, cardId) {
    if (handActionBlocked() || !isSelfCast(cardDef(cardId))) return;
    attemptCast(slot, cardId, viewState().player.pos);
    if (pending?.kind === 'cast' && pending.cardId === cardId && !awaitingSecondPlacement()) {
      confirmPending();
    }
  },
  onLockedSelect() {
    if (handSelectBlocked()) return;
    flashError(SCRAMBLE_LOCK_MESSAGE);
  },
};

endTurnButton.addEventListener('click', () => requestEndTurn());

threatButton.addEventListener('click', () => {
  showThreat = !threatShown();
  refreshThreatButton();
});

confirmButton.addEventListener('click', () => confirmPending());
cancelButton.addEventListener('click', () => cancelPending());

function chargePlaybackEvents(events: readonly CombatEvent[]): CombatEvent[] {
  return events.map((event) =>
    event.type === 'chargeStrike'
      ? { type: 'damage', unitId: event.targetUnitId, amount: event.amount, killed: event.killed }
      : event,
  );
}

const chargeTargetPos = new Map<string, GridPos>();
let chargeFloaters: FloaterView[] = [];

function chargeTargetTiles(vs: CombatState): Set<string> {
  const tiles = new Set<string>();
  for (const charge of vs.pendingCharges) {
    const enemy = vs.enemies.find((e) => e.id === charge.targetUnitId && e.hp > 0);
    if (!enemy) continue;
    tiles.add(tileKey(enemy.pos.x, enemy.pos.y));
    chargeTargetPos.set(charge.targetUnitId, { ...enemy.pos });
  }
  if (vs.pendingCharges.length === 0) chargeTargetPos.clear();
  return tiles;
}

function playChargeFizzles(events: readonly CombatEvent[]): void {
  for (const event of events) {
    if (event.type !== 'chargeFizzle') continue;
    const pos = chargeTargetPos.get(event.targetUnitId);
    if (!pos) continue;
    const s = toScreen(pos);
    chargeFloaters.push({
      pos: { x: s.x, y: s.y - FIZZLE_FLOAT_LIFT },
      text: 'FIZZLE',
      color: ASH_GRAY,
      outline: NEAR_BLACK,
      age: 0,
    });
  }
}

function beginPlayerTurnHand(): void {
  queuedEndTurn.clear();
  const drawn = drawCards(viewState(), runRng);
  const locked = scrambleHand(drawn, runRng);
  replaceState(locked);
  audio.play('cardDraw');
  if (locked.pendingTelegraph?.escapable === false) messages.setBase(NO_ESCAPE_MESSAGE);
  turnStartDraws.settleDrawn(locked.turnCount);
  if (game.activeFight && stormRearms(game.run.floorModifier, viewState().turnCount)) {
    game.consoleIntel = true;
    game.scanArmed = false;
  }
  refreshHud();
}

function requestEndTurn(): void {
  if (canAct()) {
    queuedEndTurn.click(endTurnAction, true, false);
    return;
  }
  if (presenter.busy && game.mode === 'combat' && viewState().turn === 'player'
    && startOverlay.classList.contains('hidden')) {
    if (playerActionPlaying) {
      queuedEndTurn.click(endTurnAction, false, true);
    }
    flashError(WAIT_BUSY_MESSAGE);
    return;
  }
  endTurnAction();
}

function endTurnAction(): void {
  if (!canAct()) {
    if (!startOverlay.classList.contains('hidden')) flashError(RESUME_GATE_MESSAGE);
    return;
  }
  cancelPending();
  emitTutorial('end-turn');
  selectedSlot = null;
  messages.setBase('');
  const ended = endPlayerTurn(viewState(), runRng);
  replaceState(ended.state);
  setIntegrity(ended.state.player.hp, playerMaxHp(ended.state), ended.state.player.armor);
  paths = new Map();
  if (ended.state.turn === 'lost') {
    applyPartsDeltas(ended.events);
    presenter.play(ended.events, ended.state, {}, () => {
      refreshHud();
      loseRun();
    });
    return;
  }
  const result = enemyTurn(ended.state, runRng, tutorialController !== null);
  const events = [...ended.events, ...result.events];
  applyPartsDeltas(events);
  if (!game.statusPrimerSeen
    && events.some((e) => e.type === 'status' && e.unitId === 'player')) {
    game.statusPrimerSeen = true;
    appendRunLog(MECHANIC_PRIMERS.status);
  }
  for (const event of events) {
    if (event.type === 'boardMutate') applyBoardMutation(result.state.board, event);
  }
  const sentinelLegions = result.events.some(
    (e) => e.type === 'reassemble'
      && result.state.enemies.some((f) => f.id === e.unitId && f.typeId === 'sentinel'),
  );
  if (sentinelLegions) {
    say('THE SENTINEL AWAKENS ITS LEGIONS');
    if (game.run.sentinelPhase2Survived !== true) {
      game.run = { ...game.run, sentinelPhase2Survived: true };
      persistCodex();
    }
  }
  audio.cueBossRoar(sentinelLegions);
  if (events.some((e) => e.type === 'telegraph')) audio.play('telegraphPulse');
  const corruptedTick = result.state.player.statuses.some((s) => s.id === 'corrupted')
    && events.some((e) => e.type === 'damage' && e.unitId === 'player' && e.amount > 0);
  if (corruptedTick) audio.play('statusTick');
  if (
    result.events.some(
      (e) => e.type === 'reassemble'
        && result.state.enemies.some((f) => f.id === e.unitId && f.typeId === 'congregation-core'),
    )
  ) {
    say(CRANZ_SINGS);
    appendRunLog(CRANZ_LOG_LINE);
  }
  enemyPhasePlaying = true;
  playerActionPlaying = false;
  messages.setPhase('THE TOMB ANSWERS - ENEMY TURN');
  audio.play('sealStamp');
  replaceState(result.state);
  setIntegrity(result.state.player.hp, playerMaxHp(result.state), result.state.player.armor);
  audio.cueLowIntegrity(result.state.player.hp / playerMaxHp(result.state));
  presenter.play(chargePlaybackEvents(events), result.state, {}, () => {
    playChargeFizzles(events);
    enemyPhasePlaying = false;
    messages.setPhase(null);
    const cur = viewState();
    if (cur.turn !== 'player' || cur.player.hp <= 0) {
      afterAction();
      return;
    }
    beginPlayerTurnHand();
  });
}

function enterIsClaimed(): boolean {
  if (game.mode !== 'combat') return false;
  if (presenter.busy || pending !== null) return true;
  const slot = selectedSlot;
  if (slot === null) return false;
  const cardId = viewState().hand[slot];
  return cardId !== undefined && isSelfCast(cardDef(cardId));
}

window.addEventListener('keydown', (e) => {
  presenter.skipPan();
  const codexOpen = !codexPanel.classList.contains('hidden');
  const historyOpen = !historyPanel.classList.contains('hidden');
  const modifiersOpen = !modifierPanel.classList.contains('hidden');
  if (e.key === 'Escape') {
    if (modifiersOpen) {
      closeModifierPanel();
      return;
    }
    if (historyOpen) {
      closeHistory();
      return;
    }
    if (codexOpen) {
      closeCodex();
      return;
    }
    if (!tutorialConfirmPanel.classList.contains('hidden')) {
      if (menuGateClickRaced(null)) return;
      armMenuGate();
      tutorialConfirmPanel.classList.add('hidden');
      optionsPanel.classList.remove('hidden');
      return;
    }
    if (!optionsPanel.classList.contains('hidden')) {
      optionsPanel.classList.add('hidden');
      return;
    }
    if (escapeBlockingOverlay()) return;
    cancelPending();
  } else if (codexOpen) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      codexSelected = nextCodexSelection(codexSelected, 1);
      renderCodex();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      codexSelected = nextCodexSelection(codexSelected, -1);
      renderCodex();
    }
  } else if (e.key === 'Enter' && enterIsClaimed()) {
    e.preventDefault();
    confirmPending();
  }
});

function escapeBlockingOverlay(): boolean {
  if (!deckViewerPanel.classList.contains('hidden')) {
    closeDeckViewer();
    return true;
  }
  if (!charterOverlay.classList.contains('hidden')) {
    if (crusadeOffer !== null && performance.now() - crusadeOfferedAt < PANEL_INPUT_GRACE_MS) {
      return true;
    }
    if (menuGateClickRaced(null)) return true;
    armMenuGate();
    if (crusadeOffer !== null) {
      declineCrusadeOffer();
      return true;
    }
    acknowledgeCharter();
    return true;
  }
  if (!newGameOverlay.classList.contains('hidden')) {
    if (menuGateClickRaced(null)) return true;
    declineNewGame();
    return true;
  }
  if (!startOverlay.classList.contains('hidden')) return true;
  if (tutorialController !== null) {
    const lesson = tutorialController.currentLesson();
    if (lesson !== null) {
      if (lesson.advance.kind === 'continue') tutorialController.continueLesson();
      else cancelPending();
      return true;
    }
  }
  if (!shrinePanel.classList.contains('hidden')) {
    closeShrine();
    return true;
  }
  if (!sanctumPanel.classList.contains('hidden')) {
    leaveSanctum();
    return true;
  }
  if (!rewardPanel.classList.contains('hidden')) {
    declineReward();
    return true;
  }
  if (!overlay.classList.contains('hidden')) {
    openNewGamePrompt();
    return true;
  }
  return openNewGamePrompt();
}

function runHasProgress(): boolean {
  return game.run.fightsWon > 0 || game.run.chambersCleared > 0 || game.floorNumber > 1;
}

function tutorialWouldDiscardRun(): boolean {
  return runAdopted
    && game.mode !== 'won'
    && game.mode !== 'lost'
    && tutorialController === null;
}

function openNewGamePrompt(): boolean {
  if (game.mode === 'combat' || game.mode === 'reward' || game.mode === 'sanctum') return false;
  if (game.mode === 'explore' && runHasProgress()) return false;
  if (runAdopted && game.mode !== 'won' && game.mode !== 'lost') return false;
  if (!startOverlay.classList.contains('hidden')) return false;
  if (loadHistory(localStorage).length > 0) {
    newGameActions.insertBefore(directDeploymentButton, beginTrainingButton);
  }
  newGameDeclineButton.textContent = game.mode === 'won' || game.mode === 'lost'
    ? 'BACK TO THE SUMMARY'
    : 'DECLINE';
  if (newGameOverlay.classList.contains('hidden')) {
    newGameTrainingNote.classList.toggle('hidden', !consumeTutorialPending(localStorage));
  }
  newGameOverlay.classList.remove('hidden');
  refreshCharterChrome();
  return true;
}

function menuGateRaced(): boolean {
  return performance.now() - menuGateArmedAt < MENU_INPUT_GRACE_MS;
}

function menuGateClickRaced(target: EventTarget | null): boolean {
  if (!menuGateRaced()) {
    if (messages.current() === MENU_GATE_HINT) messages.clearOverride();
    return false;
  }
  flashError(MENU_GATE_HINT);
  const button = target as HTMLElement | null;
  if (button?.classList) {
    button.classList.remove('gate-flash');
    void button.offsetWidth;
    button.classList.add('gate-flash');
  }
  return true;
}

function armMenuGate(): void {
  menuGateArmedAt = performance.now();
}

let menuClosePress: { x: number; y: number; at: number } | null = null;

function armMenuClosePress(at: { x: number; y: number } | null): void {
  menuClosePress = at === null ? null : { x: at.x, y: at.y, at: performance.now() };
}

function menuCloseLeak(x: number, y: number): boolean {
  if (menuClosePress === null) return false;
  if (performance.now() - menuClosePress.at > MENU_CLOSE_LEAK_MS) return false;
  return Math.hypot(x - menuClosePress.x, y - menuClosePress.y) <= 12;
}

function armBoardCloseGrace(): void {
  boardCloseGraceUntil = performance.now() + PANEL_INPUT_GRACE_MS;
}

beginTrainingButton.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  newGameOverlay.classList.add('hidden');
  refreshCharterChrome();
  runAdopted = true;
  startTutorial();
});

directDeploymentButton.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  newGameOverlay.classList.add('hidden');
  runAdopted = true;
  if (game.mode !== 'explore') newRun();
  else {
    hideMenuOverlays();
    closeCrusadeOffer();
    if (game.activeFight !== null) game.activeFight = null;
  }
  persistSnapshot();
  showCharter(CHARTER_TITLE, CHARTER_BODY);
  newGameOverlay.classList.toggle('hidden', charterOverlay.classList.contains('hidden'));
});

function declineNewGame(at: { x: number; y: number } | null = null): void {
  newGameOverlay.classList.add('hidden');
  armMenuClosePress(at);
  refreshCharterChrome();
  persistSave();
}

newGameDeclineButton.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  declineNewGame({ x: e.clientX, y: e.clientY });
});

function acknowledgeCharter(at: { x: number; y: number } | null = null): void {
  charterAcknowledged = true;
  charterOverlay.classList.add('hidden');
  armMenuClosePress(at);
  newGameOverlay.classList.add('hidden');
  if (crusadeOfferPending) showCrusadeOffer();
  else refreshCharterChrome();
}

charterAccept.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  armMenuGate();
  if (crusadeOffer !== null) {
    acceptCrusadeOffer();
    return;
  }
  acknowledgeCharter({ x: e.clientX, y: e.clientY });
});

crusadeDecline.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  armMenuGate();
  armMenuClosePress({ x: e.clientX, y: e.clientY });
  declineCrusadeOffer();
});

replayTutorialButton.addEventListener('click', () => {
  if (!tutorialConfirmPanel.classList.contains('hidden')) return;
  if (tutorialWouldDiscardRun()) {
    armMenuGate();
    optionsPanel.classList.add('hidden');
    tutorialConfirmPanel.classList.remove('hidden');
    return;
  }
  optionsPanel.classList.add('hidden');
  startTutorial();
});

tutorialConfirmAccept.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  armMenuGate();
  tutorialConfirmPanel.classList.add('hidden');
  optionsPanel.classList.add('hidden');
  startTutorial();
});

tutorialConfirmCancel.addEventListener('click', (e) => {
  if (menuGateClickRaced(e.target)) return;
  armMenuGate();
  tutorialConfirmPanel.classList.add('hidden');
  optionsPanel.classList.remove('hidden');
});

restartButton.addEventListener('click', () => {
  if (overlay.classList.contains('hidden')) return;
  openNewGamePrompt();
});

function disarmAbandon(): void {
  abandonArmed = false;
  abandonButton.textContent = 'NEW EXPEDITION';
  abandonButton.classList.remove('armed');
}

resumeButton.addEventListener('click', () => {
  if (!pendingResume) return;
  const fresh = readSaveOutcome(localStorage);
  const saved = fresh.kind === 'loaded' && fresh.save.lost !== true ? fresh.save : pendingResume;
  pendingResume = null;
  disarmAbandon();
  startOverlay.classList.add('hidden');
  messages.clearOverride();
  resumeRun(saved);
});

abandonButton.addEventListener('click', () => {
  if (pendingResume === null) {
    flashError(NOTHING_TO_ABANDON_MESSAGE);
    return;
  }
  if (!abandonArmed) {
    abandonArmed = true;
    abandonButton.textContent = 'NEW EXPEDITION - CLICK AGAIN TO BURY THE SLEEPING RUN';
    abandonButton.classList.add('armed');
    return;
  }
  disarmAbandon();
  clearSave(localStorage);
  clearTutorialPending(localStorage);
  newRun();
  openNewGamePrompt();
});

optionsToggle.addEventListener('click', () => {
  refreshOptionsControls();
  hideTip();
  optionsPanel.classList.remove('hidden');
  audio.play('optionsOpen');
});

optionsClose.addEventListener('click', () => {
  optionsPanel.classList.add('hidden');
});

function codexKills(): Partial<Record<EnemyTypeId, number>> {
  return addKillsByType(game.run.killsByType, viewState().killsByType);
}

function codexUnlockedNow(): Record<string, boolean> {
  const encountered = new Set([
    ...codexData.encountered,
    ...Object.keys(game.run.encounteredByType),
  ]);
  return codexUnlocked(new Set(codexData.killed), codexKills(), encountered);
}

function paintTerrainPortrait(id: TerrainSampleKind): void {
  const portrait = requireElement<HTMLCanvasElement>('terrain-portrait');
  const pctx = portrait.getContext('2d');
  if (!pctx) return;
  drawTerrainSample(pctx, id, portrait.width);
}

function paintCodexPortrait(id: EnemyTypeId, unlocked: boolean): void {
  const portrait = requireElement<HTMLCanvasElement>('codex-portrait');
  const pctx = portrait.getContext('2d');
  if (!pctx) return;
  drawEnemyPortrait(pctx, id, portrait.width, !unlocked);
}

function renderCodex(): void {
  if (codexMode === 'glossary') {
    const term = glossarySelected ?? GLOSSARY[0]!.term;
    renderGlossaryIndex(codexIndex, term, (selected) => {
      glossarySelected = selected;
      renderCodex();
    });
    setGlossaryDetail(
      [...GLOSSARY, ...DOCTRINE_DOCS].find((entry) => entry.term === term) ?? GLOSSARY[0]!,
    );
    return;
  }
  if (codexMode === 'terrain') {
    const id = terrainSelected ?? TERRAIN[0]!.id;
    renderTerrainIndex(codexIndex, id, (selected) => {
      terrainSelected = selected;
      renderCodex();
    });
    const entry = TERRAIN.find((candidate) => candidate.id === id) ?? TERRAIN[0]!;
    setTerrainDetail(entry);
    paintTerrainPortrait(entry.id as TerrainSampleKind);
    return;
  }
  const unlockedMap = codexUnlockedNow();
  renderCodexIndex(
    codexIndex,
    CODEX_ENTRIES.map((entry) => ({
      id: entry.id,
      name: ENEMY_TYPES[entry.id].name,
      unlocked: unlockedMap[entry.id] === true,
      selected: entry.id === codexSelected,
    })),
    selectCodexEntry,
  );
  const entry = CODEX_ENTRIES.find((candidate) => candidate.id === codexSelected);
  if (!entry) return;
  if (unlockedMap[entry.id] !== true) {
    setCodexDetail({
      unlocked: false,
      name: ENEMY_TYPES[entry.id].name,
      threat: threatLabel(entry.threat),
      stats: [],
      mechanics: [],
      note: null,
      phase2: null,
      tactic: null,
      lore: [],
    });
    paintCodexPortrait(entry.id, false);
    return;
  }
  const stats = codexStats(entry.id);
  const phase2Witnessed = entry.phase2 !== undefined && codexData.sentinelPhase2;
  setCodexDetail({
    unlocked: true,
    name: ENEMY_TYPES[entry.id].name,
    threat: threatLabel(entry.threat),
    stats: [
      ['INTEGRITY', String(stats.integrity)],
      ['DAMAGE', String(stats.damage)],
      ['MOVE', String(stats.move)],
      ['RANGE', String(stats.range)],
    ],
    mechanics: entry.mechanics,
    note: entry.note ?? null,
    phase2: phase2Witnessed ? entry.phase2! : null,
    tactic: entry.tactic,
    lore: entry.lore,
  });
  paintCodexPortrait(entry.id, unlockedMap[entry.id] === true);
}

function selectCodexEntry(id: string): void {
  codexSelected = id;
  renderCodex();
}

function appendModifierSection(title: string, lines: readonly string[]): void {
  const heading = document.createElement('p');
  heading.className = 'modifier-section-title';
  heading.textContent = title;
  modifierBody.appendChild(heading);
  for (const line of lines) {
    const entry = document.createElement('p');
    entry.className = 'modifier-section-line';
    entry.textContent = line;
    modifierBody.appendChild(entry);
  }
}

function openModifierPanel(): void {
  if (blockingOverlayId() !== null || presenter.busy) return;
  modifierBody.textContent = '';
  const modifier = game.run.floorModifier === null ? null : FLOOR_MODIFIERS[game.run.floorModifier];
  appendModifierSection(`FLOOR ${game.floorNumber} - ${modifier?.name ?? 'NO MODIFIER'}`, [
    modifier?.codexLine ?? 'This floor carries no modifier.',
  ]);
  const crusade = game.run.crusade === null ? null : CRUSADES[game.run.crusade];
  appendModifierSection(
    crusade === null ? 'NO CRUSADE SWORN' : `SWORN CRUSADE - ${crusade.name}`,
    crusade === null ? ['No crusade is sworn on this run.'] : [...crusade.drawback, ...crusade.payoff],
  );
  hideTip();
  modifierPanel.classList.remove('hidden');
}

function closeModifierPanel(): void {
  modifierPanel.classList.add('hidden');
}

function openCodex(): void {
  if (codexSelected === null) {
    const unlockedMap = codexUnlockedNow();
    codexSelected =
      CODEX_ENTRIES.find((entry) => unlockedMap[entry.id] === true)?.id ?? CODEX_ENTRIES[0]!.id;
  }
  renderCodex();
  hideTip();
  codexPanel.classList.remove('hidden');
  audio.play('codexOpen');
}

function openCodexAt(entryId: string): void {
  terrainSelected = entryId;
  setCodexMode('terrain');
  hideTip();
  codexPanel.classList.remove('hidden');
  audio.play('codexOpen');
}

function closeCodex(): void {
  codexPanel.classList.add('hidden');
}

codexToggle.addEventListener('click', () => {
  if (codexPanel.classList.contains('hidden')) openCodex();
  else closeCodex();
});

const codexTabBestiary = requireElement<HTMLButtonElement>('codex-tab-bestiary');
const codexTabGlossary = requireElement<HTMLButtonElement>('codex-tab-glossary');
const codexTabTerrain = requireElement<HTMLButtonElement>('codex-tab-terrain');

function setCodexMode(mode: 'bestiary' | 'glossary' | 'terrain'): void {
  codexMode = mode;
  codexTabBestiary.classList.toggle('selected', mode === 'bestiary');
  codexTabGlossary.classList.toggle('selected', mode === 'glossary');
  codexTabTerrain.classList.toggle('selected', mode === 'terrain');
  if (mode === 'glossary' && glossarySelected === null) {
    glossarySelected = GLOSSARY[0]!.term;
  }
  if (mode === 'terrain' && terrainSelected === null) {
    terrainSelected = TERRAIN[0]!.id;
  }
  renderCodex();
}

codexTabBestiary.addEventListener('click', () => setCodexMode('bestiary'));
codexTabGlossary.addEventListener('click', () => setCodexMode('glossary'));
codexTabTerrain.addEventListener('click', () => setCodexMode('terrain'));

document.addEventListener('pointerdown', (ev) => {
  if (codexPanel.classList.contains('hidden')) return;
  const target = ev.target as Node | null;
  if (target && (codexBox.contains(target) || codexToggle.contains(target))) return;
  closeCodex();
});

const hudCollapse = requireElement<HTMLButtonElement>('hud-collapse');

function setPanelsCollapsed(collapsed: boolean): void {
  document.body.classList.toggle('panels-hidden', collapsed);
  hudCollapse.setAttribute('aria-expanded', String(!collapsed));
  hudCollapse.setAttribute('aria-label', collapsed ? 'SHOW PANELS' : 'HIDE PANELS');
}

hudCollapse.addEventListener('click', () => {
  const collapsed = !document.body.classList.contains('panels-hidden');
  setPanelsCollapsed(collapsed);
  resize();
  if (!collapsed) requestAnimationFrame(() => refitHandCards());
});

codexClose.addEventListener('click', closeCodex);

modifierInfo.addEventListener('click', () => {
  if (modifierPanel.classList.contains('hidden')) openModifierPanel();
  else closeModifierPanel();
});
modifierClose.addEventListener('click', closeModifierPanel);

document.addEventListener('pointerdown', (ev) => {
  if (modifierPanel.classList.contains('hidden')) return;
  const target = ev.target as Node | null;
  if (target && (modifierBox.contains(target) || modifierInfo.contains(target))) return;
  closeModifierPanel();
});

const HISTORY_MONTHS = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];

function historyDateLabel(finishedAt: number): string {
  const ended = new Date(finishedAt);
  return `${HISTORY_MONTHS[ended.getMonth()]} ${String(ended.getDate()).padStart(2, '0')}`;
}

function tallyLabel(value: number, singular: string, plural: string): string {
  return `${value} ${value === 1 ? singular : plural}`;
}

function crusadeLabel(crusade: CrusadeId | null): string {
  return crusade === null ? 'NO CRUSADE' : CRUSADES[crusade].name;
}

function historyRow(entry: HistoryEntry): string {
  const outcome = `<span class="history-outcome${entry.won ? ' won' : ''}">${entry.won ? 'WIN' : 'LOSS'}</span>`;
  const date = `<span class="history-date">${historyDateLabel(entry.finishedAt)}</span>`;
  const tallies = [
    tallyLabel(entry.floorsCleared, 'FLOOR', 'FLOORS'),
    tallyLabel(entry.chambersCleared, 'CHAMBER', 'CHAMBERS'),
    tallyLabel(entry.kills, 'KILL', 'KILLS'),
    tallyLabel(entry.turns, 'TURN', 'TURNS'),
    tallyLabel(entry.deckSize, 'CARD', 'CARDS'),
    tallyLabel(entry.hp, 'HP', 'HP'),
    tallyLabel(entry.score, 'DATA-CRAN', 'DATA-CRANZ'),
    crusadeLabel(entry.crusade),
  ]
    .map((tally) => `<span>${tally}</span>`)
    .join('');
  return `<div class="history-row">${outcome}${tallies}${date}</div>`;
}

function renderHistory(): void {
  const entries = loadHistory(localStorage);
  historyRows.innerHTML = entries.length === 0
    ? '<p class="history-empty">NO RUNS ARCHIVED YET</p>'
    : entries.map(historyRow).join('');
}

function openHistory(): void {
  renderHistory();
  hideTip();
  historyPanel.classList.remove('hidden');
}

function closeHistory(): void {
  historyPanel.classList.add('hidden');
}

historyToggle.addEventListener('click', openHistory);
optionsArchiveButton.addEventListener('click', openHistory);
historyClose.addEventListener('click', closeHistory);

const partsHud = document.createElement('span');
partsHud.id = 'parts-hud';
const stanceChip = document.createElement('span');
stanceChip.id = 'stance-chip';
const overwatchChip = document.createElement('span');
overwatchChip.id = 'overwatch-chip';
const bossPlate = document.createElement('span');
bossPlate.id = 'boss-plate';
const priestStatus = document.createElement('span');
priestStatus.id = 'priest-status';
{
  requireElement('rail-west').insertBefore(partsHud, document.getElementById('codex-toggle'));
  requireElement('top-unit').appendChild(bossPlate);
  requireElement('integrity').after(priestStatus);
  requireElement('energy').after(stanceChip, overwatchChip);
}
requireElement('integrity').title = "INTEGRITY - THE PRIEST'S HULL. AT ZERO THE RUN ENDS.";
partsHud.title = 'PARTS - TOMB SALVAGE. SPENT AT THE SHRINE AND THE CONCLAVE.';

const RUN_LOG_CAP = 14;

function appendRunLog(line: string): void {
  const host = document.getElementById('log-entries');
  if (!host) return;
  const slot = floorEntrySlot(
    Array.from(host.children, (child) => child.textContent ?? ''),
    line,
  );
  if (slot === null) return;
  const entry = document.createElement('p');
  entry.className = 'log-line';
  entry.textContent = line;
  host.insertBefore(entry, host.children[slot] ?? null);
  const excess = host.children.length - RUN_LOG_CAP;
  for (let removed = 0; removed < excess; removed++) {
    host.removeChild(host.lastChild!);
  }
  for (const child of host.children) {
    child.classList.toggle('newest', child === host.firstChild);
  }
}

function logFloorEntry(): void {
  appendRunLog(game.floorNumber === 1 ? 'You enter Floor 1.' : `You descend to Floor ${game.floorNumber}.`);
}

function refreshPartsHud(): void {
  partsHud.innerHTML = `<span class="label">PARTS</span> ${game.run.parts}`;
  if (shopVisit !== null && !rewardPanel.classList.contains('hidden')) renderGenetor();
}

function armorTurns(absorbed: number | undefined): string {
  return absorbed === undefined || absorbed <= 0 ? '' : `, armor turns ${absorbed}`;
}

interface TookEvent {
  absorbed?: number;
  nominal?: number;
  rust?: number;
  memento?: number;
}

function logFighterName(fighter: Fighter): string {
  const [name = fighterName(fighter), ...affixes] = fighterName(fighter).split(' - ');
  return affixes.length === 0 ? name : `${name} (${affixes.map((affix) => affix.toLowerCase()).join(', ')})`;
}

function sentenceCaseSource(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

function enemyById(id: string | undefined): Fighter | undefined {
  return id === undefined ? undefined : viewState().enemies.find((e) => e.id === id);
}

function damageSourceSubject(sourceId: string | undefined): string {
  if (sourceId === 'corrupted') return 'Corruption';
  const source = enemyById(sourceId);
  if (source) return `The ${logFighterName(source)}`;
  return 'The tomb';
}

function veilMirrorLine(nominal: number, attackerId: string | undefined): string {
  const attacker = enemyById(attackerId);
  const target = attacker ? `the ${logFighterName(attacker)}` : attackerId === 'player' ? 'you' : 'the tomb';
  return `The veil turns ${nominal} damage back on ${target}.`;
}

function tookLine(dealt: number, subject: string, event: TookEvent, verb = 'strikes'): string {
  const of = event.nominal !== undefined && (event.nominal > dealt || (event.memento ?? 0) > 0)
    ? ` of ${event.nominal}`
    : '';
  const clauses: string[] = [];
  if ((event.rust ?? 0) > 0) clauses.push(`rust takes ${event.rust}`);
  if ((event.memento ?? 0) > 1) clauses.push(`memento x${event.memento}`);
  if ((event.absorbed ?? 0) > 0) clauses.push(`armor turns ${event.absorbed}`);
  const suffix = clauses.length > 0 ? `, ${clauses.join(', ')}` : '';
  return `${subject} ${verb} you for ${dealt}${of}${suffix}.`;
}

function applyPartsDeltas(events: readonly CombatEvent[]): void {
  let delta = 0;
  for (const event of events) {
    if (event.type === 'parts') {
      delta += event.amount;
      appendRunLog(`You reclaim ${tallyLabel(event.amount, 'part', 'parts')}.`);
      continue;
    }
    if (event.type === 'attack' && event.mirrored === true) {
      appendRunLog(veilMirrorLine(event.nominal ?? 0, event.attackerId));
      continue;
    }
    if (event.type === 'damage' && event.mirrored === true) {
      appendRunLog(veilMirrorLine(event.nominal ?? 0, event.sourceId));
      continue;
    }
    if (event.type === 'attack' && event.targetId === 'player'
      && (event.damage > 0 || (event.absorbed ?? 0) > 0)) {
      const attacker = enemyById(event.attackerId);
      const who = attacker ? `The ${logFighterName(attacker)}` : 'The tomb';
      appendRunLog(tookLine(event.damage, who, event));
    }
    if (event.type === 'attack' && event.targetId !== 'player' && event.strike !== undefined) {
      const target = enemyById(event.targetId);
      if (target) {
        const name = logFighterName(target);
        const armor = armorTurns(event.absorbed);
        if (event.strike === 'lash') appendRunLog(`Your dendrite lashes the ${name} for ${event.damage}${armor}.`);
        else if (event.strike === 'overwatch') appendRunLog(`Your overwatch strikes the ${name} for ${event.damage}${armor}.`);
        else appendRunLog(`Your turret strikes the ${name} for ${event.damage}${armor}.`);
      }
    }
    if (event.type === 'damage' && event.unitId === 'player' && event.amount > 0) {
      const verb = event.sourceId === 'hazard' ? 'burns' : 'strikes';
      appendRunLog(tookLine(event.amount, damageSourceSubject(event.sourceId), event, verb));
      if (event.sourceId === 'hazard' && !game.hazardPrimerSeen) {
        game.hazardPrimerSeen = true;
        appendRunLog(MECHANIC_PRIMERS.hazard);
      }
    }
    if (event.type === 'damage' && event.unitId !== 'player'
      && event.sourceId !== undefined && event.amount > 0) {
      const taker = enemyById(event.unitId);
      if (taker) {
        appendRunLog(`${damageSourceSubject(event.sourceId)} strikes the ${logFighterName(taker)} for ${event.amount}${armorTurns(event.absorbed)}.`);
      }
    }
    if (event.type === 'repair' && event.amount > 0) {
      if (event.unitId === 'player') {
        appendRunLog(`You restore ${event.amount} integrity.`);
      } else {
        const unit = enemyById(event.unitId);
        if (unit) appendRunLog(`The ${logFighterName(unit)} restores ${event.amount}.`);
      }
    }
    if (event.type === 'armorGain') {
      const sources = event.sources.length > 0 ? ` from ${event.sources.map(sentenceCaseSource).join(', ')}` : '';
      appendRunLog(`You gain ${event.amount} armor${sources}.`);
    }
    if (event.type === 'plate' && event.amount > 0) {
      const unit = enemyById(event.unitId);
      if (unit) appendRunLog(`The ${logFighterName(unit)} gains ${event.amount} armor from the chorus.`);
    }
    if (event.type === 'spawn' && event.typeId === 'corrupted-servitor') {
      appendRunLog('The choir tithes: a servitor rises.');
    }
    if (event.type === 'reassemble') {
      const unit = enemyById(event.unitId);
      if (unit && REAPABLE_TYPES.has(unit.typeId)) {
        appendRunLog(`The ${logFighterName(unit)} reassembles its husk.`);
        say(`${fighterName(unit).toUpperCase()} REASSEMBLES`);
      }
    }
  }
  if (delta === 0) return;
  game.run = addParts(game.run, delta);
  refreshPartsHud();
}

volumeSlider.addEventListener('input', () => {
  setOptions({ ...options, masterVolume: Number(volumeSlider.value) });
});

reducedMotionBox.addEventListener('change', () => {
  setOptions({ ...options, reducedMotion: reducedMotionBox.checked });
});

colorblindBox.addEventListener('change', () => {
  setOptions({ ...options, colorblindThreat: colorblindBox.checked });
});

sanctumHealButton.addEventListener('click', () => sanctumHeal());
sanctumReclaimButton.addEventListener('click', () => openReclaimPicker());
sanctumDescendButton.addEventListener('click', () => sanctumDescend());
sanctumLeaveButton.addEventListener('click', () => leaveSanctum());

const sanctumDescendEarlyButton = document.createElement('button');
sanctumDescendEarlyButton.type = 'button';
sanctumDescendEarlyButton.id = 'sanctum-descend-early';
sanctumDescendEarlyButton.textContent = EARLY_DESCENT_LABEL;
sanctumDescendEarlyButton.hidden = true;
sanctumActions.appendChild(sanctumDescendEarlyButton);
sanctumDescendEarlyButton.addEventListener('click', () => sanctumDescendEarly());

type RewardContext = 'fight' | 'conclave';

let shopVisit: ShopVisit | null = null;

const genetorBox = document.createElement('div');
genetorBox.id = 'genetor';
requireElement('reward-box').insertBefore(genetorBox, requireElement('decline'));

function offerName(offer: ShopOffer): string {
  switch (offer.kind) {
    case 'relic': return RELICS[offer.relicId!]!.name.toUpperCase();
    case 'purge': return 'RITE PURGE - STRIP ONE CARD';
    case 'tune-slot': return 'SPARE TUNE SLOT';
    case 'heal': return 'PATCH THE HULL - +10 INTEGRITY';
    case 'restore': return 'FULL RESTORE - TO FULL INTEGRITY';
  }
}

function renderGenetor(): void {
  genetorBox.textContent = '';
  if (shopVisit === null) return;
  const header = document.createElement('p');
  header.className = 'genetor-title';
  header.textContent = `${GENETOR_NAME} TRADES`;
  const framing = document.createElement('p');
  framing.className = 'genetor-framing';
  framing.textContent = CONCLAVE_FRAMING;
  const flavor = document.createElement('p');
  flavor.className = 'genetor-flavor';
  flavor.textContent = '"Flesh fails, forgemaster. Machine parts - every salvage earns its keep."';
  genetorBox.append(header, framing, flavor);
  for (const offer of shopVisit.offers) {
    genetorBox.appendChild(genetorRow(offer));
  }
}

function genetorRow(offer: ShopOffer): HTMLButtonElement {
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'shop-entry';
  row.disabled = shopVisit!.bought.includes(offer.kind) || game.run.parts < offer.cost
    || (offer.kind === 'restore' && game.playerHp >= playerMaxHp(viewState()));
  row.innerHTML =
    `<span class="entry-name">${offerName(offer)}</span>` +
    `<span class="entry-cost">${offer.cost} PARTS</span>`;
  row.addEventListener('click', () => buyGenetorOffer(offer));
  return row;
}

function buyGenetorOffer(offer: ShopOffer): void {
  if (shopVisit === null || shopVisit.bought.includes(offer.kind)) return;
  if (game.run.parts < offer.cost) return;
  if (offer.kind === 'purge') {
    openPurgeViewer();
    return;
  }
  game.run = payParts(game.run, offer.cost);
  audio.play('tradeChime');
  shopVisit.bought.push(offer.kind);
  switch (offer.kind) {
    case 'relic': {
      game.run = addRelic(game.run, offer.relicId!);
      if (offer.relicId === 'bionic-plates') applyBionicPlates();
      if (offer.relicId === 'potentia-coil') say(potentiaCoilLine());
      else say(`${RELICS[offer.relicId!]!.name} bolted on`);
      break;
    }
    case 'tune-slot':
      game.run = { ...game.run, tuneSlotsBonus: game.run.tuneSlotsBonus + 1 };
      say('A TUNE SLOT WELDED OPEN');
      break;
    case 'heal':
      game.playerHp = Math.min(playerMaxHp(viewState()), game.playerHp + GENETOR_HEAL);
      explore = makeExploreState();
      say('THE GENETOR RESTORES INTEGRITY');
      break;
    case 'restore':
      game.playerHp = playerMaxHp(viewState());
      explore = makeExploreState();
      say('THE GENETOR RESTORES THE HULL IN FULL');
      break;
  }
  refreshHud();
  renderGenetor();
  persistSave();
}

function buyPurgePick(cardId: string): void {
  if (shopVisit === null || shopVisit.bought.includes('purge')) return;
  const purgeCost = genetorPrice(SHOP_PRICES.purge, game.run.crusade);
  if (game.run.parts < purgeCost) return;
  game.run = payParts(game.run, purgeCost);
  audio.play('tradeChime');
  game.run = purgeCard(game.run, cardId);
  shopVisit.bought.push('purge');
  explore = makeExploreState();
  setDeckLabel(game.run.deck.length, DECK_CAP);
  refreshHud();
  renderGenetor();
  persistSave();
  say(`${cardDef(cardId).name} purged from the deck`);
}

function openPurgeViewer(): void {
  requireElement('deck-viewer-title').textContent = 'PURGE A RITE';
  renderUpgradeRows(
    requireElement('deck-viewer-list'),
    game.run.deck,
    game.run,
    null,
    buyPurgePick,
    false,
  );
  showDeckViewer(true);
}

function openRewards(context: RewardContext, pending?: PendingRewardData): void {
  if (context === 'conclave') {
    audio.play('conclaveBell');
    game.mode = 'reward';
  }
  messages.setBase('');
  messages.clearOverride();
  setDeckLabel(game.run.deck.length, DECK_CAP);
  rewardTitle.textContent = context === 'conclave'
    ? 'THE CONCLAVE BARTERS'
    : 'SPOILS OF THE VICTORIOUS';
  const floorHasVent = game.floor.board.some((row) => row.includes('vent'));
  const visit = pending === undefined && context === 'conclave'
    ? rollConclaveVisit(game.run, Math.random, game.floorNumber, floorHasVent)
    : null;
  const rolled = pending
    ? pending.cards
    : visit === null
      ? rollRewards(
        game.run.fightsWon,
        game.run.relics,
        game.run.deck,
        Math.random,
        game.floorNumber,
        { crusade: game.run.crusade, floorHasVent },
      )
      : visit.cards;
  mountStancePrimer(rolled);
  if (rolled.length === 0 && context === 'fight') {
    closeFight();
    say('Deck at cap - the forge offers nothing');
    return;
  }
  const conclaveRoom = context === 'conclave'
    ? game.floor.rooms.find((room) => room.type === 'conclave')
    : undefined;
  const leave = context === 'fight'
    ? () => {
      closeFight();
      if (tutorialController !== null) emitTutorial('reward-taken');
      else offerFirstCrusade();
    }
    : () => {
      armBoardCloseGrace();
      if (conclaveRoom !== undefined) {
        const key = conclaveKey(conclaveRoom.id);
        if (!game.usedConclaves.includes(key)) game.usedConclaves.push(key);
      }
      game.pendingReward = null;
      if (game.mode === 'reward') game.mode = 'explore';
      rewardPanel.classList.add('hidden');
      persistSave();
    };
  const remaining = [...rolled];
  const take = (id: string): void => {
    if (rewardPanel.classList.contains('hidden') || runIsDead()) return;
    audio.play('blessChime');
    const pick = rolled.find((reward) => reward.id === id)!;
    game.run = pick.kind === 'card' ? addReward(game.run, id) : addRelic(game.run, id);
    const platesTaken = pick.kind === 'relic' && id === 'bionic-plates';
    if (platesTaken) {
      applyBionicPlates();
      refreshHud();
    }
    if (context === 'conclave') {
      const index = remaining.indexOf(pick);
      if (index >= 0) remaining.splice(index, 1);
      game.pendingReward = { context, cards: remaining, shop: shopVisit! };
      setDeckLabel(game.run.deck.length, DECK_CAP);
      setRewardCards(rewardChoices(remaining), { onTake: take }, game.run.upgrades);
      persistSave();
    } else {
      leave();
    }
    if (platesTaken) say('Bionic plates installed - +3 integrity');
    else if (pick.kind === 'relic' && id === 'potentia-coil') say(potentiaCoilLine());
  };
  rewardLeave = leave;
  setRewardCards(
    rewardChoices(rolled),
    { onTake: take },
    game.run.upgrades,
  );
  shopVisit = context === 'conclave'
    ? pending?.shop ?? {
        offers: [
          ...visit!.shop.offers
            .map((offer) => ({ ...offer, cost: genetorPrice(offer.cost, game.run.crusade) })),
          { kind: 'restore' as const, cost: genetorPrice(SHOP_PRICES.restore, game.run.crusade) },
        ],
        bought: [],
      }
    : null;
  game.pendingReward = shopVisit === null
    ? { context, cards: rolled }
    : { context, cards: rolled, shop: shopVisit };
  renderGenetor();
  rewardPanel.classList.remove('hidden');
}

function declineReward(): void {
  if (rewardPanel.classList.contains('hidden') || runIsDead()) return;
  const leave = rewardLeave;
  if (leave === null) return;
  audio.play('uiTick');
  rewardLeave = null;
  leave();
}

declineButton.addEventListener('click', () => {
  declineReward();
});

function closeDeckViewer(): void {
  showDeckViewer(false);
}

deckViewerClose.addEventListener('click', () => {
  closeDeckViewer();
});

resize();
window.addEventListener('resize', resize);
new ResizeObserver(fitCamera).observe(canvas);
function watchDevicePixelRatio(onChange: () => void): void {
  if (typeof window.matchMedia !== 'function') return;
  const query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
  query.addEventListener('change', () => {
    watchDevicePixelRatio(onChange);
    onChange();
  }, { once: true });
}
watchDevicePixelRatio(resize);
await Promise.all([
  loadRig(),
  loadEnemyArt(),
  loadTurretArt(),
  loadBoardTextures(),
  loadArtImage('/art/processed/icon-telegraph-ward.png').then((image) => {
    telegraphIcon = image;
  }),
]);
loadPriest3DFrames().catch(() => {});
applyOptions();
const saveOutcome = readSaveOutcome(localStorage);
function adoptMigratedSave(save: SaveData): void {
  appendRunLog('Save migrated.');
  for (const note of save.migrationNotes ?? []) appendRunLog(note);
  writeSave(localStorage, save);
}
if (saveOutcome.kind === 'loaded' && saveOutcome.save.lost !== true) {
  restoreSavedRun(saveOutcome.save);
  pendingResume = saveOutcome.save;
  startOverlayRun.textContent = resumeIdentityLine(saveOutcome.save);
  startOverlay.classList.remove('hidden');
  hideGlossaryPop();
  refreshCharterChrome();
  if (saveOutcome.save.migrated === true) adoptMigratedSave(saveOutcome.save);
} else {
  newRun();
  if (saveOutcome.kind === 'loaded' && saveOutcome.save.migrated === true) {
    adoptMigratedSave(saveOutcome.save);
  }
  let lostNotice = false;
  if (saveOutcome.kind === 'loaded'
    && (saveOutcome.save.lost === true || saveOutcome.save.playerHp <= 0)) {
    for (const note of saveOutcome.save.migrationNotes ?? []) appendRunLog(note);
    clearSave(localStorage);
    appendRunLog('The sleeping run is lost. A new run begins.');
    say('THE SLEEPING RUN IS LOST - A NEW RUN BEGINS');
    lostNotice = true;
  } else if (saveOutcome.kind === 'corrupt') {
    appendRunLog('Save is corrupt. A new run begins.');
    say('THE SAVE IS CORRUPT - A NEW RUN BEGINS');
  } else if (saveOutcome.kind === 'outdated') {
    appendRunLog('Save version does not match. A new run begins.');
    say('THE SAVE VERSION DOES NOT MATCH - A NEW RUN BEGINS');
  }
  charterOverlay.classList.add('hidden');
  openNewGamePrompt();
  newGameNotice.classList.toggle('hidden', !lostNotice);
}

let last = performance.now();

const EMPTY_TARGETS: CastTargeting = { tiles: new Set(), enemies: new Set() };
let targetsCache: { cardId: string; version: number; targets: CastTargeting } | null = null;
const EMPTY_REACHABLE: Set<string> = new Set();
const EMPTY_GATE_TILES: Set<string> = new Set();
let reachableSet = new Set<string>();
let reachableSource: ReadonlyMap<string, GridPos[]> | null = null;
let sanctifiedCache: { version: number; state: CombatState; set: Set<string> } | null = null;
let timedHazardsCache: { version: number; state: CombatState; set: Set<string> } | null = null;
let gravWellCache: { version: number; state: CombatState; set: Set<string> } | null = null;

function castTargets(vs: CombatState, selectedId: string | undefined): CastTargeting {
  if (selectedId === undefined || game.mode !== 'combat') {
    targetsCache = null;
    return EMPTY_TARGETS;
  }
  if (targetsCache !== null && targetsCache.cardId === selectedId && targetsCache.version === stateVersion) {
    return targetsCache.targets;
  }
  const targets = castTargeting(vs, selectedId);
  targetsCache = { cardId: selectedId, version: stateVersion, targets };
  return targets;
}

const LEGAL_PULSE_SECONDS = 0.5;
let legalPulse: GlowView[] = [];

function armedLegalKeys(vs: CombatState, selectedId: string | undefined): string[] {
  if (selectedId === undefined || game.mode !== 'combat' || vs.turn !== 'player') return [];
  if (pending?.kind === 'cast' && pending.cardId === selectedId) {
    return legalTargetKeys(vs, pending, cardDef(selectedId));
  }
  const targeting = castTargets(vs, selectedId);
  return [...targeting.tiles, ...targeting.enemies];
}

function legalTargetingFor(vs: CombatState, keys: string[]): CastTargeting {
  const targeting: CastTargeting = { tiles: new Set(), enemies: new Set() };
  for (const key of keys) {
    const g = gridFromKey(key);
    const enemy = vs.enemies.some((e) => e.hp > 0 && e.pos.x === g.x && e.pos.y === g.y);
    (enemy ? targeting.enemies : targeting.tiles).add(key);
  }
  return targeting;
}

function unionSet(base: Set<string>, extra: Set<string>): Set<string> {
  return extra.size === 0 ? base : new Set([...base, ...extra]);
}

function armedPulseGlow(vs: CombatState, cardId: string, now: number): GlowView[] {
  const visible = fightVisibility(vs);
  const keys = armedLegalKeys(vs, cardId).filter((key) => visible.has(key));
  const age = (now / 1000 / LEGAL_PULSE_SECONDS) % 1;
  return keys.map((key) => ({ grid: gridFromKey(key), color: BRASS, age }));
}

function stagedForecast(
  vs: CombatState,
  selectedId: string | undefined,
): { unitId: string; text: string } | null {
  if (selectedId === undefined || vs.turn !== 'player' || hoverGrid === null) return null;
  const enemy = enemyAt(hoverGrid);
  if (!enemy) return null;
  const card = cardDef(selectedId);
  if (card.effect.kind !== 'damage') return null;
  const forecast = forecastCastDamage(vs, card, enemy.id);
  if (forecast === null) return null;
  const hpAfter = Math.max(0, enemy.hp - forecast.total);
  const modifiers = [
    ...(forecast.rear ? ['REAR'] : []),
    ...damageBoostSources(vs, card),
  ].join(' - ');
  const hpPair = `${enemy.hp} -> ${hpAfter}`;
  return { unitId: enemy.id, text: modifiers.length > 0 ? `${hpPair}\n${modifiers}` : hpPair };
}

function withForecastLabel(
  units: UnitView[],
  forecast: { unitId: string; text: string },
): UnitView[] {
  return units.map((unit) => unit.id === forecast.unitId
    ? { ...unit, label: unit.label === null ? forecast.text : `${unit.label} - ${forecast.text}` }
    : unit);
}

function gridFromKey(key: string): GridPos {
  const [x, y] = key.split(',');
  return { x: Number(x), y: Number(y) };
}

function glowTilesFromTargeting(targets: CastTargeting): GridPos[] {
  const tiles: GridPos[] = [];
  for (const key of targets.tiles) tiles.push(gridFromKey(key));
  for (const key of targets.enemies) {
    if (!targets.tiles.has(key)) tiles.push(gridFromKey(key));
  }
  return tiles;
}

function tutorialGlowState(vs: CombatState, targets: CastTargeting): TutorialGlowState {
  const cardStaged = selectedSlot !== null || pending?.kind === 'cast';
  return {
    lessonId: tutorialController?.currentLesson()?.id ?? null,
    cardStaged,
    stagedTargets: cardStaged ? glowTilesFromTargeting(targets) : [],
    player: vs.player.pos,
    reachable: reachableTiles(),
  };
}

function reachableTiles(): Set<string> {
  if (selectedSlot !== null || presenter.busy) return EMPTY_REACHABLE;
  const source = game.mode === 'combat' ? paths : explorePaths;
  if (source !== reachableSource) {
    reachableSet = new Set(source.keys());
    reachableSource = source;
  }
  return reachableSet;
}

function sanctifiedTiles(vs: CombatState): Set<string> {
  if (sanctifiedCache === null || sanctifiedCache.version !== stateVersion || sanctifiedCache.state !== vs) {
    sanctifiedCache = { version: stateVersion, state: vs, set: new Set(vs.sanctified) };
  }
  return sanctifiedCache.set;
}

function timedHazardTiles(vs: CombatState): Set<string> {
  if (timedHazardsCache === null || timedHazardsCache.version !== stateVersion || timedHazardsCache.state !== vs) {
    timedHazardsCache = {
      version: stateVersion,
      state: vs,
      set: new Set(vs.timedHazards.map((h) => h.tile)),
    };
  }
  return timedHazardsCache.set;
}

function gravWellTileSet(vs: CombatState): Set<string> {
  if (gravWellCache === null || gravWellCache.version !== stateVersion || gravWellCache.state !== vs) {
    gravWellCache = {
      version: stateVersion,
      state: vs,
      set: vs.gravWell && vs.gravWell.turnsLeft > 0 ? gravWellTiles(vs.gravWell.center) : new Set(),
    };
  }
  return gravWellCache.set;
}

function recoverPlayback(error: unknown): void {
  console.error('presenter playback threw; draining', error);
  try {
    for (let i = 0; i < 400 && presenter.busy; i++) {
      presenter.update(0.1, viewState().board);
    }
    if (!presenter.busy) return;
    console.error('presenter still busy after the bounded drain; snapping');
  } catch (drainError) {
    console.error('presenter drain threw; snapping to the settled state', drainError);
  }
  try {
    presenter.reset(viewState());
    enemyPhasePlaying = false;
    playerActionPlaying = false;
    afterAction();
  } catch (settleError) {
    console.error('presenter settle threw after playback recovery', settleError);
  }
}

const presenterClock = new PresenterClock((dt) => {
  const wasBusy = presenter.busy;
  try {
    presenter.update(dt, viewState().board);
  } catch (error) {
    recoverPlayback(error);
  }
  if (wasBusy && !presenter.busy) {
    presenter.snap(viewState());
    if (messages.current() === WAIT_BUSY_MESSAGE) {
      messages.clearOverride();
      renderMessage();
    }
    queuedEndTurn.settle(requestEndTurn);
  }
});

function reconcileTurnStart(): void {
  if (game.mode !== 'combat' || game.activeFight === null || presenter.busy) return;
  const vs = viewState();
  if (vs.turn !== 'player') return;
  if (turnStartDraws.owed(vs)) {
    enemyPhasePlaying = false;
    clearPending();
    beginPlayerTurnHand();
    return;
  }
  if (turnStartDraws.stale(vs)) {
    enemyPhasePlaying = false;
    turnStartDraws.settleDrawn(vs.turnCount);
    refreshHud();
  }
}

setInterval(() => {
  if (presenter.busy) presenterClock.step();
  reconcileGate();
  reconcileTurnStart();
}, PRESENTER_HEARTBEAT_MS);

function reconcileGate(): void {
  const gate = currentGate();
  const current: PendingGate = {
    confirmDisabled: confirmButton.disabled,
    cancelDisabled: cancelButton.disabled,
    endTurnDisabled: endTurnButton.disabled,
    endTurnHidden: endTurnButton.classList.contains('hidden'),
    threatDisabled: threatButton.disabled,
  };
  if (gateDrift(current, gate)) applyGate(gate);
}

function frame(now: number): void {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  try {
    try {
      presenterClock.step();
    } catch (error) {
      console.error('presenter step survived an unrecoverable frame', error);
    }
    frameStage(dt, now);
  } finally {
    requestAnimationFrame(frame);
  }
}

function echoTelegraphTiles(vs: CombatState): string[] {
  return [...new Set(vs.pendingEchoes.flatMap((echo) => echo.tiles))];
}

function frameStage(dt: number, now: number): void {
  fitCamera();
  messages.tick(dt);
  renderMessage();
  audio.update();
  if (doorGrates.length > 0) {
    doorGrates = doorGrates
      .map((grate) => ({ ...grate, age: grate.age + dt / DOOR_GRATE_SECONDS }))
      .filter((grate) => grate.age < 1);
  }
  if (rejectedClicks.length > 0) {
    rejectedClicks = rejectedClicks
      .map((tile) => ({ ...tile, age: tile.age - dt / REJECT_FLASH_SECONDS }))
      .filter((tile) => tile.age > 0);
  }
  if (chargeFloaters.length > 0) {
    chargeFloaters = chargeFloaters
      .map((floater) => ({ ...floater, age: floater.age + dt / FIZZLE_FLOAT_SECONDS }))
      .filter((floater) => floater.age < 1);
  }

  const vs = viewState();
  const scanned = scanRevealed(vs);
  const selectedId = selectedSlot !== null ? vs.hand[selectedSlot] : undefined;
  legalPulse = pending?.kind === 'cast'
    ? armedPulseGlow(vs, pending.cardId, now)
    : [];
  const targets: CastTargeting = castTargets(vs, selectedId);
  const legal = legalTargetingFor(vs, armedLegalKeys(vs, selectedId));
  const forecast = stagedForecast(vs, selectedId);
  const fx = presenter.effects();
  const fog = demoFight
    ? null
    : {
        visible: frameVisibility(vs),
        explored: new Set(game.explored),
        revealed: game.revealed,
      };
  refreshBodyCombatClass();
  refreshCharterChrome();
  refreshTileStatusLine(presenter.playerGrid() ?? vs.player.pos);
  for (const enemy of vs.enemies) {
    if (enemy.hp <= 0 || enemy.typeId === 'techpriest') continue;
    if (game.run.encounteredByType[enemy.typeId] !== undefined) continue;
    if (fog === null || fog.visible.has(tileKey(enemy.pos.x, enemy.pos.y))) {
      game.run = {
        ...game.run,
        encounteredByType: markEncountered(game.run.encounteredByType, enemy.typeId),
      };
      audio.play('codexUnlock');
      persistCodex();
      if (!codexPanel.classList.contains('hidden')) renderCodex();
    }
  }
  trackUiScale();
  const scene: Scene = {
    board: vs.board,
    floor: demoFight ? null : game.floor,
    biome: demoFight ? 'tomb' : biomeFor(game.floorNumber),
    decals: demoFight ? new Map() : floorDecals,
    threat,
    showThreat: threatShown(),
    reachable: reachableTiles(),
    explore: game.mode !== 'combat',
    hoverTile: game.mode === 'explore' ? hoverGrid : null,
    units: forecast === null ? presenter.unitViews(vs, scanned) : withForecastLabel(presenter.unitViews(vs, scanned), forecast),
    turrets: vs.turrets.map((t) => t.pos),
    sanctified: sanctifiedTiles(vs),
    timedHazards: timedHazardTiles(vs),
    armedVents: audio.cueArmedVents(armedVentTiles(vs), game.mode === 'combat'),
    gravWellTiles: gravWellTileSet(vs),
    targetTiles: unionSet(targets.tiles, legal.tiles),
    targetEnemies: unionSet(targets.enemies, legal.enemies),
    intent: intentView(),
    telegraph: game.mode === 'combat' ? vs.pendingTelegraph : null,
    telegraphIcon,
    echoTelegraph: game.mode === 'combat' ? echoTelegraphTiles(vs) : [],
    chargeTiles: chargeTargetTiles(vs),
    pendingPath: pending?.kind === 'move' ? pending.path : null,
    floaters: [...fx.floaters, ...chargeFloaters],
    projectile: fx.projectile,
    ring: fx.ring,
    glows: [...fx.glows, ...legalPulse],
    fog,
    tints: [...floorTints, ...consoleInteractionTints()],
    grates: doorGrates,
    gateTiles: fightGateTiles(),
    rejectedTiles: rejectedClicks,
    tutorialGlow: tutorialGlowTiles(tutorialGlowState(vs, targets)),
    colorblind: options.colorblindThreat,
    now,
    tileLayerVersion,
  };

  const rows = vs.board.length;
  const cols = vs.board[0]?.length ?? 0;
  const foot = presenter.playerFoot(vs.board) ?? toScreen(vs.player.pos);
  const dpr = window.devicePixelRatio;
  const centeredY = canvas.clientHeight * PRIEST_CENTER_BIAS - foot.y;
  const packY = fightFrameMinFootY === null
    ? centeredY
    : zoomFocal.y + (FIGHT_FRAME_TOP_PX - zoomFocal.y) / boardZoom - fightFrameMinFootY;
  const clamped = clampCameraToGrid(
    canvas.clientWidth / 2 - foot.x,
    Math.max(centeredY, packY),
    cols,
    rows,
    canvas.clientWidth / boardZoom,
    canvas.clientHeight / boardZoom,
    WALL_HEIGHT,
  );
  const snapped = snapToPixel({
    x: clamped.x + panOffset.x,
    y: clamped.y + panOffset.y,
  });
  const pan = presenter.cameraPan();
  camera.x = snapped.x + pan.x;
  camera.y = snapped.y + pan.y;
  if (presenter.busy) {
    panReturnPending = true;
  } else if (panReturnPending && !panPress && boardZoom === MIN_ZOOM) {
    panOffset.x *= 1 - PAN_RESET_EASE;
    panOffset.y *= 1 - PAN_RESET_EASE;
    if (Math.abs(panOffset.x) < 0.5 && Math.abs(panOffset.y) < 0.5) {
      panOffset.x = 0;
      panOffset.y = 0;
      panReturnPending = false;
    }
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawScreenBackdrop(ctx, background);
  ctx.setTransform(
    dpr * boardZoom,
    0,
    0,
    dpr * boardZoom,
    dpr * zoomFocal.x * (1 - boardZoom),
    dpr * zoomFocal.y * (1 - boardZoom),
  );
  drawScene(ctx, scene, camera, boardZoom);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

interface WoundEnemyReport {
  found: boolean;
  wounds: number;
  killed: boolean;
  reassembled: boolean;
  hp: number | null;
}

interface OmvTestHook {
  load(setup: {
    deck: string[];
    hand: string[];
    energy?: number;
    hp?: number;
    armor?: number;
    facing?: number;
    dungeon?: boolean;
    upgrades?: Record<string, UpgradeKind>;
    placements?: { typeId: EnemyTypeId; pos: GridPos; elite?: boolean; facing?: CombatState['player']['facing']; affix?: AffixId }[];
  }): void;
  give(cardId: string): void;
  rewards(): void;
  startFight(fightNumber: number): void;
  grantRelic(id: string): void;
  enterRoom(index: number): void;
  clearChambers(exceptIndex?: number): void;
  grantParts(amount: number): void;
  walk(dx: number, dy: number): { ok: boolean; dest?: GridPos; len?: number; error?: string; tile?: GridPos };
  tileStatus(x: number, y: number): string | null;
  sanctum(): void;
  sanctumHeal(): void;
  sanctumPick(cardId: string): void;
  sanctumKind(kind: UpgradeKind): void;
  sanctumApply(kind: UpgradeKind): void;
  sanctumDescend(): void;
  shrine(): void;
  shrinePick(cardId: string): void;
  shrineKind(kind: UpgradeKind): void;
  shrineApply(kind: UpgradeKind): void;
  shrineFuse(cardAId: string, cardBId: string): void;
  shrinePurge(cardId: string): void;
  conclave(): void;
  codex(entryId?: string): void;
  wound(amount: number): void;
  cast(cardId: string, targetUnitId: string | null, targetTile: { x: number; y: number } | null, extraTile?: { x: number; y: number } | null, extraUnitId?: string | null): { ok: boolean; error?: string };
  jumpFloor(floorNumber: number): { ok: boolean; error?: string };
  drain(): void;
  teleport(x: number, y: number): { ok: boolean; error?: string };
  tutorialEvent(name: TutorialEventName): void;
  tutorialSkip(): void;
  woundEnemy(unitId: string, amount: number): WoundEnemyReport;
  endTurn(): void;
  seedRng(n: number): void;
  cue(cueId: string): boolean;
  read(): unknown;
  exportState?(): string;
  importState?(json: string): void;
}

const gameStorageKeys = [SAVE_KEY, CODEX_KEY, BEST_KEY, HISTORY_KEY, OPTIONS_KEY] as const;

declare global {
  interface Window {
    __omvTest?: OmvTestHook;
    __omvBooted?: boolean;
  }
}

function blockingOverlayId(): string | null {
  if (!charterOverlay.classList.contains('hidden')) {
    return 'charter';
  }
  if (!startOverlay.classList.contains('hidden')) return 'start-overlay';
  if (!newGameOverlay.classList.contains('hidden')) return 'new-game';
  if (!tutorialConfirmPanel.classList.contains('hidden')) return 'tutorial-confirm';
  if (tutorialController !== null) return 'tutorial-overlay';
  if (!overlay.classList.contains('hidden')) return 'overlay';
  if (!historyPanel.classList.contains('hidden')) return 'history';
  if (!modifierPanel.classList.contains('hidden')) return 'modifier-panel';
  if (!codexPanel.classList.contains('hidden')) return 'codex';
  if (!optionsPanel.classList.contains('hidden')) return 'options';
  if (!deckViewerPanel.classList.contains('hidden')) return 'deck-viewer';
  if (!sanctumPanel.classList.contains('hidden')) return 'sanctum';
  if (!shrinePanel.classList.contains('hidden')) return 'shrine';
  if (!rewardPanel.classList.contains('hidden')) return 'reward';
  return null;
}

const omvTestHook: OmvTestHook = {
  load(setup) {
    if (setup.upgrades) game.run = { ...game.run, upgrades: { ...setup.upgrades } };
    const combat = createCombat(
      makeDemoBoard(),
      SPAWN,
      setup.placements ?? demoEnemyPlacements(),
      setup.deck,
      game.run.relics,
      undefined,
      game.run.upgrades,
      game.run.fusedCards,
      game.run.crusade,
    );
    combat.hand = [...setup.hand];
    combat.energy = setup.energy ?? energyPerTurn(combat);
    combat.player.hp = setup.hp ?? playerMaxHp(combat);
    combat.player.armor = setup.armor ?? 0;
    combat.player.facing = (setup.facing ?? 2) as CombatState['player']['facing'];
    game.activeFight = combat;
    game.pendingReward = null;
    resetKillTally();
    invalidateTileLayer();
    stateVersion++;
    demoFight = setup.dungeon !== true;
    doorGrates = [];
    game.doorsOpen = false;
    game.mode = 'combat';
    selectedSlot = null;
    clearPending();
    fightFrameMinFootY = null;
    presenter.reset(combat);
    overlay.classList.add('hidden');
    rewardPanel.classList.add('hidden');
    restartButton.textContent = 'BEGIN AGAIN';
    refreshHud();
  },
  give(cardId: string) {
    viewState().hand.push(cardId);
    refreshHud();
  },
  rewards() {
    openRewards('fight');
  },
  startFight(fightNumber: number) {
    if (game.mode === 'won' || game.mode === 'lost') return;
    completeDescend();
    const safeFight = Number.isInteger(fightNumber) && fightNumber >= 1
      ? fightNumber
      : game.run.fightsWon + 1;
    game.run = { ...game.run, fightsWon: safeFight - 1 };
    const room = game.floor.rooms.find((r) => r.type === 'combat' && r.cleared !== true);
    if (!room) return;
    game.playerGrid = { ...room.center };
    explore = makeExploreState();
    presenter.reset(explore);
    beginRoomFight(room, game.playerGrid);
  },
  grantRelic(id: string) {
    game.run = addRelic(game.run, id);
    viewState().relics.push(id);
    refreshHud();
  },
  codex(entryId?: string) {
    if (entryId === undefined) openCodex();
    else openCodexAt(entryId);
  },
  enterRoom(index: number) {
    completeDescend();
    const room = game.floor.rooms[index];
    if (!room || presenter.busy) return;
    game.playerGrid = { ...room.center };
    explore = makeExploreState();
    presenter.reset(explore);
    if (game.mode !== 'explore') {
      game.activeFight = null;
      game.doorsOpen = true;
      game.pendingReward = null;
      game.mode = 'explore';
      overlay.classList.add('hidden');
      rewardPanel.classList.add('hidden');
      sanctumPanel.classList.add('hidden');
      shrinePanel.classList.add('hidden');
      restartButton.textContent = 'BEGIN AGAIN';
    }
    arrive(room.center, false, true);
  },
  clearChambers(exceptIndex?: number) {
    game.floor.rooms.forEach((room, index) => {
      if (room.type === 'combat' && index !== exceptIndex) room.cleared = true;
    });
  },
  grantParts(amount: number) {
    game.run = addParts(game.run, amount);
    refreshPartsHud();
  },
  sanctum() {
    enterSanctum();
  },
  sanctumHeal() {
    sanctumHeal();
  },
  sanctumPick(cardId: string) {
    openReclaimPicker();
    selectReclaim(cardId);
  },
  sanctumKind(kind: UpgradeKind) {
    if (reclaimCard === null) return;
    reclaimKind = kind;
    renderSanctumPicker();
  },
  sanctumApply(kind: UpgradeKind) {
    if (reclaimCard !== null && reclaimKind !== kind) {
      reclaimKind = kind;
      renderSanctumPicker();
    }
    applyReclaim(kind);
  },
  sanctumDescend() {
    sanctumDescend();
  },
  shrine() {
    if (game.mode !== 'explore' || !shrinePanel.classList.contains('hidden')) return;
    const pos =
      game.floor.board.flatMap((row, y) =>
        row.map((tile, x) => (tile === 'shrine' ? { x, y } : null)).filter((p) => p !== null),
      )[0] ??
      game.floor.rooms.find((r) => r.type === 'shrine')?.center;
    if (!pos) {
      say('NO SHRINE STANDS HERE');
      return;
    }
    game.playerGrid = { ...pos };
    explore = makeExploreState();
    presenter.reset(explore);
    openShrine(tileKey(pos.x, pos.y));
  },
  shrinePick(cardId: string) {
    shrineSelect(cardId);
  },
  shrineKind(kind: UpgradeKind) {
    if (reclaimCard === null) return;
    reclaimKind = kind;
    renderShrinePicker();
  },
  shrineApply(kind: UpgradeKind) {
    if (reclaimCard !== null && reclaimKind !== kind) {
      reclaimKind = kind;
      renderShrinePicker();
    }
    applyShrine(kind);
  },
  shrineFuse(cardAId: string, cardBId: string) {
    if (shrinePanel.classList.contains('hidden') || shrineKey === null) return;
    resetFusionPicks();
    reclaimFusing = true;
    reclaimFusionFirst = cardAId;
    reclaimCard = cardBId;
    reclaimKind = null;
    renderShrinePicker();
    applyFusion();
  },
  shrinePurge(cardId: string) {
    shrinePurgePick(cardId);
  },
  conclave() {
    if (game.mode !== 'explore' || !rewardPanel.classList.contains('hidden')) return;
    const room = game.floor.rooms.find((r) => r.type === 'conclave');
    if (!room) return;
    game.playerGrid = { ...room.center };
    explore = makeExploreState();
    presenter.reset(explore);
    game.usedConclaves = game.usedConclaves.filter((id) => id !== conclaveKey(room.id));
    openRewards('conclave');
  },
  wound(amount: number) {
    if (game.activeFight) {
      const vs = viewState();
      const hp = Math.max(0, vs.player.hp - amount);
      replaceState({ ...vs, player: { ...vs.player, hp }, turn: hp === 0 ? 'lost' : vs.turn });
      game.playerHp = hp;
      afterAction();
      return;
    }
    game.playerHp = Math.max(1, game.playerHp - amount);
    explore = makeExploreState();
    refreshHud();
  },
  jumpFloor(floorNumber: number): { ok: boolean; error?: string } {
    if (!Number.isInteger(floorNumber) || floorNumber < 1 || floorNumber > FINAL_FLOOR) {
      return { ok: false, error: 'invalid-floor' };
    }
    cancelDescend();
    game.floorNumber = floorNumber;
    game.floor = generateFloor(floorNumber, Math.random, biomeFor(floorNumber));
    panOffset.x = 0;
    panOffset.y = 0;
    game.playerGrid = { ...floorEntry(game.floor) };
    rollFloorModifier();
    for (const room of game.floor.rooms) {
      if (room.type === 'combat') room.cleared = true;
    }
    if (game.mode !== 'explore') {
      game.activeFight = null;
      game.doorsOpen = true;
      game.pendingReward = null;
      game.mode = 'explore';
      overlay.classList.add('hidden');
      rewardPanel.classList.add('hidden');
      sanctumPanel.classList.add('hidden');
      restartButton.textContent = 'BEGIN AGAIN';
    }
    closeShrine();
    game.explored = [];
    game.revealed = new Map();
    explore = makeExploreState();
    game.playerHp = explore.player.hp;
    floorTints = computeRoomTints(game.floor);
    floorDecals = decalAt(game.floor);
    invalidateTileLayer();
    reveal(game.playerGrid);
    selectedSlot = null;
    clearPending();
    presenter.reset(explore);
    refreshHud();
    persistSave();
    return { ok: true };
  },
  teleport(x: number, y: number): { ok: boolean; error?: string } {
    completeDescend();
    const vs = viewState();
    if (isBlocked(vs.board, x, y)) return { ok: false, error: 'blocked' };
    if (vs.enemies.some((e) => e.hp > 0 && e.pos.x === x && e.pos.y === y)) {
      return { ok: false, error: 'occupied' };
    }
    replaceState({ ...vs, player: { ...vs.player, pos: { x, y } } });
    if (game.mode === 'explore') {
      game.playerGrid = { x, y };
      reveal(game.playerGrid);
    }
    presenter.reset(viewState());
    refreshHud();
    return { ok: true };
  },
  woundEnemy(unitId: string, amount: number): WoundEnemyReport {
    let vs = viewState();
    const target = vs.enemies.find((e) => e.id === unitId && e.hp > 0);
    if (!target) return { found: false, wounds: 0, killed: false, reassembled: false, hp: null };
    const events: CombatEvent[] = [];
    let wounds = 0;
    let reassembled = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      const result = damageEnemy(vs, unitId, amount, Math.random);
      if (result.state === vs) break;
      replaceState(result.state);
      applyPartsDeltas(result.events);
      events.push(...result.events);
      wounds += 1;
      const bounced = result.events.some((e) => e.type === 'reassemble' && e.unitId === unitId);
      if (bounced) reassembled = true;
      const alive = result.state.enemies.find((e) => e.id === unitId && e.hp > 0);
      if (!alive) {
        presenter.play(events, result.state, {}, afterAction);
        return { found: true, wounds, killed: true, reassembled, hp: null };
      }
      if (!bounced) break;
      vs = result.state;
    }
    presenter.play(events, viewState(), {}, afterAction);
    const final = viewState().enemies.find((e) => e.id === unitId);
    return { found: true, wounds, killed: false, reassembled, hp: final ? final.hp : null };
  },
  drain() {
    for (let i = 0; i < 400 && presenter.busy; i++) {
      presenter.update(0.1, viewState().board);
    }
    if (!presenter.busy) presenter.snap(viewState());
    queuedEndTurn.settle(requestEndTurn);
  },
  tutorialEvent(name) {
    emitTutorial(name);
  },
  tutorialSkip() {
    skipTutorial();
  },
  endTurn() {
    requestEndTurn();
  },
  seedRng(n: number) {
    game.rngState = n >>> 0;
  },
  cue(cueId: string): boolean {
    if (!(CUE_IDS as readonly string[]).includes(cueId)) return false;
    audio.play(cueId as CueId);
    return true;
  },
  cast(cardId: string, targetUnitId: string | null, targetTile: { x: number; y: number } | null, extraTile?: { x: number; y: number } | null, extraUnitId?: string | null) {
    return cast(cardId, targetUnitId, targetTile, extraTile ?? null, extraUnitId ?? null);
  },
  tileStatus(x: number, y: number): string | null {
    return tileStatusLine(x, y);
  },
  walk(dx: number, dy: number): { ok: boolean; dest?: GridPos; len?: number; error?: string; tile?: GridPos } {
    completeDescend();
    if (game.mode !== 'explore' && !canLeaveSanctum()) return { error: 'mode', ok: false };
    const paths = computeExplorePaths();
    const t = { x: game.playerGrid.x + dx, y: game.playerGrid.y + dy };
    const path = paths.get(tileKey(t.x, t.y));
    if (!path) return { error: 'unreachable', tile: t, ok: false };
    beginExploreMove(path);
    return { ok: true, dest: t, len: path.length };
  },
  read() {
    const limitations: string[] = [];
    const vs = viewState();
    const pAnim = (presenter as unknown as { anims: Map<string, { facingDeg: number; facing: number }> })
      .anims.get('player');
    const codexUnlocks = codexUnlockedNow();
    const fields: Record<string, () => unknown> = {
      playerFacingDeg: () => (pAnim ? pAnim.facingDeg : null),
      playerFacing: () => (pAnim ? pAnim.facing : null),
      mode: () => game.mode,
      floorNumber: () => game.floorNumber,
      exploredCount: () => game.explored.length,
      revealedCount: () => game.revealed.size,
      doorsOpen: () => game.doorsOpen,
      playerGrid: () => (
        { ...game.playerGrid }
      ),
      playerHp: () => vs.player.hp,
      rooms: () =>
        game.floor.rooms.map((r) => ({
          id: r.id,
          type: r.type,
          center: { ...r.center },
          rect: { x: r.x, y: r.y, w: r.w, h: r.h },
          cleared: r.cleared === true,
          commander: r.commander === true,
        })),
      grid: () => (
        { w: game.floor.gridW, h: game.floor.gridH }
      ),
      blocked: () =>
        game.floor.board.flatMap((row, y) =>
          row.map((tile, x) => (tile === 'wall' ? `${x},${y}` : null)).filter((k) => k !== null),
        ),
      walkable: () => [
        ...(game.mode === 'combat'
          ? computePaths(viewState()).keys()
          : computeExplorePaths().keys()),
      ],
      activeFight: () =>
        game.activeFight === null
          ? null
          : {
              turn: game.activeFight.turn,
              enemies: game.activeFight.enemies.length,
            },
      turn: () => vs.turn,
      turnCount: () => vs.turnCount,
      energy: () => vs.energy,
      hp: () => vs.player.hp,
      armor: () => vs.player.armor,
      facing: () => vs.player.facing,
      playerPos: () => (
        { ...vs.player.pos }
      ),
      hand: () => [...vs.hand],
      deck: () => [...vs.deck],
      discard: () => [...vs.discard],
      runDeck: () => [...game.run.deck],
      parts: () => game.run.parts,
      fightsWon: () => game.run.fightsWon,
      floorsCleared: () => game.run.floorsCleared,
      cardsInDeck: () => game.run.deck.length,
      relics: () => [...game.run.relics],
      upgrades: () => (
        { ...game.run.upgrades }
      ),
      handViews: () =>
        handCards().map((card) => ({
          ...upgradedCardView(card, game.run),
          combo: comboKinds(vs).includes(card.kind),
        })),
      stateRelics: () => [...vs.relics],
      sanctified: () => [...vs.sanctified],
      stasisTurns: () => vs.stasisTurns,
      timedHazards: () => vs.timedHazards.map((h) => ({ ...h })),
      floorModifier: () => game.run.floorModifier,
      moveBonus: () => vs.moveBonus,
      stance: () => vs.stance,
      overwatchArmed: () => vs.overwatchArmed,
      pendingCharges: () => vs.pendingCharges.map((c) => ({ ...c })),
      kindsCastThisTurn: () => [...vs.kindsCastThisTurn],
      gravWell: () =>
        vs.gravWell
          ? { center: { ...vs.gravWell.center }, turnsLeft: vs.gravWell.turnsLeft }
          : null,
      playerStatuses: () => [...vs.player.statuses],
      enemyStatuses: () => Object.fromEntries(vs.enemies.map((e) => [e.id, [...e.statuses]])),
      pendingTelegraph: () =>
        vs.pendingTelegraph
          ? {
              tiles: [...vs.pendingTelegraph.tiles],
              pattern: vs.pendingTelegraph.pattern,
              escapable: vs.pendingTelegraph.escapable,
            }
          : null,
      echoTelegraph: () => echoTelegraphTiles(vs),
      bossAwake: () => vs.enemies.some((e) => e.typeId === 'sentinel' && e.awakened === true),
      hazardTiles: () =>
        vs.board.flatMap((row, y) =>
          row.map((tile, x) => (tile === 'hazard' ? `${x},${y}` : null)).filter((k) => k !== null),
        ),
      run: () => (
        {
          kills: game.run.kills,
          turns: game.run.turns,
          chambersCleared: game.run.chambersCleared,
          floorsCleared: game.run.floorsCleared,
        }
      ),
      codex: () => (
        {
          open: !codexPanel.classList.contains('hidden'),
          selected: codexSelected,
          sentinelPhase2: codexData.sentinelPhase2,
          entries: CODEX_ENTRIES.map((entry) => ({
            id: entry.id,
            title: ENEMY_TYPES[entry.id].name,
            unlocked: codexUnlocks[entry.id] === true,
          })),
        }
      ),
      threatCount: () => computeThreatCounts(vs).size,
      threatCounts: () => Object.fromEntries(computeThreatCounts(vs)),
      overlayThreat: () => Object.fromEntries(threat),
      overlayThreatShown: () => threatShown(),
      grates: () => doorGrates.map((g) => ({ ...g })),
      camera: () => (
        { ...camera }
      ),
      scannedTurns: () => vs.scannedTurns,
      enemies: () =>
        vs.enemies.map((e) => ({
          id: e.id,
          typeId: e.typeId,
          hp: e.hp,
          pos: e.pos,
          facing: e.facing,
          elite: e.elite === true,
          reanimated: e.reanimated === true,
          commander: e.commander === true,
        })),
      turrets: () => vs.turrets.map((t) => ({ id: t.id, pos: t.pos })),
      rewardHidden: () => rewardPanel.classList.contains('hidden'),
      sanctumHidden: () => sanctumPanel.classList.contains('hidden'),
      sanctumHealed: () => game.sanctumHealed,
      consoleIntel: () => game.consoleIntel,
      scanArmed: () => game.scanArmed,
      rngState: () => game.rngState,
      tauIncursionSeen: () => game.tauIncursionSeen,
      sanctumClaimed: () => game.sanctumClaimed,
      shrineHidden: () => shrinePanel.classList.contains('hidden'),
      blockingOverlay: () => blockingOverlayId(),
      reclaim: () => (
        { selectedId: reclaimCard, kind: reclaimKind }
      ),
      usedShrines: () => [...game.usedShrines],
      usedConclaves: () => [...game.usedConclaves],
      roomTints: () => floorTints.map((tint) => ({ ...tint })),
      overlayText: () =>
      (overlay.classList.contains('hidden') ? null : overlayText.textContent),
      tutorialLesson: () => tutorialController?.currentLesson()?.id ?? null,
      summaryText: () =>
      (overlay.classList.contains('hidden') ? null : overlaySummary.textContent),
      staged: () => pending !== null,
      pending: () =>
        pending === null
          ? null
          : {
              kind: pending.kind,
              path: pending.kind === 'move' ? pending.path : null,
              cardId: pending.kind === 'cast' ? pending.cardId : null,
              targetUnitId: pending.kind === 'cast' ? pending.targetUnitId : null,
              targetTile: pending.kind === 'cast' ? pending.targetTile : null,
              extraTile: pending.kind === 'cast' && pending.extraTile ? { ...pending.extraTile } : null,
            },
      message: () => messages.current(),
      confirmDisabled: () => confirmButton.disabled,
      cancelDisabled: () => cancelButton.disabled,
      endTurnDisabled: () => endTurnButton.disabled,
      presenterBusy: () => presenter.busy,
      selectedSlot: () => selectedSlot,
      stagedForecastText: () => {
        const selectedId = selectedSlot !== null ? vs.hand[selectedSlot] : undefined;
        return stagedForecast(vs, selectedId)?.text ?? null;
      },
      audio: () => (
        {
          armed: audio.armed(),
          masterGain: audio.masterGainValue,
          sources: audio.sourceCount(),
          intensity: audio.ambienceIntensity,
          volume: options.masterVolume,
          musicPlaying: audio.musicPlaying(),
        }
      ),
    };
    const payload: Record<string, unknown> = {};
    for (const [name, compute] of Object.entries(fields)) {
      payload[name] = readField(name, limitations, compute);
    }
    payload.limitations = [...limitations];
    return payload;
  },
};

if (import.meta.env.DEV) {
  const { installDevStateTools, exportStorageState } = await import('./dev-state-tools');
  installDevStateTools(omvTestHook, gameStorageKeys);
  omvTestHook.exportState = () => {
    if (game.mode !== 'combat') return exportStorageState(gameStorageKeys);
    return JSON.stringify({
      exportRefused: 'MID-FIGHT STATE IS NOT SERIALIZABLE',
      mode: game.mode,
      turnCount: viewState().turnCount,
    });
  };
  window.__omvTest = omvTestHook;
}
requestAnimationFrame(frame);
