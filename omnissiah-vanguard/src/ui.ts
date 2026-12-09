import { CARDS, type CardDef, type CardKind } from './cards';
import type { StanceId } from './combat';
import { DOCTRINE_DOCS, GLOSSARY, TERRAIN, terrainEntry, type GlossaryEntry, type TerrainEntry } from './codex';
import { FLOOR_MODIFIERS, type ModifierId } from './modifiers';
import { wrapKeywords } from './glossary';
import type { TerrainIdentity } from './dungeon';
import { RELICS, type RelicDef } from './relics';
import { CRUSADES, DOCTRINES, doctrineSynergies, FUSION_COST, fusedCost, type CrusadeId, type DoctrineId, type RunSummary } from './run';
import type { ScoreBreakdown, ScoreComponent } from './score';
import { parseFusedId } from './upgrades';
import type { GridPos, ScreenPos } from './projection';
import { isSelfCast } from './pending';
import {
  TUNE_SLOTS_PER_RUN,
  isFusedId,
  resolveCard,
  upgradeBonus,
  upgradedCardView,
  upgradeEntries,
  upgradePreview,
  tunesLeft,
  type Upgradable,
  type UpgradedCardView,
  type UpgradeKind,
  type UpgradeMap,
  type UpgradeRefusal,
} from './upgrades';

const DRAG_THRESHOLD_PX = 6;
const DOUBLE_TAP_MS = 600;
let lastTapSlot = -1;
let lastTapCardId = '';
let lastTapTime = 0;

function registerTap(slot: number, cardId: string): boolean {
  const now = performance.now();
  const isDouble = lastTapSlot === slot && lastTapCardId === cardId && now - lastTapTime <= DOUBLE_TAP_MS;
  lastTapSlot = slot;
  lastTapCardId = cardId;
  lastTapTime = now;
  return isDouble;
}
const MSG_FONT_MAX = 11;
const MSG_FONT_MIN = 8;
const KIND_ORDER: CardKind[] = ['Rite', 'Benediction', 'Ritual', 'Protocol'];
const ART_ROOT = '/art/processed/';

export interface HandHandlers {
  onLift(slot: number, cardId: string): void;
  onLand(slot: number, cardId: string): void;
  onDrop(slot: number, cardId: string, canvasX: number, canvasY: number): void;
  onSelect(slot: number, cardId: string): void;
  onSelfCast(slot: number, cardId: string): void;
  onLockedSelect?(slot: number, cardId: string): void;
  canBegin?(slot: number, cardId: string): boolean;
}

export function energyLabel(current: number, max: number): string {
  if (current > max) return `ENERGY ${current} (+${current - max})`;
  return `ENERGY ${current}/${max}`;
}

export interface EnergyPips {
  lit: number;
  dimmed: number;
  bonus: number;
}

export function energyPips(current: number, max: number): EnergyPips {
  const lit = Math.min(current, max);
  return { lit, dimmed: max - lit, bonus: Math.max(0, current - max) };
}

export const REJECTED_TILE_CAP = 8;

export interface RejectedTile {
  pos: GridPos;
  age: number;
}

export function pushRejectedTile(list: RejectedTile[], pos: GridPos): RejectedTile[] {
  const sameTile = (t: RejectedTile) => t.pos.x === pos.x && t.pos.y === pos.y;
  if (list.some(sameTile)) {
    return list.map((t) => (sameTile(t) ? { pos: { ...pos }, age: 1 } : t));
  }
  const next = [...list, { pos: { ...pos }, age: 1 }];
  return next.length > REJECTED_TILE_CAP ? next.slice(next.length - REJECTED_TILE_CAP) : next;
}

export function doctrineOf(cardId: string): DoctrineId | null {
  return DOCTRINES[cardId] ?? null;
}

const DOCTRINE_COLOR_VARS: Record<DoctrineId, string> = {
  sanctifier: 'var(--deep-red)',
  'lash-dancer': 'var(--rust)',
  warden: 'var(--tomb-teal)',
  skirmisher: 'var(--signal-green)',
  litanist: 'var(--bone)',
  'entropy-weaver': 'var(--deep-red)',
  purgation: 'var(--deep-red)',
  transcendent: 'var(--brass)',
  cantor: 'var(--pale-green)',
  datasmith: 'var(--steel-light)',
};

export function doctrineColor(doctrine: DoctrineId | null): string {
  return doctrine ? DOCTRINE_COLOR_VARS[doctrine] : 'var(--ash-gray)';
}

export function cardKindLabel(card: CardDef): string {
  return card.kind.toUpperCase();
}

export function cardDoctrineTag(card: CardDef): string | null {
  return doctrineOf(card.id)?.toUpperCase() ?? null;
}

export function cardHasSeal(card: CardDef): boolean {
  return card.kind === 'Benediction' || (card.hpCost ?? 0) > 0;
}

export function setEnergy(current: number, max: number): void {
  const el = requireElement('energy');
  const pips = energyPips(current, max);
  let markup = `<span class="energy-text">${energyLabel(current, max)}</span>`;
  for (let i = 0; i < pips.lit; i++) markup += '<i class="pip lit"></i>';
  for (let i = 0; i < pips.dimmed; i++) markup += '<i class="pip spent"></i>';
  for (let i = 0; i < pips.bonus; i++) markup += '<i class="pip bonus"></i>';
  el.innerHTML = markup;
  el.setAttribute('aria-label', energyLabel(current, max));
  el.setAttribute('title', energyLabel(current, max));
}

export function flashEnergy(): void {
  const el = requireElement('energy');
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}

export function setIntegrity(hp: number, max: number, armor: number): void {
  const filled = Math.max(0, Math.min(hp, max));
  const plated = Math.max(0, armor);
  let segments = '';
  for (let i = 0; i < filled; i++) segments += '<i class="seg filled"></i>';
  for (let i = filled; i < max; i++) segments += '<i class="seg"></i>';
  for (let i = 0; i < plated; i++) segments += '<i class="seg plated"></i>';
  requireElement('integrity').innerHTML =
    `<span class="bar">${segments}</span>` +
    `<span class="value">${filled}/${max}</span>`;
}

export function setMessage(text: string): void {
  const el = requireElement('msg');
  el.textContent = text;
  el.classList.toggle('hidden', text === '');
  for (let size = MSG_FONT_MAX; size >= MSG_FONT_MIN; size--) {
    el.style.fontSize = `${size}px`;
    if (el.scrollHeight <= el.clientHeight + 1) break;
  }
}

export type TurnBannerLabel = 'YOUR TURN' | 'ENEMY TURN' | 'SENTINEL CYCLE';

export function turnBannerText(
  combat: boolean,
  turn: 'player' | 'enemy' | 'won' | 'lost',
  boss = false,
): TurnBannerLabel | null {
  if (!combat) return null;
  if (turn === 'player') return 'YOUR TURN';
  if (turn === 'enemy') return boss ? 'SENTINEL CYCLE' : 'ENEMY TURN';
  return null;
}

export type CombatBannerLabel = TurnBannerLabel | "T'AU CYCLE";

