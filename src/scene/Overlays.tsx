// Everything drawn on the floor to explain the rules: neighbour links, the legal zone of the
// focused player, the way back to it, run arrows after the serve, and the quiz answer marker.
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { DoubleSide, Mesh, MeshBasicMaterial, type CanvasTexture } from 'three';
import { render3d, scene, stickerAngle } from '../design/tokens';
import { F, PLAYERS, RELATIONS } from '../domain/data';
import { boundText, fixText, legalBox, nearestLegal } from '../domain/rules';
import type { PlayerId, Vec2 } from '../domain/types';
import { displayPositions, focusId, guideFocus } from '../state/derive';
import { livePos, sim } from '../state/sim';
import { useStore } from '../state/store';
import { GEO, disposeMeshes, segMesh, setSeg } from './objects';
import { talk } from './talk';
import { dotTexture, fitDots } from './toon';

const mat = (m: Mesh) => m.material as MeshBasicMaterial;

/**
 * Floor marks are transparent and almost on the same plane, so three's depth sort can flip them:
 * draw them in a fixed order instead, legal zone first, neighbour links and the way back on top.
 */
const LAYER = { box: 1, edge: 2, link: 3, fix: 4 } as const;
function layer<T extends Mesh>(m: T, order: number): T {
  m.renderOrder = order;
  return m;
}

/** A row of ink dots on the floor: a respected rule, a bound of the legal zone. */
function dotsMesh(y: number) {
  const m = new Mesh(GEO.seg, new MeshBasicMaterial({ map: dotTexture(), transparent: true, depthWrite: false }));
  m.position.y = y;
  return m;
}

function setDots(m: Mesh, ax: number, az: number, bx: number, bz: number, w: number) {
  fitDots(mat(m).map as CanvasTexture, setSeg(m, ax, az, bx, bz, w), w);
}

/** A broken rule: a thick red line on a wider ink line. */
function faultLine(y: number) {
  return { ink: segMesh(scene.outline, 1, y), red: segMesh(scene.ruleFault, 1, y + 0.001) };
}

function setFault(l: ReturnType<typeof faultLine>, ax: number, az: number, bx: number, bz: number, scale = 1) {
  setSeg(l.ink, ax, az, bx, bz, render3d.faultLine.outline * scale);
  setSeg(l.red, ax, az, bx, bz, render3d.faultLine.width * scale);
}

/**
 * The seven neighbour links (FIVB 7.4). A broken one is always red, with a fault sticker. A respected one is drawn
 * in ink dots only around the focused player, to show who his neighbours are without cluttering the court.
 */
export function RuleLines() {
  const links = useMemo(() => RELATIONS.map(() => {
    const bad = faultLine(0.01);
    layer(bad.ink, LAYER.link);
    layer(bad.red, LAYER.link);
    return { dots: layer(dotsMesh(0.009), LAYER.link), bad };
  }), []);
  useEffect(() => () => links.forEach((l) => disposeMeshes(l.dots, l.bad.ink, l.bad.red)), [links]);

  useFrame(() => {
    const focus = focusId(useStore.getState());
    links.forEach((l, i) => {
      const rel = sim.links[i], bad = !!rel && !rel.ok;
      const mine = !!rel && !!focus && (rel.ida === focus || rel.idb === focus);
      l.dots.visible = !!rel && rel.ok && mine;
      l.bad.ink.visible = l.bad.red.visible = bad;
      if (!rel) return;
      const a = sim.players[rel.ida], b = sim.players[rel.idb];
      if (bad) {
        setFault(l.bad, a.x, a.z, b.x, b.z);
        // the broken rule, slapped on the red link: "L devant R4·2"
        const text = `${PLAYERS[rel.idb].code}${rel.type === 'depth' ? ' devant ' : ' à gauche de '}${PLAYERS[rel.ida].code}`;
        talk.add(`rule-${i}`, (a.x + b.x) / 2, 0.3, (a.z + b.z) / 2, { kind: 'sticker', tone: 'fault', icon: 'alert', text, angle: stickerAngle(i) });
        return;
      }
      if (mine) setDots(l.dots, a.x, a.z, b.x, b.z, 0.11);
    });
  });

  return (
    <>
      {links.map((l, i) => (
        <group key={i}>
          <primitive object={l.dots} />
          <primitive object={l.bad.ink} />
          <primitive object={l.bad.red} />
        </group>
      ))}
    </>
  );
}

