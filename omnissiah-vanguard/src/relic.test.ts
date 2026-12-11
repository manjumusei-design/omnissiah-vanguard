import { describe, expect, it } from 'vitest';
import { RELICS, hasRelic, hasRelicHook } from './relics';

describe('relic registry', () => {
  it('keys every entry by its own id with a name and blurb', () => {
    for (const relic of Object.values(RELICS)) {
      expect(RELICS[relic.id]).toBe(relic);
      expect(relic.name.length).toBeGreaterThan(0);
      expect(relic.blurb.length).toBeGreaterThan(0);
    }
  });

  it('resolves hooks only through relics that own them', () => {
    expect(hasRelicHook(['cog-anchor'], 'maxEnergy+1')).toBe(true);
    expect(hasRelicHook(['cog-anchor'], 'killHeal2')).toBe(false);
    expect(hasRelicHook([], 'maxEnergy+1')).toBe(false);
    expect(hasRelicHook(['not-a-relic'], 'maxEnergy+1')).toBe(false);
    expect(hasRelic({ relics: ['cog-anchor'] }, 'cog-anchor')).toBe(true);
    expect(hasRelic({ relics: ['cog-anchor'] }, 'deep-cache')).toBe(false);
  });

  it('pins the sleeping faces relic hooks', () => {
    expect(hasRelicHook(['entropy-lattice'], 'entropicOnHit')).toBe(true);
    expect(hasRelicHook(['cranz-reliquary'], 'markedImmune')).toBe(true);
    expect(hasRelicHook(['resonant-cranz'], 'echoWard')).toBe(true);
    expect(hasRelicHook(['canticle-terpens'], 'sanctifiedPersist')).toBe(true);
    expect(hasRelicHook(['magnetised-reliquary'], 'turretEcho')).toBe(true);
  });

  it('pins the shrine fusion hook for the run.ts consumption site', () => {
    expect(hasRelicHook(['sacristy-key'], 'shrineFusionFree')).toBe(true);
    expect(hasRelicHook(['cog-anchor'], 'shrineFusionFree')).toBe(false);
    expect(RELICS['sacristy-key']!.blurb).toContain('Rite of Unification');
  });
});