export function combatBannerLabel(
  combat: boolean,
  turn: 'player' | 'enemy' | 'won' | 'lost',
  boss: boolean,
  commander: boolean,
  enemyPlayback: boolean,
): CombatBannerLabel | null {
  if (!combat) return null;
  if (enemyPlayback || turn === 'enemy') {
    return commander ? "T'AU CYCLE" : turnBannerText(true, 'enemy', boss);
  }
  return turnBannerText(true, turn, boss);
}

export function setTurnBanner(label: TurnBannerLabel | null): void {
  const el = requireElement('turn-banner');
  el.classList.toggle('player', label === 'YOUR TURN');
  el.classList.toggle('enemy', label !== null && label !== 'YOUR TURN');
  el.classList.toggle('hidden', label === null);
  el.textContent = label ?? '';
}

export function objectiveText(standingChambers: number, boss = false): string {
  if (standingChambers <= 0) return 'THE DESCENT IS OPEN';
  if (boss) return 'SLAY THE CANOPTEK TOMB SENTINEL';
  return `CLEAR THE CHAMBERS (${standingChambers} STAND) - FIND THE DESCENT`;
}

export function setObjective(text: string): void {
  requireElement('objective').textContent = text;
}

export function setFloorChip(floorNumber: number, modifier: ModifierId | null = null): void {
  const el = requireElement('floor-chip');
  const entry = modifier === null ? null : FLOOR_MODIFIERS[modifier];
  el.textContent = `FLOOR ${floorNumber}` + (entry === null ? '' : ` - ${entry.name}`);
  el.setAttribute('title', entry === null ? '' : entry.codexLine);
}

export function setTerrainChip(terrain: TerrainIdentity | null): void {
  const el = requireElement('terrain-chip');
  const entry = terrain === null ? null : terrainEntry(terrain);
  el.classList.toggle('hidden', entry === null);
  el.textContent = entry === null ? '' : `TERRAIN: ${entry.name}`;
  el.setAttribute('title', entry === null ? '' : `OPEN CODEX - ${entry.name}`);
}

export function stanceChipLabel(stance: StanceId): string | null {
  return stance === 'standard' ? null : stance.toUpperCase();
}

export function setStanceChip(stance: StanceId): void {
  const el = requireElement('stance-chip');
  const label = stanceChipLabel(stance);
  el.classList.toggle('hidden', label === null);
  el.textContent = label ?? '';
}

export function setOverwatchChip(armed: boolean): void {
  const el = requireElement('overwatch-chip');
  el.classList.toggle('hidden', !armed);
  el.textContent = 'OVERWATCH ARMED';
}

export function setChargeReadout(count: number): void {
  const el = requireElement('charge-chip');
  el.classList.toggle('hidden', count === 0);
  el.textContent = `CHARGES: ${count}`;
}

export function setPileReadout(counts: { draw: number; discard: number } | null): void {
  const el = requireElement('pile-chip');
  el.classList.toggle('hidden', counts === null);
  el.textContent = counts === null ? '' : `DRAW ${counts.draw} / DISCARD ${counts.discard}`;
}

export function setCrusadePlate(crusade: CrusadeId | null): void {
  const el = requireElement('crusade-plate');
  el.classList.toggle('hidden', crusade === null);
  el.textContent = crusade === null ? '' : CRUSADES[crusade].name;
}

export interface BossPlateView {
  name: string;
  hp: number;
  maxHp: number;
  phase: string | null;
  repair: number | null;
}

export function bossPlateLabel(view: BossPlateView): string {
  const hp = Math.min(view.hp, view.maxHp);
  return (
    `${view.name} - HP ${hp}/${view.maxHp}` +
    (view.phase !== null ? ` - ${view.phase}` : '') +
    (view.repair !== null && view.repair > 0 ? ` - REPAIRS ${view.repair}` : '')
  );
}

export function setBossPlate(view: BossPlateView | null): void {
  const el = requireElement('boss-plate');
  el.classList.toggle('hidden', view === null);
  el.textContent = view === null ? '' : bossPlateLabel(view);
  el.setAttribute(
    'title',
    view === null
      ? ''
      : "THE ROOM MASTER - THE NAME CHIP CARRIES ITS REMAINING HULL OUT OF ITS FULL POOL. EMPTY IT AND THE ROOM FALLS.",
  );
}

export interface PriestStatusPip {
  label: string;
  countdown: number | null;
}

export function priestStatusLabel(pips: PriestStatusPip[]): string {
  return pips
    .map((pip) => (pip.countdown !== null ? `${pip.label} ${pip.countdown}` : pip.label))
    .join(' - ');
}

export function setPriestStatus(pips: PriestStatusPip[]): void {
  const el = requireElement('priest-status');
  el.classList.toggle('hidden', pips.length === 0);
  el.textContent = priestStatusLabel(pips);
}

export function comboCost(cost: number, combo: boolean): number {
  return combo ? Math.max(0, cost - 1) : cost;
}

function cardArtMarkup(card: CardDef): string {
  const parents = parseFusedId(card.id);
  const img = parents
    ? parents
        .map((id, i) => `<img class="artimg half half-${i}" src="${ART_ROOT}card-${id}.png" alt="" aria-hidden="true">`)
        .join('')
    : `<img class="artimg" src="${ART_ROOT}card-${card.id}.png" alt="" aria-hidden="true">`;
  const seal = cardHasSeal(card) ? '<i class="seal" aria-hidden="true"></i>' : '';
  return `<span class="art pending${parents ? ' fused' : ''}"><i class="cog" aria-hidden="true"></i>${img}${seal}</span>`;
}

const artWatched = new WeakSet<HTMLElement>();

function watchCardArt(host: HTMLElement): void {
  if (artWatched.has(host)) return;
  artWatched.add(host);
  const plateOf = (target: EventTarget | null): HTMLElement | null => {
    if (!(target instanceof HTMLImageElement) || !target.classList.contains('artimg')) return null;
    return target.closest<HTMLElement>('.art');
  };
  host.addEventListener(
    'load',
    (ev) => {
      plateOf(ev.target)?.classList.remove('pending');
    },
    true,
  );
  host.addEventListener(
    'error',
    (ev) => {
      const plate = plateOf(ev.target);
      if (plate) (ev.target as HTMLImageElement).style.visibility = 'hidden';
    },
    true,
  );
}

function settleCardArt(el: HTMLElement): void {
  for (const img of el.querySelectorAll<HTMLImageElement>('img.artimg')) {
    if (img.complete && img.naturalWidth > 0) {
      img.closest<HTMLElement>('.art')?.classList.remove('pending');
    }
  }
}

