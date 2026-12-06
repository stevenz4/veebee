// Cel-shading kit of the "Acide funk" scene: 2-step toon materials, ink outlines (inverted hull)
// and the dotted texture of respected rules. Values come from tokens.render3d and tokens.scene.
import {
  BackSide, BufferAttribute, CanvasTexture, DataTexture, MeshBasicMaterial, MeshToonMaterial, NearestFilter,
  RedFormat, RepeatWrapping, SRGBColorSpace, type BufferGeometry, type ColorRepresentation,
} from 'three';
import { render3d, scene } from '../design/tokens';

/** Two flat tones: the shadow side at about 70 %, the lit side at the exact token colour. */
const steps = (() => {
  const t = new DataTexture(new Uint8Array(render3d.toonSteps), render3d.toonSteps.length, 1, RedFormat);
  t.minFilter = t.magFilter = NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();

export function toon(color: ColorRepresentation) {
  return new MeshToonMaterial({ color, gradientMap: steps });
}

/** One ink material for every outline. */
export const outlineMaterial = new MeshBasicMaterial({ color: scene.outline, side: BackSide });

/**
 * The outline shell of a geometry: every vertex pushed out along its normal, drawn back faces only.
 * Vertices that share a position (seams, cylinder caps) move along their averaged normal, so the
 * shell stays closed.
 */
export function hull(geo: BufferGeometry, width: number = render3d.outline): BufferGeometry {
  const out = geo.clone();
  const pos = out.getAttribute('position') as BufferAttribute;
  const nor = out.getAttribute('normal') as BufferAttribute;
  const sums = new Map<string, [number, number, number]>();
  const key = (i: number) => `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
  for (let i = 0; i < pos.count; i++) {
    const k = key(i), s = sums.get(k) ?? [0, 0, 0];
    s[0] += nor.getX(i); s[1] += nor.getY(i); s[2] += nor.getZ(i);
    sums.set(k, s);
  }
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = sums.get(key(i))!, len = Math.hypot(x, y, z) || 1;
    pos.setXYZ(i, pos.getX(i) + (x / len) * width, pos.getY(i) + (y / len) * width, pos.getZ(i) + (z / len) * width);
  }
  pos.needsUpdate = true;
  return out;
}

/**
 * A row of ink dots along a floor segment. The texture holds one dot per repeat: its width is the
 * dot spacing, its height the line width (tokens.render3d.ruleDots).
 */
export function dotTexture(color: string = scene.ruleOk): CanvasTexture {
  const { radius, gap } = render3d.ruleDots;
  const h = 64, w = Math.round(h * gap);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = color;
  g.beginPath();
  g.arc(h / 2, h / 2, (h / 2) * radius, 0, Math.PI * 2);
  g.fill();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  return t;
}

/** Repeat a dot texture so its dots stay round on a segment `length` long and `width` wide. */
export function fitDots(t: CanvasTexture, length: number, width: number) {
  t.repeat.set(Math.max(1, length / (width * render3d.ruleDots.gap)), 1);
}
