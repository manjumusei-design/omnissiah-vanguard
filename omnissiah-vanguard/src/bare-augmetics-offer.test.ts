/// <reference types="vite/client" />

import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { CRUSADES } from './run';


const originalRandom = Math.random.bind(Math);
const DISCLOSURE = "Accepting this crusade voids the sanctum's rejuvenation clause.";

afterAll(() => {
  Math.random = originalRandom;
});

afterEach(() => {
  Math.random = originalRandom;
  vi.resetModules();
  (globalThis as any).localStorage.clear();
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function freshHarness(): Promise<any> {
  vi.resetModules();
  return import('./boot-probe-harness');
}

async function deploy(harness: any): Promise<any> {
  await harness.boot();
  harness.pump();
  await sleep(440);
  harness.element('charter-accept').dispatch('click');
  harness.pump();
  await sleep(440);
  harness.element('direct-deployment').dispatch('click');
  harness.pump();
  return (globalThis as any).window.__omvTest;
}

async function winFirstFight(harness: any, hook: any): Promise<void> {
  hook.startFight(1);
  harness.pump();
  for (let round = 0; round < 8; round += 1) {
    const alive = ((harness.read() as any).enemies as Array<{ id: string; hp: number }>)
      .filter((enemy) => enemy.hp > 0);
    if (alive.length === 0) break;
    for (const enemy of alive) hook.woundEnemy(enemy.id, 9999);
    harness.pump();
  }
  await sleep(600);
  harness.pump();
  expect((harness.read() as any).mode).toBe('reward');
}

function takeFirstReward(harness: any): void {
  harness.element('reward-cards').children[0]
    .children.find((child: any) => child.tagname === 'BUTTON')
    .dispatch('click');
  harness.pump();
}

async function offerFirstCrusadeAt(roll: number): Promise<any> {
  const harness = await freshHarness();
  const hook = await deploy(harness);
  await winFirstFight(harness, hook);
  Math.random = () => roll;
  takeFirstReward(harness);
  await sleep(450);
  expect(harness.element('charter').classList.contains('hidden')).toBe(false);
  return harness;
}

describe('Bare Augmetics discloses the dead rejuvenation clause (D-W5-7)', () => {
  it('names the clause it voids in the offer body', async () => {
    const harness = await offerFirstCrusadeAt(0);
    expect(harness.element('charter-title').textContent).toBe('CRUSADE OFFER - BARE AUGMETICS');
    const body = harness.element('charter-body').textContent as string;
    expect(body).toContain(DISCLOSURE);
    expect(body).toContain(CRUSADES['bare-augmetics'].drawback[0]!);
    expect(body).toContain(CRUSADES['bare-augmetics'].payoff[0]!);
  }, 60000);

  it('leaves the other crusade offer text alone', async () => {
    const harness = await offerFirstCrusadeAt(0.3);
    expect(harness.element('charter-title').textContent).toBe('CRUSADE OFFER - LITANY OF DEBT');
    const body = harness.element('charter-body').textContent as string;
    expect(body).not.toContain(DISCLOSURE);
    expect(body).toContain(CRUSADES['litany-of-debt'].drawback[0]!);
    expect(body).toContain(CRUSADES['litany-of-debt'].payoff[0]!);
  }, 60000);

  it('withholds the sanctum rejuvenation once the offer is accepted', async () => {
    const harness = await offerFirstCrusadeAt(0);
    harness.element('charter-accept').dispatch('click');
    harness.pump();
    (globalThis as any).window.__omvTest.sanctum();
    harness.pump();

    const heal = harness.element('sanctum-heal');
    expect(heal.disabled).toBe(true);
    expect(heal.textContent).toBe('REJUVENATE - WITHHELD BY YOUR CRUSADE');
  }, 60000);
});