function cardMarkup(card: CardDef, kindLabel: string, doctrineTag: string | null, upgrade: UpgradedCardView | null, combo = false, locked = false, price: number | null = null): string {
  const cost = price ?? comboCost(upgrade ? upgrade.cost : card.cost, combo);
  const free = cost === 0;
  return (
    `<span class="namebar${card.hpCost ? ' flesh' : ''}">` +
    `<span class="name">${card.name}</span>` +
    `<span class="cost${free ? ' free' : ''}">${free ? 'FREE' : cost}</span>` +
    (card.hpCost ? `<span class="hpcost">${card.hpCost} HP</span>` : '') +
    `</span>` +
    `<span class="kind"><i class="sigil" aria-hidden="true"></i>${wrapKeywords(kindLabel)}` +
    (upgrade?.sanctified ? '<span class="upgradetag sanctified">SANCTIFIED</span>' : '') +
    (upgrade?.tuned ? '<span class="upgradetag tuned">TUNED</span>' : '') +
    (combo ? '<span class="upgradetag combo">COMBO</span>' : '') +
    (locked ? '<span class="upgradetag scrambled">SCRAMBLED</span>' : '') +
    (doctrineTag ? `<span class="doctrine">${wrapKeywords(doctrineTag)}</span>` : '') +
    `</span>` +
    cardArtMarkup(card) +
    `<p class="blurb">${wrapKeywords(card.blurb)}` +
    (upgrade?.bonusLabel ? `<span class="bonus">${upgrade.bonusLabel}</span>` : '') +
    `</p>`
  );
}

const CARD_BLURB_LINE_HEIGHTS = ['1.3', '1.2', '1.1'];

function measuredFontPx(el: HTMLElement, fallbackPx: number): number {
  const computed = typeof getComputedStyle === 'function'
    ? Number.parseFloat(getComputedStyle(el).fontSize)
    : Number.NaN;
  return Number.isFinite(computed) && computed > 0 ? computed : fallbackPx;
}

function shrinkTextToFloor(el: HTMLElement, floorPx: number, overflowing: () => boolean): void {
  let px = Math.max(measuredFontPx(el, floorPx), floorPx);
  while (px > floorPx && overflowing()) {
    px = Math.max(floorPx, px - 0.5);
    el.style.fontSize = `${px}px`;
  }
}

function fitCardText(el: HTMLElement): void {
  const floor = currentTextFloorPx();
  const name = el.querySelector<HTMLElement>('.name');
  if (name) {
    shrinkTextToFloor(name, floor, () => name.scrollWidth > name.clientWidth);
  }
  const kind = el.querySelector<HTMLElement>('.kind');
  if (kind) {
    for (const tracking of ['1.5px', '1px', '0.5px', '0px']) {
      if (kind.scrollWidth <= kind.clientWidth) break;
      kind.style.letterSpacing = tracking;
    }
    const doctrine = kind.querySelector<HTMLElement>('.doctrine');
    if (doctrine && kind.scrollWidth > kind.clientWidth) {
      doctrine.style.display = 'none';
    }
    shrinkTextToFloor(kind, floor, () => kind.scrollWidth > kind.clientWidth);
  }
  const blurb = el.querySelector<HTMLElement>('.blurb');
  if (blurb) {
    const overflowing = () => blurb.scrollHeight > blurb.clientHeight;
    shrinkTextToFloor(blurb, floor, overflowing);
    for (const lineHeight of CARD_BLURB_LINE_HEIGHTS) {
      if (!overflowing()) break;
      blurb.style.lineHeight = lineHeight;
    }
  }
}

export function refitHandCards(): void {
  const host = document.getElementById('hand');
  if (!host) return;
  for (const card of host.querySelectorAll<HTMLElement>('.card')) {
    const name = card.querySelector<HTMLElement>('.name');
    const kind = card.querySelector<HTMLElement>('.kind');
    const blurb = card.querySelector<HTMLElement>('.blurb');
    if (name) name.style.fontSize = '';
    if (kind) {
      kind.style.letterSpacing = '';
      kind.style.fontSize = '';
      const doctrine = kind.querySelector<HTMLElement>('.doctrine');
      if (doctrine) doctrine.style.display = '';
    }
    if (blurb) {
      blurb.style.fontSize = '';
      blurb.style.lineHeight = '';
    }
    fitCardText(card);
  }
}

interface TipInfo {
  name: string;
  cost: string | null;
  kind: string;
  blurb: string;
  gesture: string | null;
}

function cardTip(card: CardDef, kindLabel: string, doctrineTag: string | null, upgrade: UpgradedCardView | null, combo = false, price: number | null = null): TipInfo {
  const cost = price ?? comboCost(upgrade ? upgrade.cost : card.cost, combo);
  const tags = [
    upgrade?.sanctified ? 'SANCTIFIED' : null,
    upgrade?.tuned ? 'TUNED' : null,
    combo ? 'COMBO' : null,
    doctrineTag,
  ].filter((tag) => tag !== null);
  return {
    name: card.name,
    cost: `${cost}${card.hpCost ? ` +${card.hpCost} HP` : ''}`,
    kind: tags.length > 0 ? `${kindLabel} - ${tags.join(' - ')}` : kindLabel,
    blurb: upgrade?.bonusLabel ? `${card.blurb} (${upgrade.bonusLabel.toLowerCase()})` : card.blurb,
    gesture: isSelfCast(card) ? 'DOUBLE-CLICK TO SELF-CAST' : null,
  };
}

function relicTip(relic: RelicDef): TipInfo {
  return { name: relic.name, cost: null, kind: 'RELIC', blurb: relic.blurb, gesture: null };
}

function tipMarkup(info: TipInfo): string {
  return (
    `<span class="tip-name">${info.name}</span>` +
    (info.cost !== null ? `<span class="tip-cost">${info.cost}</span>` : '') +
    `<span class="tip-kind">${info.kind}</span>` +
    (info.gesture === null ? '' : `<span class="tip-gesture">${info.gesture}</span>`) +
    `<p class="tip-blurb">${wrapKeywords(info.blurb)}</p>`
  );
}

export function handCardClass(
  upgrade: UpgradedCardView,
  slot: number,
  selectedSlot: number | null,
  energy: number,
  combo = false,
  locked = false,
  stagedSlot: number | null = null,
  price: number | null = null,
): string {
  return (
    'card' +
    (upgrade.sanctified ? ' sanctified' : '') +
    (upgrade.tuned ? ' tuned' : '') +
    (combo ? ' combo' : '') +
    (slot === selectedSlot ? ' selected' : '') +
    (slot === stagedSlot ? ' staged' : '') +
    ((price ?? comboCost(upgrade.cost, combo)) > energy ? ' dead' : '') +
    (locked ? ' scrambled' : '')
  );
}

export function handCardSlotOf(target: EventTarget | null): number | null {
  if (!(target instanceof Element)) return null;
  const card = target.closest<HTMLElement>('.card');
  if (card === null || card.dataset.slot === undefined) return null;
  return Number(card.dataset.slot);
}

const HAND_COMFORT_CARDS = 8;
const HAND_BASE_GAP_PX = 14;
const HAND_GAP_STEP_PX = 14;
const HAND_MIN_GAP_PX = -70;
const HAND_SCALE_STEP = 0.025;
const HAND_MIN_SCALE = 0.75;
const HAND_FIT_FLOOR_SCALE = 0.5;
const HAND_CARD_WIDTH_PX = 168;
export const HAND_DEFAULT_WIDTH_PX = 1920;

export interface HandFan {
  gapPx: number;
  scale: number;
}

