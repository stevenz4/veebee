// 2D canvas drawings used as textures: floor pattern, court markings, zone numbers, labels, ball, net, antennas.
import { CanvasTexture, SRGBColorSpace, type WebGLRenderer } from 'three';
import { PLAYERS } from '../domain/data';
import type { PlayerId, Zone } from '../domain/types';
import { font, scene, shape } from '../design/tokens';

/** Canvas text uses the display face of the design system (Fredoka, bundled). */
export const FONT = font.display;

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function canvasTexture(c: HTMLCanvasElement, gl?: WebGLRenderer) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  if (gl) t.anisotropy = gl.capabilities.getMaxAnisotropy();
  return t;
}

const ctx = (c: HTMLCanvasElement) => c.getContext('2d')!;

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Metres of free zone drawn around the court on the court texture, for the line extensions. */
export const COURT_MARGIN = 1;

/** One tile of the floor pattern: two staggered dots, `size` metres wide. */
export function drawFloorDots() {
  const c = makeCanvas(128, 128), g = ctx(c);
  g.fillStyle = scene.floor;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = scene.floorDots;
  for (const [x, y] of [[32, 32], [96, 96]]) {
    g.beginPath();
    g.arc(x, y, 10, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

/**
 * Court 9 × 18 m with a 1 m margin, 64 px per metre: lime court, darker 3 m zones on both sides of
 * the net, ink FIVB lines. Outside the court the texture is transparent, over the dotted floor.
 */
export function drawCourt() {
  const PPM = 64, M = COURT_MARGIN, W = 9 + 2 * M, H = 18 + 2 * M;
  const c = makeCanvas(W * PPM, H * PPM), g = ctx(c);
  const X = (x: number) => (x + W / 2) * PPM, Z = (z: number) => (z + H / 2) * PPM;
  g.fillStyle = scene.court;
  g.fillRect(X(-4.5), Z(-9), 9 * PPM, 18 * PPM);
  g.fillStyle = scene.front;
  g.fillRect(X(-4.5), Z(-3), 9 * PPM, 6 * PPM);
  const lw = 0.07 * PPM;
  g.fillStyle = scene.courtLine;
  g.fillRect(X(-4.5), Z(-9), 9 * PPM, lw); // far end line
  g.fillRect(X(-4.5), Z(9) - lw, 9 * PPM, lw); // our end line
  g.fillRect(X(-4.5), Z(-9), lw, 18 * PPM); // left side line
  g.fillRect(X(4.5) - lw, Z(-9), lw, 18 * PPM); // right side line
  g.fillRect(X(-4.5), Z(0) - lw / 2, 9 * PPM, lw); // centre line
  g.fillRect(X(-4.5), Z(3) - lw, 9 * PPM, lw); // our attack line (3 m)
  g.fillRect(X(-4.5), Z(-3), 9 * PPM, lw); // their attack line
  // attack-line extensions: five 15 cm dashes, 20 cm apart, beyond each side line
  for (const side of [-1, 1]) {
    for (const zz of [3, -3]) {
      for (let k = 0; k < 3; k++) {
        const a = 4.5 + 0.2 + k * 0.35;
        g.fillRect(side > 0 ? X(a) : X(-a - 0.15), zz > 0 ? Z(3) - lw : Z(-3), 0.15 * PPM, lw);
      }
    }
  }
  // service-zone marks: 15 cm, 20 cm behind each end line, in line with the side lines
  for (const sx of [-4.5, 4.5]) {
    const x0 = sx < 0 ? X(-4.5) : X(4.5) - lw;
    g.fillRect(x0, Z(9.2), lw, 0.15 * PPM);
    g.fillRect(x0, Z(-9.35), lw, 0.15 * PPM);
  }
  return c;
}

/** Zone numbers and dashed zone limits on our half (a separate layer, so it can be toggled). */
export function drawZones(c: HTMLCanvasElement) {
  const g = ctx(c), S = 100;
  g.clearRect(0, 0, c.width, c.height);
  g.strokeStyle = scene.zoneNumber;
  g.lineWidth = 4;
  g.setLineDash([22, 18]);
  for (const x of [-1.5, 1.5]) {
    g.beginPath();
    g.moveTo((x + 4.5) * S, 0);
    g.lineTo((x + 4.5) * S, 900);
    g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle = scene.zoneNumber;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 230px ${FONT}`;
  const spots: [Zone, number, number][] = [[4, -3, 1.5], [3, 0, 1.5], [2, 3, 1.5], [5, -3, 6], [6, 0, 6], [1, 3, 6]];
  for (const [z, x, d] of spots) g.fillText(String(z), (x + 4.5) * S, d * S + 10);
}

/** Name label above a player: "R4·1", or "C2 · banc" off court; ink pill, lime with a hard shadow when selected. Never tilted. */
export function drawLabel(c: HTMLCanvasElement, id: PlayerId, selected: boolean, zone: Zone | 0) {
  const g = ctx(c), W = 256, H = 128;
  g.clearRect(0, 0, W, H);
  const text = zone ? PLAYERS[id].code : `${PLAYERS[id].code} · banc`;
  g.font = `700 44px ${FONT}`;
  const border = shape.border.thick * 2, shadow = selected ? shape.shadow.chip * 2 : 0;
  const bh = 66, bw = Math.min(W - 8 - shadow, g.measureText(text).width + 44), bx = (W - bw - shadow) / 2, by = 20;
  const { label } = scene;
  if (shadow) {
    g.fillStyle = label.bg;
    roundRect(g, bx + shadow, by + shadow, bw, bh, bh / 2);
    g.fill();
  }
  g.fillStyle = selected ? label.selectedBg : label.bg;
  g.strokeStyle = label.bg;
  g.lineWidth = border;
  roundRect(g, bx, by, bw, bh, bh / 2);
  g.fill();
  g.stroke();
  g.fillStyle = selected ? label.selectedText : label.text;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, bx + bw / 2, by + bh / 2 + 2);
}

/** Wavy lime and violet panels on white, the look of a match ball. */
export function drawBall() {
  const c = makeCanvas(512, 256), g = ctx(c);
  const [a, b] = scene.ball;
  g.fillStyle = scene.team;
  g.fillRect(0, 0, 512, 256);
  for (const [color, y0] of [[a, 30], [b, 104], [a, 178]] as const) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i <= 512; i += 8) {
      const y = y0 + Math.sin((i / 512) * Math.PI * 4) * 16;
      if (i) g.lineTo(i, y);
      else g.moveTo(i, y);
    }
    for (let j = 512; j >= 0; j -= 8) g.lineTo(j, y0 + 40 + Math.sin((j / 512) * Math.PI * 4) * 16);
    g.closePath();
    g.fill();
  }
  return c;
}

/** One 10 cm net mesh square, repeated across the net. */
export function drawNetTile() {
  const c = makeCanvas(32, 32), g = ctx(c);
  g.strokeStyle = scene.netMesh;
  g.lineWidth = 3;
  g.strokeRect(0, 0, 32, 32);
  return c;
}

/** Antenna: ink and white 10 cm bands. */
export function drawAntenna() {
  const c = makeCanvas(8, 180), g = ctx(c);
  for (let k = 0; k < 18; k++) {
    g.fillStyle = scene.antenna[k % 2];
    g.fillRect(0, k * 10, 8, 10);
  }
  return c;
}
