// Our seven players (six on court, one on the bench), the six opponents and the ball.
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { MeshBasicMaterial, type Group, type Material } from 'three';
import { render3d, scene } from '../design/tokens';
import { IDS, OPP } from '../domain/data';
import { zoneOf, zonesOnCourt } from '../domain/rules';
import type { PlayerId } from '../domain/types';
import { hiddenId, highlighted } from '../state/derive';
import { reducedMotion, sim, type Body } from '../state/sim';
import { useStore } from '../state/store';
import { canvasTexture, drawBall, drawLabel, makeCanvas } from './draw';
import { useFonts } from './env';
import { COLORS, GEO, HULL } from './objects';
import { outlineMaterial, toon } from './toon';

const MAT = {
  jersey: toon(scene.team),
  shorts: toon(scene.teamShorts),
  libero: toon(scene.libero),
  setter: toon(scene.setter),
  setterShorts: toon(scene.setterShorts),
  liberoShorts: toon(scene.liberoShorts),
  skin: toon(scene.skin),
  oppJersey: toon(scene.opp),
  oppShorts: toon(scene.oppShorts),
  ball: toon(scene.team),
  disc: new MeshBasicMaterial({ color: scene.blobShadow, opacity: render3d.blobShadowOpacity, transparent: true, depthWrite: false }),
  ringInk: new MeshBasicMaterial({ color: scene.outline, transparent: true, depthWrite: false }),
};

interface BodyProps {
  jersey: Material;
  shorts: Material;
  skin: Material;
  armL: RefObject<Group | null>;
  armR: RefObject<Group | null>;
  /** Player id stored on each mesh, so a click can tell who was hit. */
  pick?: PlayerId;
}

type Part = keyof typeof HULL;

/** A body part and its ink outline shell; both carry the pick id. */
function Piece({ part, material, ud, ...at }: { part: Part; material: Material; ud: object; position?: [number, number, number]; 'position-y'?: number }) {
  return (
    <group {...at}>
      <mesh geometry={GEO[part]} material={material} userData={ud} />
      <mesh geometry={HULL[part]} material={outlineMaterial} userData={ud} />
    </group>
  );
}

function FigureBody({ jersey, shorts, skin, armL, armR, pick }: BodyProps) {
  const ud = pick ? { pick } : {};
  return (
    <>
      {[-0.1, 0.1].map((x) => <Piece key={x} part="leg" material={skin} ud={ud} position={[x, 0.43, 0]} />)}
      <Piece part="shorts" material={shorts} ud={ud} position-y={0.86} />
      <Piece part="torso" material={jersey} ud={ud} position-y={1.25} />
      <Piece part="head" material={skin} ud={ud} position-y={1.7} />
      {([[armL, -1], [armR, 1]] as const).map(([ref, s]) => (
        <group key={s} ref={ref} position={[s * 0.275, 1.5, 0]} rotation-z={s * 0.1}>
          <Piece part="arm" material={skin} ud={ud} position-y={-0.31} />
        </group>
      ))}
    </>
  );
}

/** Move a figure to its body's position; arms go up as it jumps. */
function pose(g: Group, armL: Group, armR: Group, b: Body) {
  g.position.set(b.x, b.y, b.z);
  const k = Math.min(1, Math.max(0, b.y / 0.32));
  armL.rotation.z = -0.1 + (-(Math.PI - 0.3) + 0.1) * k;
  armR.rotation.z = 0.1 + (Math.PI - 0.3 - 0.1) * k;
}

function useLabel(id: PlayerId) {
  const gl = useThree((s) => s.gl);
  const [canvas, map] = useMemo(() => {
    const c = makeCanvas(256, 128);
    return [c, canvasTexture(c, gl)] as const;
  }, [gl]);
  const selected = useStore((s) => s.sel === id);
  const zone = useStore((s) => zoneOf(zonesOnCourt(s.rot, s.sit), id));
  const fonts = useFonts((s) => s.epoch);
  useLayoutEffect(() => {
    drawLabel(canvas, id, selected, zone);
    map.needsUpdate = true;
  }, [canvas, map, id, selected, zone, fonts]);
  useEffect(() => () => map.dispose(), [map]);
  return map;
}