export function handFan(count: number, containerWidth = HAND_DEFAULT_WIDTH_PX): HandFan {
  const extra = Math.max(0, count - HAND_COMFORT_CARDS);
  const gapPx = Math.max(HAND_MIN_GAP_PX, HAND_BASE_GAP_PX - extra * HAND_GAP_STEP_PX);
  const rampScale = Math.max(HAND_MIN_SCALE, 1 - extra * HAND_SCALE_STEP);
  const fitScale = (containerWidth - (count - 1) * gapPx) / (count * HAND_CARD_WIDTH_PX);
  const scale = Math.min(rampScale, Math.max(HAND_FIT_FLOOR_SCALE, fitScale));
  return { gapPx, scale };
}

export function setHand(
  cards: CardDef[],
  energy: number,
  selectedSlot: number | null,
  canvas: HTMLCanvasElement,
  handlers: HandHandlers,
  upgrades: UpgradeMap = {},
  comboKinds: readonly string[] = [],
  lockedCards: readonly string[] = [],
  stagedSlot: number | null = null,
  prices: readonly number[] = [],
): void {
  const hand = requireElement('hand');
  hand.textContent = '';
  watchCardArt(hand);
  hideTip();
  const fan = handFan(cards.length, hand.clientWidth || HAND_DEFAULT_WIDTH_PX);
  hand.style.gap = '0px';
  const locksLeft = new Map<string, number>();
  for (const id of lockedCards) locksLeft.set(id, (locksLeft.get(id) ?? 0) + 1);
  for (let slot = 0; slot < cards.length; slot++) {
    const card = cards[slot]!;
    const combo = comboKinds.includes(card.kind);
    const locked = (locksLeft.get(card.id) ?? 0) > 0;
    if (locked) locksLeft.set(card.id, locksLeft.get(card.id)! - 1);
    const price = prices[slot] ?? null;
    const upgrade = upgradedCardView(card, { upgrades });
    const el = document.createElement('div');
    el.className = handCardClass(upgrade, slot, selectedSlot, energy, combo, locked, stagedSlot, price);
    el.dataset.slot = String(slot);
    el.innerHTML = cardMarkup(card, cardKindLabel(card), cardDoctrineTag(card), upgrade, combo, locked, price);
    el.style.setProperty('--doctrine-color', doctrineColor(doctrineOf(card.id)));
    el.style.marginLeft = slot === 0 ? '' : `${fan.gapPx}px`;
    el.style.zoom = String(fan.scale);
    hand.appendChild(el);
    fitCardText(el);
    settleCardArt(el);
    if (!locked) attachCard(el, slot, card.id, canvas, handlers);
    else el.addEventListener('click', () => handlers.onLockedSelect?.(slot, card.id));
    attachTip(el, cardTip(card, cardKindLabel(card), cardDoctrineTag(card), upgrade, combo, price));
  }
}

export function setHandNote(note: string | null): void {
  const hand = requireElement('hand');
  document.getElementById('hand-note')?.remove();
  if (note === null) return;
  const el = document.createElement('p');
  el.id = 'hand-note';
  el.textContent = note;
  hand.appendChild(el);
}

export type RewardChoice =
  | { kind: 'card'; card: CardDef; doctrine: string | null }
  | { kind: 'relic'; relic: RelicDef };

export interface RewardHandlers {
  onTake(cardId: string): void;
}

export function deckLabel(size: number, cap: number): string {
  return `DECK ${size}/${cap}`;
}

export function setDeckLabel(size: number, cap: number): void {
  requireElement('reward-deck').textContent = deckLabel(size, cap);
}

export function setHandDeckLabel(size: number, cap: number): void {
  requireElement('hand-deck').textContent = deckLabel(size, cap);
}

function relicMarkup(relic: RelicDef): string {
  return (
    `<span class="namebar">` +
    `<span class="name">${relic.name}</span>` +
    `</span>` +
    `<span class="kind"><i class="sigil" aria-hidden="true"></i>RELIC</span>` +
    `<span class="emblem"><i class="medallion" aria-hidden="true"></i></span>` +
    `<p class="blurb">${relic.blurb}</p>`
  );
}

export function setRewardCards(choices: RewardChoice[], handlers: RewardHandlers, upgrades: UpgradeMap = {}): void {
  const host = requireElement('reward-cards');
  host.textContent = '';
  watchCardArt(host);
  for (const choice of choices) {
    const el = document.createElement('div');
    let rewardId: string;
    if (choice.kind === 'relic') {
      el.className = 'card reward relic';
      el.innerHTML = relicMarkup(choice.relic);
      rewardId = choice.relic.id;
      attachTip(el, relicTip(choice.relic), rewardTipMinTop);
    } else {
      const kindLabel = cardKindLabel(choice.card);
      const doctrineTag = cardDoctrineTag(choice.card)
        ?? (choice.doctrine ? choice.doctrine.toUpperCase() : null);
      const upgrade = upgradedCardView(choice.card, { upgrades });
      el.className =
        'card reward' +
        (upgrade.sanctified ? ' sanctified' : '') +
        (upgrade.tuned ? ' tuned' : '');
      el.innerHTML = cardMarkup(choice.card, kindLabel, doctrineTag, upgrade, false, false, choice.card.cost);
      el.style.setProperty(
        '--doctrine-color',
        doctrineColor(doctrineOf(choice.card.id) ?? (choice.doctrine as DoctrineId | null)),
      );
      rewardId = choice.card.id;
      attachTip(el, cardTip(choice.card, kindLabel, doctrineTag, upgrade), rewardTipMinTop);
    }
    const take = document.createElement('button');
    take.type = 'button';
    take.textContent = 'TAKE';
    take.addEventListener('click', () => handlers.onTake(rewardId));
    el.appendChild(take);
    host.appendChild(el);
    settleCardArt(el);
    if (rewardId) fitCardText(el);
  }
}

export interface DeckEntry {
  name: string;
  count: number;
  sanctified?: boolean;
  tuned?: boolean;
}

export interface DeckGroup {
  kind: CardKind;
  entries: DeckEntry[];
}

export function deckGroups(deck: string[], defs: CardDef[], upgrades: UpgradeMap = {}): DeckGroup[] {
  const counts = new Map<string, number>();
  for (const id of deck) counts.set(id, (counts.get(id) ?? 0) + 1);
  return KIND_ORDER.map((kind) => ({
    kind,
    entries: defs
      .filter((def) => def.kind === kind && counts.has(def.id))
      .map((def) => {
        const entry: DeckEntry = { name: def.name, count: counts.get(def.id)! };
        if (upgradeBonus(upgrades, def.id) > 0) entry.sanctified = true;
        if (upgrades[def.id] === 'tune') entry.tuned = true;
        return entry;
      }),
  })).filter((group) => group.entries.length > 0);
}

export function synergyPayoff(id: DoctrineId): string {
  switch (id) {
    case 'sanctifier': return 'SANCTIFIED GROUND DEALS +3';
    case 'lash-dancer': return 'RITES DEAL +1 DAMAGE';
    case 'warden': return 'ARMOR EACH ROUND SCALES WITH WARDEN CARDS';
    case 'skirmisher': return 'HAND SIZE 6';
    case 'litanist': return 'STATUS APPLICATIONS GAIN +1 STACK';
    case 'entropy-weaver': return 'ENDING A TURN BELOW HALF HP GRANTS 1 ARMOR';
    case 'purgation': return 'CLEANSING EFFECTS ALSO WEAKEN 1';
    case 'transcendent': return 'PAID HP CLEANSES 1 STACK';
    case 'cantor': return '5TH CANTICLE GRANTS +1 ENERGY EACH ROUND';
    case 'datasmith': return 'TURRETS STRIKE 1 TILE FURTHER';
  }
}

