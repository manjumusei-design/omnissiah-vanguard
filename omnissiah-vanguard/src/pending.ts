import type { CardDef } from './cards';
import type { GridPos } from './projection';
import { cardEffects, effectTargetNeed } from './upgrades';

export type PendingAction =
  | { kind: 'move'; path: GridPos[] }
  | {
      kind: 'cast';
      cardId: string;
      targetUnitId: string | null;
      targetTile: GridPos | null;
      extraTile?: GridPos | null;
      extraUnitId?: string | null;
    };

export const CONFIRM_HINT = 'ENTER CONFIRMS - ESC CANCELS';
export const SELF_CAST_HINT = 'CHOOSE A TARGET - ENTER CONFIRMS SELF-CAST';

export function isSelfCast(card: CardDef): boolean {
  return cardEffects(card).every((effect) => effectTargetNeed(effect) === 'none');
}

export function armedCastStatus(card: CardDef, price: number | null = null, discounted = false): string {
  const hint = isSelfCast(card) ? SELF_CAST_HINT : CONFIRM_HINT;
  if (price === null) return `CONFIRM TO CAST - ${hint}`;
  const pricing = discounted
    ? `DISCOUNTED TO ${price === 0 ? 'FREE' : price}`
    : `COMBO REPEAT PRICED ${price}`;
  return `CONFIRM TO CAST - ${pricing} - ${hint}`;
}

export function needsSecondTurretTile(card: CardDef): boolean {
  return card.effect.kind === 'summonTurret' && card.effect.count === 2;
}

export function canConfirm(pending: PendingAction, energy: number, card: CardDef | undefined): boolean {
  if (pending.kind === 'move') return pending.path.length <= energy;
  if (card === undefined || card.cost > energy) return false;
  return !needsSecondTurretTile(card) || pending.extraTile != null;
}

export function pendingStatus(pending: PendingAction): string {
  if (pending.kind === 'move') {
    const tiles = pending.path.length;
    const noun = tiles === 1 ? 'TILE' : 'TILES';
    return `CONFIRM TO MOVE ${tiles} ${noun} FOR ${tiles} ENERGY - ${CONFIRM_HINT}`;
  }
  return `CONFIRM TO CAST - ${CONFIRM_HINT}`;
}

export function blocksNewAction(pending: PendingAction | null): boolean {
  return pending !== null;
}

export type ClickRoute = 'retarget-move' | 'attempt-cast' | 'blocked';

export function routeClick(
  pending: PendingAction | null,
  hasStagedCard: boolean,
  awaitingSecond: boolean,
): ClickRoute {
  if (awaitingSecond || hasStagedCard || pending?.kind === 'cast') return 'attempt-cast';
  return 'retarget-move';
}
