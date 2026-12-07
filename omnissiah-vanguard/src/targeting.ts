import { isBlocked } from './board';
import type { CardDef, CardEffect } from './cards';
import { ORK_IDS, type EnemyTypeId } from './enemies';
import {
  TURRET_CAP,
  TURRET_PLACE_RANGE,
  canMoveStep,
  castRange,
  chebyshev,
  coneTiles,
  isTileFree,
  lineTiles,
  losClear,
  tilesWithin,
  type CombatState,
} from './combat';
import type { PendingAction } from './pending';
import type { GridPos } from './projection';
import { tileKey } from './threat';
import {
  boostedCardEffects,
  cardTargetStages,
  effectTargetNeed,
  effectTileNeeds,
  resolveCard,
  upgradeBonus,
} from './upgrades';

export interface CastTargeting {
  tiles: Set<string>;
  enemies: Set<string>;
}

function effectTargeting(state: CombatState, effect: CardEffect, targeting: CastTargeting): void {
  const player = state.player.pos;
  switch (effect.kind) {
    case 'damage': {
      if (effect.shape === 'line') {
        for (const tile of lineTiles(state.board, player, castRange(state, effect.range))) {
          const key = tileKey(tile.x, tile.y);
          targeting.tiles.add(key);
          if (state.enemies.some((e) => e.hp > 0 && e.pos.x === tile.x && e.pos.y === tile.y)) {
            targeting.enemies.add(key);
          }
        }
      } else if (effect.shape === 'cone') {
        for (const tile of coneTiles(player, state.player.facing)) {
          if (!isBlocked(state.board, tile.x, tile.y)) targeting.tiles.add(tileKey(tile.x, tile.y));
        }
      } else if (effect.shape === 'arc1') {
        for (const enemy of state.enemies) {
          if (enemy.hp > 0 && chebyshev(player, enemy.pos) === 1) {
            targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
          }
        }
      } else {
        const range = castRange(state, effect.range);
        for (const enemy of state.enemies) {
          if (enemy.hp <= 0 || chebyshev(player, enemy.pos) > range) continue;
          if (effect.los && !losClear(state.board, player, enemy.pos)) continue;
          targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
        }
      }
      break;
    }
    case 'pull': {
      const range = castRange(state, effect.range);
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0 || chebyshev(player, enemy.pos) > range) continue;
        if (!losClear(state.board, player, enemy.pos)) continue;
        targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
    case 'sanctify': {
      const radius = effect.shape === 'tile' ? castRange(state, effect.range) : effect.range;
      for (const tile of tilesWithin(player, radius)) {
        if (!isBlocked(state.board, tile.x, tile.y)) targeting.tiles.add(tileKey(tile.x, tile.y));
      }
      break;
    }
    case 'canticleSanctify': {
      const radius = castRange(state, effect.range + Math.floor(state.canticlesCast / 2));
      for (const tile of tilesWithin(player, radius)) {
        if (!isBlocked(state.board, tile.x, tile.y)) targeting.tiles.add(tileKey(tile.x, tile.y));
      }
      break;
    }
    case 'summonTurret':
    case 'summonCantor': {
      if (state.turrets.length >= TURRET_CAP) break;
      const placeRange = effect.kind === 'summonTurret'
        ? effect.placeRange ?? TURRET_PLACE_RANGE
        : TURRET_PLACE_RANGE;
      for (const tile of tilesWithin(player, castRange(state, placeRange))) {
        if (isTileFree(state, tile)) targeting.tiles.add(tileKey(tile.x, tile.y));
      }
      break;
    }
    case 'timedHazard':
    case 'weaken': {
      const range = castRange(state, effect.range);
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0 || chebyshev(player, enemy.pos) > range) continue;
        if (!losClear(state.board, player, enemy.pos)) continue;
        targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
    case 'implode': {
      for (const enemy of state.enemies) {
        if (enemy.hp > 0) targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
    case 'gravWell': {
      for (const tile of tilesWithin(player, castRange(state, effect.range))) {
        if (!isBlocked(state.board, tile.x, tile.y)) targeting.tiles.add(tileKey(tile.x, tile.y));
      }
      break;
    }
    case 'moveStep': {
      for (const tile of tilesWithin(player, effect.distance)) {
        if (tile.x === player.x && tile.y === player.y) continue;
        if (canMoveStep(state, effect.distance, tile)) targeting.tiles.add(tileKey(tile.x, tile.y));
      }
      break;
    }
    case 'charge': {
      for (const key of chargeTargeting(state, effect.range)) targeting.enemies.add(key);
      break;
    }
    case 'entropicApply':
    case 'entropicDetonate':
    case 'brand':
    case 'suppressRepair':
    case 'canticleStrike':
    case 'sanctifiedStrike':
    case 'turretVerdict': {
      const range = castRange(state, effect.range);
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0 || chebyshev(player, enemy.pos) > range) continue;
        if (effect.los && !losClear(state.board, player, enemy.pos)) continue;
        targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
    case 'shieldBreak':
    case 'phaseLock': {
      const range = castRange(state, effect.range);
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0 || chebyshev(player, enemy.pos) > range) continue;
        if (effect.los && !losClear(state.board, player, enemy.pos)) continue;
        targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
    case 'waaghDampen': {
      const range = castRange(state, effect.range);
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0 || !ORK_IDS.includes(enemy.typeId as EnemyTypeId)) continue;
        if (chebyshev(player, enemy.pos) > range) continue;
        if (effect.los && !losClear(state.board, player, enemy.pos)) continue;
        targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
    case 'momentumDenial': {
      const range = castRange(state, effect.range);
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0 || enemy.typeId !== 'ork-nob') continue;
        if (chebyshev(player, enemy.pos) > range) continue;
        if (effect.los && !losClear(state.board, player, enemy.pos)) continue;
        targeting.enemies.add(tileKey(enemy.pos.x, enemy.pos.y));
      }
      break;
    }
  }
}