export const DECK_SYNERGY_RULE =
  'Four cards of one seal kindle its synergy; the spoils favor the dominant seal, drawing its aligned rites at 0.6 weight and every other rite at 0.4.';

export function synergyBlock(synergies: DoctrineId[]): string {
  if (synergies.length === 0) return '';
  return (
    '<p class="deck-kind">ACTIVE SYNERGIES</p>' +
    synergies
      .map(
        (id) =>
          `<p class="deck-entry synergy-entry"><span class="synergy-doctrine">${id.toUpperCase()}</span>` +
          ` - ${synergyPayoff(id)}</p>`,
      )
      .join('')
  );
}

export function setDeckViewer(
  deck: string[],
  relics: string[],
  upgrades: UpgradeMap = {},
  fusedCards: CardDef[] = [],
): void {
  const relicSection = relics
    .map((id) => RELICS[id])
    .filter((relic) => relic !== undefined)
    .map((relic) => `<p class="deck-entry">${relic.name}<span class="deck-blurb"> - ${wrapKeywords(relic.blurb)}</span></p>`)
    .join('');
  const groups = deckGroups(deck, [...CARDS, ...fusedCards], upgrades);
  const markup =
    (relicSection ? `<p class="deck-kind">RELICS</p>${relicSection}` : '') +
    groups
      .map(
        (group) =>
          `<p class="deck-kind">${group.kind.toUpperCase()}</p>` +
          group.entries
            .map((entry) =>
              `<p class="deck-entry">${entry.name}${entry.count > 1 ? ` x${entry.count}` : ''}` +
              (entry.sanctified ? '<span class="upgradetag sanctified">SANCTIFIED</span>' : '') +
              (entry.tuned ? '<span class="upgradetag tuned">TUNED</span>' : '') +
              `</p>`,
            )
            .join(''),
      )
      .join('') +
    `<p class="deck-entry">${DECK_SYNERGY_RULE}</p>` +
    synergyBlock(doctrineSynergies(deck));
  requireElement('deck-viewer-list').innerHTML = markup;
}

export interface UpgradePickerState {
  deck: string[];
  upgrades: UpgradeMap;
  selectedId: string | null;
  kind: UpgradeKind | null;
  tunesUsed: number;
  tuneSlotsBonus: number;
  fusedCards?: CardDef[];
  parts?: number;
  fusionCost?: number;
  fusing?: boolean;
  fusionFirstId?: string | null;
}

export interface UpgradePickerHandlers {
  onSelect(cardId: string): void;
  onKind(kind: UpgradeKind): void;
  onConfirm(): void;
  onBack(): void;
  onLeave(): void;
  onFuse?(): void;
}

const AFTER_HEADINGS: Record<UpgradeKind, string> = { sanctify: 'AS BLESSED', tune: 'AS TUNED' };
const CONFIRM_LABELS: Record<UpgradeKind, string> = {
  sanctify: 'SEAL THE BLESSING',
  tune: 'SEAL THE TUNE',
};
const REFUSAL_LINES: Record<Exclude<UpgradeRefusal, null>, string> = {
  'already-upgraded': 'ONE BLESSING PER RITE - ALREADY RECLAIMED',
  'no-tune-slots': 'NO TUNE SLOTS REMAIN THIS RUN',
  'no-bless-number': 'THE FORGE FINDS NO NUMBER TO BLESS',
};

function pickerRun(state: UpgradePickerState): Upgradable {
  return {
    upgrades: state.upgrades,
    tunesUsed: state.tunesUsed,
    tuneSlotsBonus: state.tuneSlotsBonus,
    fusedCards: state.fusedCards,
  };
}

function pickerResolvedCard(id: string, state: UpgradePickerState): CardDef | null {
  return resolveCard(id, state.fusedCards);
}

export function fusionCostOf(state: UpgradePickerState): number {
  return state.fusionCost ?? FUSION_COST;
}

function fusionDemandLine(state: UpgradePickerState): string {
  const cost = fusionCostOf(state);
  return cost === 0
    ? "THE SACRISTY KEY FORGOES THE PRICE - ONE DECK SLOT FOR TWO AND THE SHRINE'S ONLY RITE"
    : `THE RITE DEMANDS ${cost} PARTS, ONE DECK SLOT FOR TWO, AND THE SHRINE'S ONLY RITE`;
}

export function fusionReady(state: UpgradePickerState): boolean {
  const unfused = state.deck.filter((id) => !isFusedId(id)).length;
  return (state.parts ?? 0) >= fusionCostOf(state) && unfused >= 2;
}

export function fusionPreviewMarkup(state: UpgradePickerState): string {
  const first = state.fusionFirstId ? pickerResolvedCard(state.fusionFirstId, state) : null;
  if (!first) return '<p class="preview-hint">SELECT THE FIRST RITE TO UNIFY</p>';
  const second = state.selectedId ? pickerResolvedCard(state.selectedId, state) : null;
  if (!second) {
    return (
      `<div class="upgrade-side before"><p class="side-heading">FIRST HALF</p>` +
      compactCardMarkup(first, first.cost) +
      `</div>` +
      '<p class="preview-hint">SELECT THE SECOND RITE TO UNIFY</p>'
    );
  }
  const unified: CardDef = {
    id: 'fused-preview',
    name: 'UNIFIED LITANY',
    cost: fusedCost(first, second),
    kind: first.kind,
    blurb: `${first.blurb} ${second.blurb}`,
    effect: first.effect,
  };
  return (
    `<div class="upgrade-compare">` +
    `<div class="upgrade-side before"><p class="side-heading">FIRST HALF</p>` +
    compactCardMarkup(first, first.cost) +
    `</div>` +
    '<i class="upgrade-arrow" aria-hidden="true"></i>' +
    `<div class="upgrade-side before"><p class="side-heading">SECOND HALF</p>` +
    compactCardMarkup(second, second.cost) +
    `</div>` +
    '<i class="upgrade-arrow" aria-hidden="true"></i>' +
    `<div class="upgrade-side after"><p class="side-heading">AS UNIFIED</p>` +
    previewCardMarkup(unified, unified.cost) +
    `<p class="upgrade-delta">${fusionDemandLine(state)}</p>` +
    `</div>` +
    `</div>`
  );
}

function compactCardMarkup(card: CardDef, cost: number): string {
  return (
    `<div class="preview-card">` +
    `<span class="preview-namebar">` +
    `<span class="preview-name">${card.name}</span>` +
    `<span class="cost">${cost}</span>` +
    `</span>` +
    `<p class="preview-blurb">${wrapKeywords(card.blurb)}</p>` +
    `</div>`
  );
}

