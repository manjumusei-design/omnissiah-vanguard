
export const MAX_PRESENTER_STEP_SECONDS = 0.1;

export const PRESENTER_HEARTBEAT_MS = 150;

export class PresenterClock {
  private lastStepMs: number;

  constructor(
    private readonly update: (dt: number) => void,
    private readonly now: () => number = () => performance.now(),
  ) {
    this.lastStepMs = now();
  }

  step(): void {
    const now = this.now();
    const elapsedMs = Math.max(0, now - this.lastStepMs);
    this.lastStepMs = now;
    const dt = Math.min(MAX_PRESENTER_STEP_SECONDS, elapsedMs / 1000);
    if (dt > 0) this.update(dt);
  }
}