function effectsForCast(state: CombatState, cardId: string): CardEffect[] | null {
  const card = resolveCard(cardId, state.fusedCards);
  if (!card || state.turn !== 'player') return null;
  return boostedCardEffects(card, upgradeBonus(state.upgrades, card.id));
}

export function castTargeting(state: CombatState, cardId: string): CastTargeting {
  const targeting: CastTargeting = { tiles: new Set(), enemies: new Set() };
  const effects = effectsForCast(state, cardId);
  if (!effects) return targeting;
  for (const effect of effects) effectTargeting(state, effect, targeting);
  return targeting;
}

export function castStageCount(state: CombatState, cardId: string): number {
  const card = resolveCard(cardId, state.fusedCards);
  if (!card) return 0;
  return cardTargetStages(card).length;
}

export function castStageTargeting(
  state: CombatState,
  cardId: string,
  stageIndex: number,
): CastTargeting {
  const targeting: CastTargeting = { tiles: new Set(), enemies: new Set() };
  const card = resolveCard(cardId, state.fusedCards);
  if (!card || state.turn !== 'player') return targeting;
  const stages = cardTargetStages(card);
  if (stageIndex < 0 || stageIndex >= stages.length) return targeting;
  const effects = boostedCardEffects(card, upgradeBonus(state.upgrades, card.id));
  let remaining = stageIndex;
  for (const effect of effects) {
    const need = effectTargetNeed(effect);
    const stagesOfEffect = need === 'tile'
      ? effectTileNeeds(effect)
      : need === 'unit'
        ? 1
        : 0;
    if (remaining >= stagesOfEffect) {
      remaining -= stagesOfEffect;
      continue;
    }
    effectTargeting(state, effect, targeting);
    break;
  }
  return targeting;
}

export function legalTargetKeys(
  state: CombatState,
  pending: PendingAction,
  card: CardDef,
): string[] {
  if (pending.kind !== 'cast') return [];
  const stages = cardTargetStages(card).length;
  const keys = new Set<string>();
  if (stages <= 1) {
    const targeting = castTargeting(state, card.id);
    for (const key of targeting.tiles) keys.add(key);
    for (const key of targeting.enemies) keys.add(key);
    return [...keys];
  }
  for (let stage = 0; stage < stages; stage++) {
    const targeting = castStageTargeting(state, card.id, stage);
    for (const key of targeting.tiles) keys.add(key);
    for (const key of targeting.enemies) keys.add(key);
  }
  return [...keys];
}

export function chargeTargeting(state: CombatState, range: number): Set<string> {
  const targets = new Set<string>();
  const max = castRange(state, range);
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0 || chebyshev(state.player.pos, enemy.pos) > max) continue;
    if (!losClear(state.board, state.player.pos, enemy.pos)) continue;
    targets.add(tileKey(enemy.pos.x, enemy.pos.y));
  }
  return targets;
}

export function isNoTargetCast(cardId: string): boolean {
  const card = resolveCard(cardId, []);
  if (!card) return false;
  return card.effect.kind === 'damage' && card.effect.shape === 'arc1';
}

export function castHint(cardId: string): string {
  const card = resolveCard(cardId, []);
  if (!card) return 'NO TARGET IN RANGE';
  switch (card.effect.kind) {
    case 'damage':
      if (card.effect.shape === 'line') return 'NOT IN THE LINE OF FIRE';
      if (card.effect.shape === 'cone') return 'OUTSIDE THE CLEAVE CONE';
      if (card.effect.shape === 'arc1') return 'NO ADJACENT ENEMY';
      return 'NO TARGET IN RANGE';
    case 'sanctify': return 'OUT OF SANCTIFY RANGE';
    case 'gravWell': return 'OUT OF GRAV-WELL RANGE';
    case 'summonTurret': return 'INVALID TURRET PLACEMENT';
    case 'summonCantor': return 'INVALID CANTOR PLACEMENT';
    case 'pull': return 'NO ENEMY IN PULL RANGE';
    case 'moveStep': return 'NO OPEN STEP PATH';
    case 'choirCounterSong': return 'NO SCRAMBLE LOCK TO UNWIND';
    default: return 'NO TARGET IN RANGE';
  }
}