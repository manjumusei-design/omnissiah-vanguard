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
