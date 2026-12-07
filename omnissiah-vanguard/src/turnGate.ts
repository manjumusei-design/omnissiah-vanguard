import type { PendingAction } from './pending';


export interface PendingGate {
  confirmDisabled: boolean;
  cancelDisabled: boolean;
  endTurnDisabled: boolean;
  endTurnHidden: boolean;
  threatDisabled: boolean;
}

export function pendingGate(mode: string, pending: PendingAction | null): PendingGate {
  const combat = mode === 'combat';
  const staged = pending !== null;
  return {
    confirmDisabled: !combat || !staged,
    cancelDisabled: !combat || !staged,
    endTurnDisabled: !combat || staged,
    endTurnHidden: !combat,
    threatDisabled: !combat,
  };
}

export function gateDrift(current: PendingGate, gate: PendingGate): boolean {
  return current.confirmDisabled !== gate.confirmDisabled
    || current.cancelDisabled !== gate.cancelDisabled
    || current.endTurnDisabled !== gate.endTurnDisabled
    || current.endTurnHidden !== gate.endTurnHidden
    || current.threatDisabled !== gate.threatDisabled;
}

export class QueuedEndTurn {
  private queued = false;

  get pending(): boolean {
    return this.queued;
  }

  click(run: () => void, canRunNow: boolean, queueable: boolean): void {
    if (canRunNow) {
      this.queued = false;
      run();
      return;
    }
    this.queued = queueable;
  }

  settle(run: () => void): void {
    if (!this.queued) return;
    this.queued = false;
    run();
  }

  clear(): void {
    this.queued = false;
  }
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Point {
  x: number;
  y: number;
}

export function pointInAnyRect(p: Point, rects: readonly Rect[]): boolean {
  return rects.some((r) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom);
}