export function previewCardMarkup(
  card: CardDef,
  cost: number,
  delta: { costChanged?: boolean; bonusLabel?: string | null; tag?: 'sanctified' | 'tuned' | null } = {},
): string {
  const doctrineTag = cardDoctrineTag(card);
  return (
    `<div class="preview-card${delta.tag ? ` ${delta.tag}` : ''}" style="--doctrine-color: ${doctrineColor(doctrineOf(card.id))}">` +
    `<span class="namebar${card.hpCost ? ' flesh' : ''}">` +
    `<span class="name">${card.name}</span>` +
    `<span class="cost${delta.costChanged ? ' changed' : ''}">${cost}</span>` +
    (card.hpCost ? `<span class="hpcost">${card.hpCost} HP</span>` : '') +
    `</span>` +
    `<span class="kind"><i class="sigil" aria-hidden="true"></i>${wrapKeywords(cardKindLabel(card))}` +
    (delta.tag ? `<span class="upgradetag ${delta.tag}">${delta.tag.toUpperCase()}</span>` : '') +
    (doctrineTag ? `<span class="doctrine">${wrapKeywords(doctrineTag)}</span>` : '') +
    `</span>` +
    cardArtMarkup(card) +
    `<p class="blurb">${wrapKeywords(card.blurb)}` +
    (delta.bonusLabel ? `<span class="bonus">${delta.bonusLabel}</span>` : '') +
    `</p>` +
    `</div>`
  );
}

export const PURGE_WARNING = 'THIS RITE WILL BE DESTROYED - CONFIRM TO STRIP';

export function purgePreviewMarkup(card: CardDef): string {
  return `<p class="side-heading purge-warning">${PURGE_WARNING}</p>` + previewCardMarkup(card, card.cost);
}

export function renderPreviewMarkup(host: HTMLElement, markup: string): void {
  watchCardArt(host);
  host.innerHTML = markup;
  settleCardArt(host);
}

export function upgradePreviewMarkup(state: UpgradePickerState): string {
  const run = pickerRun(state);
  const budget = TUNE_SLOTS_PER_RUN + (state.tuneSlotsBonus ?? 0);
  let markup = `<p class="preview-tunes">TUNES LEFT ${tunesLeft(run)} OF ${budget}</p>`;
  const card = state.selectedId ? pickerResolvedCard(state.selectedId, state) : null;
  if (!card) {
    return markup + '<p class="preview-hint">SELECT A RITE TO PREVIEW ITS RECLAMATION</p>';
  }
  const sanctify = upgradePreview(card, run, 'sanctify');
  const tune = upgradePreview(card, run, 'tune');
  for (const refusal of [sanctify.refusal, tune.refusal]) {
    if (refusal !== null) markup += `<p class="preview-warning">${REFUSAL_LINES[refusal]}</p>`;
  }
  if (state.kind === null) {
    return (
      markup +
      `<div class="upgrade-side before"><p class="side-heading">AS PRAYED</p>` +
      previewCardMarkup(card, sanctify.costBefore) +
      `</div>` +
      '<p class="preview-hint">CHOOSE SANCTIFY OR TUNE</p>'
    );
  }
  const preview = state.kind === 'sanctify' ? sanctify : tune;
  const afterCard =
    state.kind === 'tune'
      ? previewCardMarkup(card, preview.costAfter, {
          costChanged: preview.costAfter !== preview.costBefore,
          tag: 'tuned',
        })
      : previewCardMarkup(card, preview.costAfter, { bonusLabel: preview.bonusLabel, tag: 'sanctified' });
  const delta =
    state.kind === 'tune'
      ? `<p class="upgrade-delta">${
          preview.costAfter !== preview.costBefore
            ? 'COSTS 1 LESS ENERGY'
            : 'ALREADY PRAYED AT ZERO ENERGY'
        }</p>`
      : '';
  return (
    markup +
    `<div class="upgrade-compare">` +
    `<div class="upgrade-side before"><p class="side-heading">AS PRAYED</p>` +
    previewCardMarkup(card, preview.costBefore) +
    `</div>` +
    '<i class="upgrade-arrow" aria-hidden="true"></i>' +
    `<div class="upgrade-side after"><p class="side-heading">${AFTER_HEADINGS[state.kind]}</p>` +
    afterCard +
    delta +
    `</div>` +
    `</div>`
  );
}

function pickerButton(
  host: HTMLElement,
  label: string,
  extraClass: string,
  enabled: boolean,
  onClick: () => void,
): void {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = extraClass;
  button.textContent = label;
  button.disabled = !enabled;
  button.addEventListener('click', onClick);
  host.appendChild(button);
}

export function renderUpgradeRows(
  host: HTMLElement,
  deck: string[],
  run: Upgradable,
  selectedId: string | null,
  onSelect: (cardId: string) => void,
  disableSpent: boolean,
  hideIds?: (cardId: string) => boolean,
): void {
  host.textContent = '';
  for (const entry of upgradeEntries(deck, run)) {
    if (hideIds && hideIds(entry.id)) continue;
    const spent = entry.sanctified || entry.tuned;
    const row = document.createElement('button');
    row.type = 'button';
    row.className =
      'upgrade-entry' +
      (entry.id === selectedId ? ' selected' : '') +
      (spent ? ' spent' : '');
    row.disabled = disableSpent && spent;
    row.innerHTML =
      `<span class="entry-name">${entry.name}${entry.count > 1 ? ` x${entry.count}` : ''}</span>` +
      `<span class="entry-cost">COST ${entry.cost}</span>` +
      (entry.sanctified ? '<span class="upgradetag sanctified">SANCTIFIED</span>' : '') +
      (entry.tuned ? '<span class="upgradetag tuned">TUNED</span>' : '');
    if (!disableSpent || !spent) row.addEventListener('click', () => onSelect(entry.id));
    host.appendChild(row);
  }
}
//here
export function renderUpgradePicker(
  listHost: HTMLElement,
  previewHost: HTMLElement,
  actionsHost: HTMLElement,
  state: UpgradePickerState,
  handlers: UpgradePickerHandlers,
  leaveLabel: string,
): void {
  const run = pickerRun(state);
  renderUpgradeRows(
    listHost,
    state.deck,
    run,
    state.selectedId,
    handlers.onSelect,
    true,
    state.fusing ? isFusedId : undefined,
  );
  renderPreviewMarkup(previewHost, state.fusing ? fusionPreviewMarkup(state) : upgradePreviewMarkup(state));
  actionsHost.textContent = '';
  const card = state.selectedId ? pickerResolvedCard(state.selectedId, state) : null;
  if (state.fusing) {
    pickerButton(actionsHost, 'SEAL THE UNIFICATION', 'confirm', true, handlers.onConfirm);
    pickerButton(actionsHost, 'CHOOSE ANOTHER RITE', 'back', true, handlers.onBack);
  } else if (state.kind === null) {
    pickerButton(
      actionsHost,
      'SANCTIFY',
      'kind-sanctify',
      card !== null && upgradePreview(card, run, 'sanctify').allowed,
      () => handlers.onKind('sanctify'),
    );
    pickerButton(
      actionsHost,
      'TUNE',
      'kind-tune',
      card !== null && upgradePreview(card, run, 'tune').allowed,
      () => handlers.onKind('tune'),
    );
    if (handlers.onFuse) {
      pickerButton(actionsHost, 'RITE OF UNIFICATION', 'kind-fuse', true, handlers.onFuse);
    }
  } else {
    pickerButton(actionsHost, CONFIRM_LABELS[state.kind], 'confirm', true, handlers.onConfirm);
    pickerButton(actionsHost, 'CHOOSE ANOTHER RITE', 'back', true, handlers.onBack);
  }
  pickerButton(actionsHost, leaveLabel, 'leave', true, handlers.onLeave);
}

