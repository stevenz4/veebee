// Small reusable 3D pieces: player geometries with their outline shells, and flat segments on the floor.
import {
  CircleGeometry, Color, CylinderGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry, Shape, ShapeGeometry,
  SphereGeometry, type ColorRepresentation, type Object3D,
} from 'three';
import { scene } from '../design/tokens';
import { hull } from './toon';

export const COLORS = {
  fault: new Color(scene.ruleFault),
  focus: new Color(scene.focusRing),
};

/** Shared geometries: one copy for all players. */
export const GEO = {
  leg: new CylinderGeometry(0.08, 0.068, 0.86, 12),
  shorts: new CylinderGeometry(0.205, 0.218, 0.24, 18),
  torso: new CylinderGeometry(0.245, 0.2, 0.6, 18),
  arm: new CylinderGeometry(0.052, 0.044, 0.62, 10),
  head: new SphereGeometry(0.125, 20, 14),
  ball: new SphereGeometry(0.11, 28, 20),
  /** Focus or fault ring around a player's feet, on a wider ink ring. */
  ring: new RingGeometry(0.37, 0.45, 48).rotateX(-Math.PI / 2),
  ringInk: new RingGeometry(0.33, 0.49, 48).rotateX(-Math.PI / 2),
  disc: new CircleGeometry(0.34, 40).rotateX(-Math.PI / 2),
  /** Unit square lying on the floor, scaled into a segment by setSeg. */
  seg: new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  smallRing: new RingGeometry(0.2, 0.29, 36).rotateX(-Math.PI / 2),
  markerRing: new RingGeometry(0.22, 0.3, 40).rotateX(-Math.PI / 2),
  arrowHead: (() => {
    const s = new Shape();
    s.moveTo(0, 0);
    s.lineTo(-0.3, 0.16);
    s.lineTo(-0.3, -0.16);
    s.closePath();
    return new ShapeGeometry(s).rotateX(-Math.PI / 2);
  })(),
};

/** Outline shells of the body parts (tokens.render3d.outline). */
export const HULL = {
  leg: hull(GEO.leg),
  shorts: hull(GEO.shorts),
  torso: hull(GEO.torso),
  arm: hull(GEO.arm),
  head: hull(GEO.head),
  ball: hull(GEO.ball),
};

export function segMesh(color: ColorRepresentation, opacity: number, y: number) {
  const m = new Mesh(GEO.seg, new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  m.position.y = y;
  return m;
}

/** Stretch a floor segment from (ax, az) to (bx, bz), w metres wide. Returns its length. */
export function setSeg(m: Object3D, ax: number, az: number, bx: number, bz: number, w: number) {
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  m.position.x = (ax + bx) / 2;
  m.position.z = (az + bz) / 2;
  m.scale.set(Math.max(len, 0.001), 1, w);
  m.rotation.y = -Math.atan2(dz, dx);
  return len;
}

export function disposeMeshes(...meshes: Mesh[]) {
  for (const m of meshes) {
    const mat = m.material as MeshBasicMaterial;
    mat.map?.dispose();
    mat.dispose();
  }
}
