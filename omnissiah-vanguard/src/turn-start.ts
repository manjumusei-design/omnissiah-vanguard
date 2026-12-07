import { drawCards, handSize, type CombatState } from './combat';

export class TurnStartDraws {
  private drawnFor = 0;

  settleDrawn(turnCount: number): void {
    if (turnCount > this.drawnFor) this.drawnFor = turnCount;
  }

  owed(vs: CombatState): boolean {
    if (vs.turnCount < this.drawnFor) this.drawnFor = 0;
    return vs.turn === 'player'
      && vs.turnCount > this.drawnFor
      && vs.hand.length < handSize(vs)
      && (vs.deck.length > 0 || vs.discard.length > 0);
  }

  stale(vs: CombatState): boolean {
    if (vs.turnCount < this.drawnFor) this.drawnFor = 0;
    return vs.turn === 'player' && vs.turnCount > this.drawnFor && !this.owed(vs);
  }

  recover(vs: CombatState, rng: () => number = Math.random): CombatState | null {
    if (!this.owed(vs)) return null;
    this.drawnFor = vs.turnCount;
    return drawCards(vs, rng);
  }
}