/**
 * The focused player's legal zone (white box, dotted ink border), each side tagged with the neighbour
 * who draws it. A side he crosses is drawn in red across the court; when he is outside, the shortest way back in.
 */
export function Guides() {
  const g = useMemo(() => ({
    box: layer(segMesh(scene.legalZone, scene.legalZoneOpacity, 0.006), LAYER.box),
    edges: [0, 1, 2, 3].map(() => layer(dotsMesh(0.007), LAYER.edge)),
    lines: [0, 1, 2].map(() => {
      const bad = faultLine(0.0085);
      layer(bad.ink, LAYER.edge);
      layer(bad.red, LAYER.edge);
      return { bad };
    }),
    fixLine: layer(segMesh(scene.arrow, 1, 0.0095), LAYER.fix),
    fixRing: layer(new Mesh(GEO.smallRing, new MeshBasicMaterial({ color: scene.arrow, transparent: true, depthWrite: false })), LAYER.fix),
  }), []);
  useEffect(() => () => {
    disposeMeshes(g.box, ...g.edges, ...g.lines.flatMap((l) => [l.bad.ink, l.bad.red]), g.fixLine, g.fixRing);
  }, [g]);

  useFrame(() => {
    const s = useStore.getState(), id = guideFocus(s);
    // Rotations mode judges the formation itself, so the guides don't flicker while players move.
    const pos = s.mode === 'rotations' ? displayPositions(s) : null;
    const posOf = (k: PlayerId): Vec2 => (pos ? pos[k] : livePos(k));
    const box = id ? legalBox(s.rot, s.sit, id, posOf) : null;
    const show = !!box && !box.empty;
    g.box.visible = show;
    g.edges.forEach((e) => { e.visible = show; });
    if (box && show) {
      g.box.position.set((box.xmin + box.xmax) / 2, 0.006, (box.zmin + box.zmax) / 2);
      g.box.scale.set(box.xmax - box.xmin, 1, box.zmax - box.zmin);
      const c: Vec2[] = [[box.xmin, box.zmin], [box.xmax, box.zmin], [box.xmax, box.zmax], [box.xmin, box.zmax]];
      g.edges.forEach((e, i) => { const a = c[i], b = c[(i + 1) % 4]; setDots(e, a[0], a[1], b[0], b[1], 0.07); });
    }
    g.lines.forEach((l, i) => {
      const b = box?.bounds[i];
      l.bad.ink.visible = l.bad.red.visible = !!b && !b.ok;
      if (!b) return;
      // tags sit in the free zone: right side for depth lines (the bench is on the left), behind the end line for side lines
      const [ax, az, bx, bz] = b.axis === 'z' ? [-4.5, b.value, 4.5, b.value] : [b.value, 0, b.value, 9];
      const [tx, tz] = b.axis === 'z' ? [5.9, b.value] : [b.value, 9.6];
      if (!b.ok) setFault(l.bad, ax, az, bx, bz, 0.5);
      const text = boundText(b);
      talk.add(`bound-${i}`, tx, 0.05, tz, b.ok
        ? { kind: 'chip', tone: 'ok', text }
        : { kind: 'sticker', tone: 'fault', icon: 'alert', text, angle: stickerAngle(i + 4) });
    });
    const p = id ? posOf(id) : null;
    const to = box && show && !box.ok && p ? nearestLegal(box, p, 0.3) : null;
    g.fixLine.visible = g.fixRing.visible = !!to;
    if (p && to) {
      setSeg(g.fixLine, p[0], p[1], to[0], to[1], 0.045);
      g.fixRing.position.set(to[0], 0.013, to[1]);
      talk.add('fix', to[0], 0.1, to[1] + 0.55, { kind: 'hint', text: fixText(p, to) });
    }
  });

  return (
    <>
      <primitive object={g.box} />
      {g.edges.map((e, i) => <primitive key={`e${i}`} object={e} />)}
      {g.lines.map((l, i) => (
        <group key={`l${i}`}>
          <primitive object={l.bad.ink} />
          <primitive object={l.bad.red} />
        </group>
      ))}
      <primitive object={g.fixLine} />
      <primitive object={g.fixRing} />
    </>
  );
}