function Player({ id }: { id: PlayerId }) {
  const group = useRef<Group>(null), armL = useRef<Group>(null), armR = useRef<Group>(null), ring = useRef<Group>(null);
  const ringMat = useMemo(() => new MeshBasicMaterial({ color: scene.focusRing, transparent: true, depthWrite: false }), []);
  useEffect(() => () => ringMat.dispose(), [ringMat]);
  const label = useLabel(id);
  const hidden = useStore((s) => hiddenId(s) === id);

  useFrame(() => {
    if (!group.current || !armL.current || !armR.current || !ring.current) return;
    pose(group.current, armL.current, armR.current, sim.players[id]);
    const on = highlighted(useStore.getState()) === id, bad = sim.badIds.has(id);
    // White ring on the focused player, red on a player at fault, none otherwise.
    ringMat.color.copy(bad ? COLORS.fault : COLORS.focus);
    ring.current.visible = on || bad;
    ring.current.scale.setScalar(on && !reducedMotion ? 1 + Math.sin(performance.now() / 260) * 0.06 : 1);
  });

  return (
    <group ref={group} visible={!hidden}>
      <FigureBody
        jersey={id === 'L' ? MAT.libero : id === 'P' ? MAT.setter : MAT.jersey}
        shorts={id === 'L' ? MAT.liberoShorts : id === 'P' ? MAT.setterShorts : MAT.shorts} skin={MAT.skin}
        armL={armL} armR={armR} pick={id}
      />
      <mesh geometry={GEO.disc} material={MAT.disc} position-y={0.006} />
      <group ref={ring} position-y={0.012}>
        <mesh geometry={GEO.ringInk} material={MAT.ringInk} />
        <mesh geometry={GEO.ring} material={ringMat} position-y={0.001} />
      </group>
      <sprite scale={[1.5, 0.75, 1]} position-y={2.5} renderOrder={999} userData={{ pick: id }}>
        <spriteMaterial map={label} depthTest={false} transparent />
      </sprite>
    </group>
  );
}

function Opponent({ index }: { index: number }) {
  const group = useRef<Group>(null), armL = useRef<Group>(null), armR = useRef<Group>(null);
  useFrame(() => {
    if (group.current && armL.current && armR.current) pose(group.current, armL.current, armR.current, sim.opps[index]);
  });
  return (
    <group ref={group}>
      <FigureBody jersey={MAT.oppJersey} shorts={MAT.oppShorts} skin={MAT.skin} armL={armL} armR={armR} />
      <mesh geometry={GEO.disc} material={MAT.disc} position-y={0.006} />
    </group>
  );
}

function Ball() {
  const gl = useThree((s) => s.gl);
  const map = useMemo(() => canvasTexture(drawBall(), gl), [gl]);
  useEffect(() => () => map.dispose(), [map]);
  const ref = useRef<Group>(null);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    m.visible = sim.ball.visible;
    m.position.set(sim.ball.x, sim.ball.y, sim.ball.z);
    if (sim.action) {
      m.rotation.x += 0.12;
      m.rotation.z += 0.05;
    }
  });
  return (
    <group ref={ref}>
      <mesh geometry={GEO.ball}>
        <meshToonMaterial map={map} gradientMap={MAT.ball.gradientMap} />
      </mesh>
      <mesh geometry={HULL.ball} material={outlineMaterial} />
    </group>
  );
}

export function Figures() {
  return (
    <>
      {IDS.map((id) => <Player key={id} id={id} />)}
      {OPP.recoit.map((_, i) => <Opponent key={i} index={i} />)}
      <Ball />
    </>
  );
}