export function showDeckViewer(show: boolean): void {
  requireElement('deck-viewer').classList.toggle('hidden', !show);
}

export function renderPurgeList(
  host: HTMLElement,
  deck: string[],
  run: Upgradable,
  onRemove: (cardId: string) => void,
  pendingPurge: string | null = null,
): void {
  host.textContent = '';
  for (const entry of upgradeEntries(deck, run)) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'upgrade-entry' + (entry.id === pendingPurge ? ' purge-confirm' : '');
    row.innerHTML =
      `<span class="entry-name">${entry.name}${entry.count > 1 ? ` x${entry.count}` : ''}</span>` +
      `<span class="entry-cost">${entry.id === pendingPurge ? 'CONFIRM' : 'REMOVE'}</span>` +
      (entry.sanctified ? '<span class="upgradetag sanctified">SANCTIFIED</span>' : '') +
      (entry.tuned ? '<span class="upgradetag tuned">TUNED</span>' : '');
    row.addEventListener('click', () => onRemove(entry.id));
    host.appendChild(row);
  }
}

export interface CodexIndexRow {
  id: string;
  name: string;
  unlocked: boolean;
  selected: boolean;
}

export function renderCodexIndex(
  host: HTMLElement,
  rows: CodexIndexRow[],
  onSelect: (id: string) => void,
): void {
  host.textContent = '';
  for (const row of rows) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className =
      'codex-entry' + (row.unlocked ? '' : ' locked') + (row.selected ? ' selected' : '');
    el.textContent = row.unlocked ? row.name : 'UNRECLAIMED DATA';
    el.addEventListener('click', () => onSelect(row.id));
    host.appendChild(el);
  }
}

export function renderGlossaryIndex(
  host: HTMLElement,
  selectedTerm: string | null,
  onSelect: (term: string) => void,
): void {
  host.textContent = '';
  for (const entry of [...GLOSSARY, ...DOCTRINE_DOCS]) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'codex-entry' + (entry.term === selectedTerm ? ' selected' : '');
    el.textContent = entry.term;
    el.addEventListener('click', () => onSelect(entry.term));
    host.appendChild(el);
  }
}

export function setGlossaryDetail(entry: GlossaryEntry): void {
  const host = requireElement('codex-detail');
  host.innerHTML =
    '<p class="codex-term">' + entry.term + '</p>' +
    '<p class="codex-gloss">' + entry.text + '</p>';
}

export function renderTerrainIndex(
  host: HTMLElement,
  selectedId: string | null,
  onSelect: (id: string) => void,
): void {
  host.textContent = '';
  for (const entry of TERRAIN) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'codex-entry' + (entry.id === selectedId ? ' selected' : '');
    el.textContent = entry.name;
    el.addEventListener('click', () => onSelect(entry.id));
    host.appendChild(el);
  }
}

export function setTerrainDetail(entry: TerrainEntry): void {
  const host = requireElement('codex-detail');
  const portrait =
    '<span class="codex-portrait-frame"><canvas id="terrain-portrait" width="240" height="240"></canvas></span>';
  host.innerHTML =
    portrait +
    '<p class="codex-term">' + entry.name + '</p>' +
    '<p class="codex-gloss">' + entry.text + '</p>';
}

export interface CodexDetail {
  unlocked: boolean;
  name: string;
  threat: string;
  stats: Array<[string, string]>;
  mechanics: string[];
  note: string | null;
  phase2: string[] | null;
  tactic: string | null;
  lore: string[];
}

export function codexDetailHtml(detail: CodexDetail): string {
  if (!detail.unlocked) {
    return (
      '<span class="codex-portrait-frame locked">' +
      '<canvas id="codex-portrait" width="240" height="240"></canvas>' +
      '<span class="codex-locked-glyph" aria-hidden="true">?</span></span>' +
      '<p class="codex-locked">DESTROY ONE OF THESE MACHINES TO RECLAIM ITS DATA-SLATE</p>'
    );
  }
  const portrait =
    '<span class="codex-portrait-frame"><canvas id="codex-portrait" width="240" height="240"></canvas></span>';
  return (
    portrait +
    `<p class="codex-name">${detail.name}</p>` +
    `<p class="codex-threat">${detail.threat}</p>` +
    '<span class="codex-stats">' +
    detail.stats.map(([label, value]) =>
      `<span class="codex-stat"><span>${label}</span><span>${value}</span></span>`).join('') +
    '</span>' +
    detail.mechanics.map((line) => `<p class="codex-mechanic">${line}</p>`).join('') +
    (detail.note ? `<p class="codex-note">${detail.note}</p>` : '') +
    (detail.phase2 !== null
      ? detail.phase2.map((line) => `<p class="codex-mechanic phase2">${line}</p>`).join('')
      : '') +
    (detail.tactic !== null
      ? `<p class="codex-tactic"><span>DIRECTIVE</span>${detail.tactic}</p>`
      : '') +
    detail.lore.map((text) => `<p class="codex-lore">${text}</p>`).join('')
  );
}

export function setCodexDetail(detail: CodexDetail): void {
  requireElement('codex-detail').innerHTML = codexDetailHtml(detail);
}

export function setOverlaySummary(summary: RunSummary): void {
  const rows: Array<[string, string]> = [
    ['FLOORS CLEARED', String(summary.floorsCleared)],
    ['CHAMBERS CLEARED', String(summary.chambersCleared)],
    ['KILLS', String(summary.kills)],
    ['RELICS', String(summary.relics)],
    ['CARDS IN DECK', String(summary.deckSize)],
    ['INTEGRITY', String(summary.hp)],
    ['TURNS', String(summary.turns)],
  ];
  requireElement('overlay-summary').innerHTML =
    '<p class="summary-title">RUN RECORD</p>'
    + rows
      .map(([label, value]) => `<p class="summary-row"><span>${label}</span><span>${value}</span></p>`)
      .join('');
}

export function setOverlayCoda(text: string): void {
  const coda = requireElement('overlay-coda');
  coda.textContent = text;
  coda.classList.toggle('hidden', text === '');
}

