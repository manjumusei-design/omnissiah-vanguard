import { describe, expect, it } from 'vitest';
import {
  MAX_ZOOM,
  MIN_ZOOM,
  boardFromScreen,
  clampZoom,
  screenFromBoard,
  zoomAfterWheel,
} from './zoom';

const FOCAL = { x: 400, y: 300 };
const CAMERA = { x: -120, y: 40 };

describe('clampZoom', () => {
  it('', () => {
    expect(clampZoom(0.5)).toBe(MIN_ZOOM);
    expect(clampZoom(1.4)).toBe(1.4);
    expect(clampZoom(9)).toBe(MAX_ZOOM);
  });

  it('', () => {
    expect(clampZoom(Number.NaN)).toBe(MIN_ZOOM);
    expect(clampZoom(Number.POSITIVE_INFINITY)).toBe(MAX_ZOOM);
  });
});

describe('zoomAfterWheel', () => {
  it('zooms in and out', () => {
    const out = zoomAfterWheel(1, -120);
    const back = zoomAfterWheel(out, 120);
    expect(out).toBeGreaterThan(1);
    expect(back).toBeLessThan(out);
  });

  it('never escapes the clamp', () => {
    let z = 1;
    for (let i = 0; i < 200; i++) z = zoomAfterWheel(z, -50);
    expect(z).toBe(MAX_ZOOM);
  });
});

describe('screenFromBoard / boardFromScreen', () => {
  it('reduces to the plain camera offset at 1x', () => {
    const board = { x: 210, y: 90 };
    expect(screenFromBoard(board, 1, FOCAL, CAMERA)).toEqual({
      x: board.x + CAMERA.x,
      y: board.y + CAMERA.y,
    });
    expect(boardFromScreen({ x: board.x + CAMERA.x, y: board.y + CAMERA.y }, 1, FOCAL, CAMERA))
      .toEqual(board);
  });

  it('round-trips a board point through the zoomed frame', () => {
    const board = { x: 210, y: 90 };
    const screen = screenFromBoard(board, 1.8, FOCAL, CAMERA);
    expect(boardFromScreen(screen, 1.8, FOCAL, CAMERA).x).toBeCloseTo(board.x);
    expect(boardFromScreen(screen, 1.8, FOCAL, CAMERA).y).toBeCloseTo(board.y);
  });

  it('pins the board point under the focal while the zoom changes', () => {
    const pinned = { x: FOCAL.x - CAMERA.x, y: FOCAL.y - CAMERA.y };
    for (const zoom of [1, 1.35, 2.5]) {
      expect(screenFromBoard(pinned, zoom, FOCAL, CAMERA)).toEqual(FOCAL);
    }
  });
});