/** A flat segment on the floor, declared once and never animated. */
function FloorSeg({ a, b, w, y, material, order = LAYER.link }: { a: Vec2; b: Vec2; w: number; y: number; material: MeshBasicMaterial; order?: number }) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  return (
    <mesh
      geometry={GEO.seg}
      material={material}
      renderOrder={order}
      position={[(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2]}
      rotation-y={-Math.atan2(dz, dx)}
      scale={[Math.max(Math.hypot(dx, dz), 0.001), 1, w]}
    />
  );
}

/** Dashed arrows from each player's serve stance to where he plays once the ball is struck. */
export function Arrows() {
  const show = useStore((s) => s.arrows && s.mode === 'rotations' && s.phase === 'service' && !s.playing);
  const rot = useStore((s) => s.rot), sit = useStore((s) => s.sit), sel = useStore((s) => s.sel);
  const mats = useMemo(() => ({
    strong: new MeshBasicMaterial({ color: scene.arrow, transparent: true, opacity: 0.9, depthWrite: false, side: DoubleSide }),
    soft: new MeshBasicMaterial({ color: scene.arrow, transparent: true, opacity: 0.35, depthWrite: false, side: DoubleSide }),
  }), []);
  useEffect(() => () => { mats.strong.dispose(); mats.soft.dispose(); }, [mats]);

  const arrows = useMemo(() => {
    const f = F[rot][sit];
    return (Object.keys(f.service) as PlayerId[]).flatMap((id) => {
      const a = f.service[id]!, b = f.jeu[id]!;
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      if (len < 0.6) return [];
      const ux = dx / len, uz = dz / len, s0 = 0.5, s1 = len - 0.42;
      const at = (t: number): Vec2 => [a[0] + ux * t, a[1] + uz * t];
      const dashes: [Vec2, Vec2][] = [];
      for (let t = s0; t < s1 - 0.12; t += 0.32) dashes.push([at(t), at(Math.min(t + 0.18, s1 - 0.1))]);
      return [{ id, dashes, head: at(s1 + 0.05), angle: -Math.atan2(uz, ux) }];
    });
  }, [rot, sit]);

  if (!show) return null;
  return (
    <group>
      {arrows.map(({ id, dashes, head, angle }) => {
        const on = id === sel, material = on ? mats.strong : mats.soft;
        return (
          <group key={id}>
            {dashes.map(([p, q], i) => <FloorSeg key={i} a={p} b={q} w={on ? 0.075 : 0.05} y={0.008} material={material} />)}
            <mesh geometry={GEO.arrowHead} material={material} renderOrder={LAYER.link} position={[head[0], 0.008, head[1]]} rotation-y={angle} />
          </group>
        );
      })}
    </group>
  );
}

/** Where the quiz answer was clicked, coloured by how good it was. */
export function Marker() {
  const at = useStore((s) => (s.mode === 'quiz' && s.quiz.answered ? s.quiz.res?.at ?? null : null));
  const level = useStore((s) => s.quiz.res?.level);
  const material = useMemo(() => new MeshBasicMaterial({ transparent: true, depthWrite: false }), []);
  useEffect(() => () => material.dispose(), [material]);
  if (!at) return null;
  material.color.set(level === 'faute' ? scene.marker.fault : level === 'loin' ? scene.marker.far : scene.marker.ok);
  return (
    <group position={[at[0], 0, at[1]]}>
      <mesh geometry={GEO.markerRing} material={material} renderOrder={LAYER.fix} position-y={0.015} />
      <FloorSeg a={[-0.2, -0.2]} b={[0.2, 0.2]} w={0.05} y={0.016} material={material} order={LAYER.fix} />
      <FloorSeg a={[-0.2, 0.2]} b={[0.2, -0.2]} w={0.05} y={0.016} material={material} order={LAYER.fix} />
    </group>
  );
}
