import { describe, expect, it } from 'vitest';
import { castRite, createCombat, damageBoostSources, type CombatState } from './combat';
import { applyStatus } from './statuses';
import type { TileKind } from './board';
import { resolveCard } from './upgrades';

const board: TileKind[][] = Array.from({ length: 9 }, () => new Array<TileKind>(13).fill('floor'));

function blastFight(playerPos: { x: number; y: number }): CombatState {
  const state = createCombat(
    board,
    playerPos,
    [{ typeId: 'warrior', pos: { x: 5, y: 2 } }],
    [],
  );
  state.hand = ['sanctified-blast'];
  state.energy = 10;
  state.sanctified.push('2,2', '3,2', '2,3');
  return state;
}

function dealtTo(events: ReturnType<typeof castRite>['events'], targetId: string): number {
  const strike = events.find(
    (event): event is Extract<typeof event, { type: 'attack' }> =>
      event.type === 'attack' && event.targetId === targetId,
  );
  if (strike) return strike.nominal ?? strike.damage;
  const hit = events.find(
    (event): event is Extract<typeof event, { type: 'damage' }> =>
      event.type === 'damage' && event.unitId === targetId,
  );
  expect(hit).toBeDefined();
  return hit!.nominal ?? hit!.amount;
}

describe('A24 boost-truth on the sanctified strike', () => {
  it('Sanctified Blast deals the SANCTIFIED GROUND bonus its cast line names', () => {
    const state = blastFight({ x: 2, y: 2 });
    const target = state.enemies[0]!.id;
    const sources = damageBoostSources(state, resolveCard('sanctified-blast', [])!);
    expect(sources).toContain('SANCTIFIED GROUND +2');
    const named = sources.reduce(
      (sum, source) => sum + Number(source.match(/\+(\d+)/)![1]),
      0,
    );
    const dealt = dealtTo(castRite(state, 'sanctified-blast', target, null).events, target);
    expect(dealt).toBe(3 + named);
  });

  it('Sanctified Blast deals the lash-dancer and blessing boosts its cast line names', () => {
    const state = blastFight({ x: 8, y: 2 });
    state.synergies = ['lash-dancer'];
    applyStatus(state.player, 'blessing', 1);
    const target = state.enemies[0]!.id;
    const sources = damageBoostSources(state, resolveCard('sanctified-blast', [])!);
    expect(sources).toContain('LASH-DANCER +1');
    expect(sources).toContain('BLESSING +1');
    const named = sources.reduce(
      (sum, source) => sum + Number(source.match(/\+(\d+)/)![1]),
      0,
    );
    const dealt = dealtTo(castRite(state, 'sanctified-blast', target, null).events, target);
    expect(dealt).toBe(3 + named);
  });
});
