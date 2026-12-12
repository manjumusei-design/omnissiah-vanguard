//Ai helped me with this, its a harness
import indexHtml from '../index.html?raw';
import styleSource from './style.css?raw';
import { fighterName } from './combat';
import { stringify } from 'vitest/utils.js';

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

function makeClassList(): any {
  const set = new Set<string>();
  return {
    add: (...names: string[]) => names.forEach((n) => set.add(n)),
    remove: (...names: string[]) => names.forEach((n) => set.delete(n)),
    contains: (n: string) => set.has(n),
    toggle(name: string, force?: boolean) {
      const has = set.has(name);
      const want = force === undefined ? !has : force;
      if (want) set.add(name);
      else set.delete(name);
      return want;
    },
  };
}

class FakeElement{}
function makeElement(tag: string, registry: Map<string, any>, id?: string): any {
  const el: any = new FakeElement();
  const attributes: Record<string, string> = {};
  Object.assign(el, {
    tagName: tag.toUpperCase(),
    id: id ?? '',
    children: [],
    dataset: {},
    style: {
      setProperty() {},
      getPropertyValue: () => '',
      removeProperty() {},
    },
    disabled: false,
    innerHTML: '',
    value: '',
    checked: false,
    clientWidth: 1280,
    clientHeight: 720,
    width: 1280,
    height: 720,
    classList: makeClassList(),
    handlers: {} as Record<string, ((e?: any) => void)[]>,
    addEventListener(name: string, handler: (e?: any) => void) {
      const list = (el.handlers[name] ??= []);
      if (!list.includes(handler)) list.push(handler);
    },
    removeEventListener(name: string, handler: (e?: any) => void) {
      const list = el.handlers[name];
      if (!list) return;
      const at = list.indexOf(handler);
      if (at >= 0) list.splice(at, 1);
    },
    dispatch(name: string, event?: Record<string, unknown>) {
      for (const handler of el.handlers[name] ?? []) {
        handler({ target: el, preventDefault() {}, ...event });
      }
    },
    setAttribute(name: string, value: string) {
      attributes[name] = String(value);
    },
    getAttribute: (name: string) => (name in attributes ? attributes[name] : null),
    appendChild(child: any) {
      el.children.push(child);
      return child;
    },
    insertBefore(child: any, anchor?: any) {
      const at = anchor === undefined ? el.children.length : el.children.indexOf(anchor);
      if (at === -1) el.children.push(child);
      else el.children.splice(at, 0, child);
      return child;
    },
    after(...nodes: any[]) {
      for (const node of nodes ?? []) {
        if (node && typeof node.id === 'string' && node.id !== '' && !registry.has(node.id)) {
          registry.set(node.id, node);
        }
      }
      return el;
    },
    before(...nodes: any[]) {
      for (const node of nodes ?? []) {
        if (node && typeof node.id === 'string' && node.id !== '' && !registry.has(node.id)) {
          registry.set(node.id, node);
        }
      }
      return el;
    },
    append: () => el,
    prepend: () => el,
    replaceWith: () => el,
    replaceChildren() {},
    removeChild() {},
    remove() {
      const ownId = el.id;
      if (ownId !== '' && registry.get(ownId) === el) registry.delete(ownId);
    },
    contains: () => false,
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: (selector: string) => (selector === '.card' && String(el.className).includes('card') ? el : null),
    focus() {
      if (el.disabled === true) return;
      documentEl.activeElement = el;
    },
    blur() {
      if (documentEl.activeElement === el) documentEl.activeElement = null;
    },
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 1280, bottom: 720, width: 1280, height: 720 }),
  });
  let textContentValue = '';
  Object.defineProperty(el, 'textContent', {
    get: () => textContentValue,
    set: (value: unknown) => {
      textContentValue = String(value);
      el.children.length = 0;
    },
  });
  Object.defineProperty(el, 'fstChild', {
    get: () => el.children[0] ?? null,
  });
  Object.defineProperty(el, 'lastChild', {
    get: () => el.children[el.children.length - 1] ?? null,
  });
  if (tag === 'canvas') {
    el.getContext = () => universal();
  }
  if (id !== undefined) registry.set(id, el);
  return el;
}

function makeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, String(v)),
  };
}
const registry = new Map<string, any>();
makeElement('canvas', registry, 'board');
makeElement('canvas', registry, 'portrait');
const bodyEl = makeElement('body', registry);
const documentEl: any = {
  body: bodyEl,
  activeElement: null,
  documentElement: makeElement('html', registry),
  fonts: { ready: { then: () => {} } },
  getElementById: (id: string) => {
    if (!registry.has(id)) {
      const tag = /canvas|portrait$/.test(id) ? 'canvas' : buttonIds.has(id) ? 'button' : 'div';
      const el = makeElement(tag, registry, id);
      if (hiddenIds.has(id)) el.classList.add('hidden');
    }
    return registry.get(id);
  },
  createElement: (tag: string) => makeElement(tag, registry),
  addEventListener() {},
  removeEventListener() {},
  elementFromPoint: (x: number, y: number) => {
    const band = objectiveBand();
    if (
      band
      && objectiveAcceptsPointers
      && y >= OBJECTIVE_BAND_TOP
      && y <= OBJECTIVE_BAND_BOTTOM
      && x>= band.left
      && x <= band.right
    ) {
      return registry.get('objective') ?? null;
    }
    return registry.get('board') ?? null;
  },
  querySelectorAll: () => [],
};

const rafQueue: FrameRequestCallback[] = [];
const windowHandlers = new Map<string, ((e?: any) => void)[]>();
const windowEl: any = {
  __omvBooted: undefined,
  devicePixelRatio: 2,
  innerWidth: 1280,
  innerHeight: 720,
  addEventListener(name: string, handler: (e?: any) => void) {
    (windowHandlers.get(name) ?? windowHandlers.set(name, []).get(name)!).push(handler);
  },
  removeEventListener() {},
  setTimeout,
  clearTimeout,
  requestAnimationFrame: (cb: FrameRequestCallback) => {
    rafQueue.push(cb);
    return rafQueue.length;
  },
};

(globalThis as any).document = documentEl;
(globalThis as any).window = windowEl;
(globalThis as any).Element = FakeElement;
(globalThis as any).localStorage = makeStorage();
(globalThis as any).ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
(globalThis as any).requestAnimationFrame = windowEl.requestAnimationFrame;
(globalThis as any).AudioContext = universal();
(globalThis as any).fetch = async () => ({ ok: false });

let hook: any = null;

export function element(id: string): any {
  return documentEl.getElementById(id);
}

export async function boot(): Promise<any> {
  if (hook) return hook;
  await import('./main');
  hook = windowEl.__omvTest;
  return hook;
}

export function pump(): void {
  hook.drain();
}

export function pumpFrames(now: number): void {
  for (const frame of rafQueue.splice(0, rafQueue.length)) frame(now);
}

export function dispatchWindow(name: string, event?: Record<string, unknown>): void {
  if (name !== 'keydown') {
    for (const handler of windowHandlers.get(name) ?? []) handler({...event});
    return;
  }
  const keydown: any = {
    ...event,
    target: null,
    defaultPrevented: false,
    preventDefault() {
      keydown.defaultPrevented = true;
    },
  };
  for (const handler of windowHandlers.get('keydown') ?? []) handler(keydown);
  const active = documentEl.activeElement as any;
  if (!keydown.defaultPrevented && keydown.key === 'Enter'
    && active?.tagName === 'BUTTON' && active.disabled !== true) {
    active.dispatch('click');
  }
}

export function read(): any {
  return hook.read();
}

export function hitTest(x: number, y: number): any {
  return documentEl.elementFromPoint(x,y);
}

export const objectiveHitBand = { top: OBJECTIVE_BAND_TOP, bottom: OBJECTIVE_BAND_BOTTOM };
