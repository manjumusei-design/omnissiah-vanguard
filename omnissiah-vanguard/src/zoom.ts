export interface Point {
  x: number;
  y: number;
}

export const MIN_ZOOM = 0.65;
export const MAX_ZOOM = 2.5;

const WHEEL_ZOOM_RATE = 0.0025;

export function clampZoom(zoom: number): number {
  if (Number.isNaN(zoom)) return MIN_ZOOM;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
}

export function zoomAfterWheel(current: number, deltaY: number): number {
  return clampZoom(current * Math.exp(-deltaY * WHEEL_ZOOM_RATE));
}

export function screenFromBoard(board: Point, zoom: number, focal: Point, camera: Point): Point {
  return {
    x: focal.x + (board.x + camera.x - focal.x) * zoom,
    y: focal.y + (board.y + camera.y - focal.y) * zoom,
  };
}

export function boardFromScreen(screen: Point, zoom: number, focal: Point, camera: Point): Point {
  return {
    x: (screen.x - focal.x) / zoom + focal.x - camera.x,
    y: (screen.y - focal.y) / zoom + focal.y - camera.y,
  };
}