function requireElement(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id} element`);
  return el;
}

export function scoreLabel(score: number): string {
  return `DATA-CRANZ: ${score}`;
}

export function bestLabel(best: number): string {
  return `BEST ${best}`;
}

export function scorePartLabel(part: ScoreComponent): string {
  return `${part.label} ${part.count} x ${part.weight}`;
}

export function scoreCrusadeLabel(breakdown: ScoreBreakdown): string {
  if (breakdown.crusade === null) return 'NO CRUSADE';
  return `${CRUSADES[breakdown.crusade].name} x ${breakdown.multiplier}`;
}

export function scoreBreakdownLabel(breakdown: ScoreBreakdown): string {
  return `${breakdown.components.map(scorePartLabel).join(' · ')} · ${scoreCrusadeLabel(breakdown)}`;
}

export function setOverlayScore(breakdown: ScoreBreakdown, best: number): void {
  requireElement('overlay-score').innerHTML =
    `<span class="score">${scoreLabel(breakdown.total)}</span><span class="best">${bestLabel(best)}</span>`
    + `<span class="score-breakdown">${scoreBreakdownLabel(breakdown)}</span>`;
}

export function clearOverlayScore(): void {
  requireElement('overlay-score').textContent = '';
}

const tip = () => requireElement('card-tip');

export interface Rect {
  top: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

export function tipPlacement(
  card: Rect,
  tip: Rect,
  hud: Rect,
  viewport: Rect,
  minTop = 4,
): { left: number; top: number } {
  const left = Math.min(
    Math.max(4, card.left + card.width / 2 - tip.width / 2),
    viewport.width - tip.width - 4,
  );
  const above = card.top - tip.height - 8;
  const overlapsHud = above + tip.height > hud.top && above < hud.bottom;
  const top = overlapsHud ? hud.top - tip.height - 4 : above;
  return { left, top: Math.max(minTop, top) };
}

function showTip(el: HTMLElement, info: TipInfo, minTop: number): void {
  const tipEl = tip();
  tipEl.innerHTML = tipMarkup(info);
  tipEl.classList.remove('hidden');
  const placement = tipPlacement(
    el.getBoundingClientRect(),
    tipEl.getBoundingClientRect(),
    document.getElementById('top-unit')?.getBoundingClientRect() ?? { top: 0, bottom: 0, left: 0, width: 0, height: 0 },
    { top: 0, bottom: window.innerHeight, left: 0, width: window.innerWidth, height: window.innerHeight },
    minTop,
  );
  tipEl.style.left = `${placement.left}px`;
  tipEl.style.top = `${placement.top}px`;
}

export function hideTip(): void {
  tip().classList.add('hidden');
}

function attachTip(el: HTMLElement, info: TipInfo, minTop: () => number = () => 4): void {
  el.addEventListener('pointerenter', () => showTip(el, info, minTop()));
  el.addEventListener('pointerleave', hideTip);
}

function rewardTipMinTop(): number {
  const title = document.getElementById('reward-title');
  if (title === null) return 4;
  return title.getBoundingClientRect().bottom + 6;
}

export const HOVER_INTENT_HINT = 'HOVER SHOWS ITS PLAN - THREAT OVERLAY PAINTS REACH';
let hoverIntentHintSpent = false;

export function hoverIntentHint(): string | null {
  if (hoverIntentHintSpent) return null;
  hoverIntentHintSpent = true;
  return HOVER_INTENT_HINT;
}

export function setRelics(relics: string[]): void {
  const host = requireElement('relics');
  host.textContent = '';
  hideTip();
  for (const id of relics) {
    const relic = RELICS[id];
    if (!relic) continue;
    const chip = document.createElement('span');
    chip.className = 'medallion relic-chip';
    chip.setAttribute('aria-label', relic.name);
    host.appendChild(chip);
    attachTip(chip, relicTip(relic));
  }
}

function pressHitsScrollableBlurb(target: EventTarget | null): boolean {
  const blurb = target instanceof Element ? target.closest<HTMLElement>('.card .blurb') : null;
  return blurb !== null && blurb.scrollHeight > blurb.clientHeight;
}

const CLICK_ECHO_MS = 250;

function attachCard(
  el: HTMLElement,
  slot: number,
  cardId: string,
  canvas: HTMLCanvasElement,
  handlers: HandHandlers,
): void {
  let ghost: HTMLElement | null = null;
  let startX = 0;
  let startY = 0;
  let lifted = false;
  let dragFromBlurb = false;
  let pointerGestureAt = -1e9;

  const selectTap = () => {
    const isDoubleTap = registerTap(slot, cardId);
    handlers.onSelect(slot, cardId);
    if (isDoubleTap) {
      handlers.onSelfCast(slot, cardId);
    }
  };

  const placeGhost = (ev: PointerEvent) => {
    if (!ghost) return;
    ghost.style.left = `${ev.clientX + 10}px`;
    ghost.style.top = `${ev.clientY + 10}px`;
  };

  const cleanup = () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onCancel);
    if (lifted) {
      el.classList.remove('lifted');
      handlers.onLand(slot, cardId);
    }
    ghost?.remove();
    ghost = null;
    lifted = false;
    dragFromBlurb = false;
  };

  const onMove = (ev: PointerEvent) => {
    if (!lifted) {
      if (dragFromBlurb) return;
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < DRAG_THRESHOLD_PX) return;
      lifted = true;
      el.classList.add('lifted');
      hideTip();
      ghost = el.cloneNode(true) as HTMLElement;
      ghost.className = 'card ghost';
      document.body.appendChild(ghost);
      handlers.onLift(slot, cardId);
    }
    placeGhost(ev);
  };

  const onUp = (ev: PointerEvent) => {
    const wasLifted = lifted;
    cleanup();
    pointerGestureAt = performance.now();
    if (wasLifted) {
      if (document.elementFromPoint(ev.clientX, ev.clientY) === canvas) {
        const rect = canvas.getBoundingClientRect();
        handlers.onDrop(slot, cardId, ev.clientX - rect.left, ev.clientY - rect.top);
      }
    } else {
      selectTap();
    }
  };

  const onCancel = () => cleanup();

  el.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    if (handlers.canBegin && !handlers.canBegin(slot, cardId)) return;
    dragFromBlurb = pressHitsScrollableBlurb(ev.target);
    ev.preventDefault();
    hideTip();
    try {
      el.setPointerCapture(ev.pointerId);
    } catch {
    }
    startX = ev.clientX;
    startY = ev.clientY;
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
  });

  el.addEventListener('click', (ev) => {
    if (performance.now() - pointerGestureAt < CLICK_ECHO_MS) return;
    if (handCardSlotOf(ev.target) !== slot) return;
    selectTap();
  });
}

export const UI_SCALE_REFERENCE = 1200;
export const UI_SCALE_MIN = 0.25;
export const MIN_BOARD_PX = 300;
export const CHROME_HEIGHT_PX = 340;
export const MIN_TEXT_PX = 10;

let activeTextFloorPx = MIN_TEXT_PX;

export function currentTextFloorPx(): number {
  return activeTextFloorPx;
}

export function textFloorFor(scale: number): number {
  return MIN_TEXT_PX / scale;
}

export function uiScaleFor(viewportWidth: number, viewportHeight = Number.POSITIVE_INFINITY): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return 1;
  const widthScale = viewportWidth / UI_SCALE_REFERENCE;
  const heightScale = Number.isFinite(viewportHeight) && viewportHeight > 0
    ? (viewportHeight - MIN_BOARD_PX) / CHROME_HEIGHT_PX
    : Number.POSITIVE_INFINITY;
  return Math.max(UI_SCALE_MIN, Math.min(1, widthScale, heightScale));
}

export function applyUiScale(viewportWidth: number, viewportHeight = Number.POSITIVE_INFINITY): void {
  const scale = uiScaleFor(viewportWidth, viewportHeight);
  activeTextFloorPx = textFloorFor(scale);
  document.documentElement.style.setProperty('--ui-scale', scale.toFixed(4));
  document.documentElement.style.setProperty('--text-min', `${activeTextFloorPx.toFixed(2)}px`);
}
