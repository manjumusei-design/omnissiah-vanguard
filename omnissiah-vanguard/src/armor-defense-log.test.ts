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
  let now = 16;
  for (let i =0; i < 200 && (read() as any).presenterBusy; i++) {
    pump();
    pumpFrames(now);
    now += 16;
  }
  pump();
}

afterEach(() => {
  vi.resetModules();
})

describe('armor defense truth (T145)', () => {
  it('names the armor the enemy phase burned through', async () => {
    vi.resetModules();
    Math.random = mulberry32(20261110);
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
      deck: ['machine-blessing', 'las-prayer'],
      hand: ['machine-blessing'],
      energy: 3,
      placements: [{ typeId: 'warrior', pos: { x: 6, y: 5 } }],
    });
    pump();
    pumpFrames(16);
    await settle();
    hook.cast('machine-blessing', null, null);
    await settle();
    expect((read() as any).armor).toBe(2);
    hook.endTurn();
    await settle();
    expect((read() as any).armor).toBe(0);
    expect((read() as any).hp).toBe(28);
    const log = element('log-entries').children.map((child: any) => child.textContent).join('\n');
    expect(log).toContain('PRIEST TOOK 2 (OF 4) - NECRON WARRIOR - ARMOR 2');
  }, 120000);
});