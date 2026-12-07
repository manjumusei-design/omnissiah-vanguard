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
      