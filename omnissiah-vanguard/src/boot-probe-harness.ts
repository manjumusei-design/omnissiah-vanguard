import { MockerRegistry } from 'vitest/mocker.js';
import indexHtml from '../index.html?raw';
import styleSource from './style.css?raw';

const hiddenIds = new Set(
  [...indexHtml.matchAll(/id="([^"]+)"[^>]*class="[^"]*hidden/g)].map((m) => m[1]),
);

const buttonIds = new Set(
  [...indexHtml.matchAll(/<button id="([^"]+)"/g)].map((m) => m[1]),
);

const OBJECTIVE_BAND_TOP = 48;
const OBJECTIVE_BAND_BOTTOM = 77;
const OBJECTIVE_GLYPH_ADVANCE_PX = 7;
const OBJECTIVE_CHIP_EDGE_PX = 18;
const objectiveAcceptsPointers = !/pointer-events:\s*none/.test(
  /^#objective\s*\{([^}]*)\}/m.exec(styleSource)?.[1] ?? '',
);

function objectiveBand(): { left: number; right: number } | null {
  const span = registry.get('objective');
  if (!span || span.classList.contains('hidden')) return null;
  const width = span.textContent.length * OBJECTIVE_GLYPH_ADVANCE_PX + OBJECTIVE_CHIP_EDGE_PX;
  const center = windowEl.innerWidth / 2;
  return { left: center - width / 2, right: center + width / 2 };
}

function universal(): any {
  const cache = new Map<string, any>();
  const root: any = new Proxy(function () {}, {
    get(_t, prop) {
      if (prop === Symbol.toPrimitive) return () => 0;
      if (prop === 'valueOf') return () => 0;
      if (prop === 'toString') return () => '';
      if (prop === Symbol.toStringTag) return 'object';
      if (!cache.has(prop as string)) cache.set(prop as string, universal());
      return cache.get(prop as string);
    },
    set() {
      return true;
    },
    apply() {
      return root;
    },
    construct() {
      return root;
    },
  });
  return root;
}
