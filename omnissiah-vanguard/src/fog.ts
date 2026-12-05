export const REVEAL_FADE_SECONDS = 0.3;

export function revealAlpha(nowMs: number, revealedAtMs: number | undefined): number {
  if (revealedAtMs === undefined) return 1;
  if (nowMs <= revealedAtMs) return 0;
  return Math.min(1, (nowMs - revealedAtMs) / (REVEAL_FADE_SECONDS * 1000));
}
