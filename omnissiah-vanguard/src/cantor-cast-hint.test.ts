/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import { boot, element, pump, pumpFrames, read } from './boot-probe-harness';

function mulberry32(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 16), 1 | t)) >>> 0;
    return t / 4294967296;
  };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 200 && (read() as any).presenterBusy; i++) {
    pump();
    pumpFrames(16);
  }
  pump();
}

afterEach(() => {
  vi.resetModules();
});

describe('Repair Cantor refusals name the placement problem (R2B-6)', () => {
  it('refuses a targetless cantor deploy with the cantor placement hint', async () => {
    vi.resetModules();
    Math.random = mulberry32(20261117);
    await boot();
    pump();
    pumpFrames(16);
    element('direct-deployment').dispatch('click');
    pump();
    pumpFrames(16);
    if (!element('charter').classList.contains('hidden')) {
      element('crusade-decline').dispatch('click');
      pump();
    }
    const hook = (globalThis as any).window.__omvTest;
    hook.load({
      deck: ['repair-cantor'],
      hand: ['repair-cantor'],
      energy: 2,
    });
    pump();
    pumpFrames(16);
    await settle();
    expect(hook.cast('repair-cantor', null, null).ok).toBe(false);
    await settle();
    expect((read() as any).message).toBe('INVALID CANTOR PLACEMENT');
  }, 120000);
});