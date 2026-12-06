// The hall: lights, dotted floor, court, zone numbers and the net. Nothing here moves.
// "Acide funk": flat token colours, toon shading, ink outlines, no cast shadows.
import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, DoubleSide, RepeatWrapping, type BufferGeometry, type Material } from 'three';
import { render3d, scene } from '../design/tokens';
import { useStore } from '../state/store';
import { COURT_MARGIN, canvasTexture, drawAntenna, drawCourt, drawFloorDots, drawNetTile, drawZones, makeCanvas } from './draw';
import { useFonts } from './env';
import { hull, outlineMaterial, toon } from './toon';

const NET_TOP = 2.43;
const NET_W = 9.8;
const HALL = 160;
/** Metres covered by one tile of the floor dot pattern. */
const DOT_TILE = 1.6;

export function Arena() {
  return (
    <>
      <color attach="background" args={[scene.background]} />
      <fog attach="fog" args={[scene.background, 40, 95]} />
      <Lights />
      <Floor />
      <Court />
      <ZoneNumbers />
      <Net />
    </>
  );
}

/** Ambient plus one directional light, scaled by π (physical units): lit side = exact token colour. */
function Lights() {
  return (
    <>
      <ambientLight intensity={render3d.ambient * Math.PI} />
      <directionalLight position={[5, 18, 9]} intensity={render3d.directional * Math.PI} />
    </>
  );
}

function Floor() {
  const gl = useThree((s) => s.gl);
  const map = useMemo(() => {
    const t = canvasTexture(drawFloorDots(), gl);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(HALL / DOT_TILE, HALL / DOT_TILE);
    return t;
  }, [gl]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
      <planeGeometry args={[HALL, HALL]} />
      <meshBasicMaterial map={map} />
    </mesh>
  );
}

function Court() {
  const gl = useThree((s) => s.gl);
  const map = useMemo(() => canvasTexture(drawCourt(), gl), [gl]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[9 + 2 * COURT_MARGIN, 18 + 2 * COURT_MARGIN]} />
      <meshBasicMaterial map={map} transparent />
    </mesh>
  );
}

function ZoneNumbers() {
  const gl = useThree((s) => s.gl);
  const visible = useStore((s) => s.zones);
  const fonts = useFonts((s) => s.epoch);
  const [canvas, map] = useMemo(() => {
    const c = makeCanvas(900, 900);
    return [c, canvasTexture(c, gl)] as const;
  }, [gl]);
  useLayoutEffect(() => {
    drawZones(canvas);
    map.needsUpdate = true;
  }, [canvas, map, fonts]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 4.5]} visible={visible}>
      <planeGeometry args={[9, 9]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  );
}

/** A solid piece with its ink outline. */
function Outlined({ geometry, material, position }: { geometry: BufferGeometry; material: Material; position: [number, number, number] }) {
  const shell = useMemo(() => hull(geometry), [geometry]);
  useEffect(() => () => shell.dispose(), [shell]);
  return (
    <group position={position}>
      <mesh geometry={geometry} material={material} />
      <mesh geometry={shell} material={outlineMaterial} />
    </group>
  );
}

function Net() {
  const gl = useThree((s) => s.gl);
  const [mesh, antenna] = useMemo(() => {
    const m = canvasTexture(drawNetTile(), gl);
    m.wrapS = m.wrapT = RepeatWrapping;
    m.repeat.set(NET_W / 0.1, 10);
    return [m, canvasTexture(drawAntenna(), gl)] as const;
  }, [gl]);
  const parts = useMemo(() => ({
    band: new BoxGeometry(NET_W, 0.07, 0.025),
    bottom: new BoxGeometry(NET_W, 0.05, 0.02),
    side: new BoxGeometry(0.05, 1, 0.022),
    post: new CylinderGeometry(0.07, 0.07, 2.6, 16),
    bandMat: toon(scene.netBand),
    postMat: toon(scene.post),
  }), []);
  useEffect(() => () => {
    mesh.dispose();
    antenna.dispose();
    for (const p of Object.values(parts)) p.dispose();
  }, [mesh, antenna, parts]);
  return (
    <group>
      <mesh position={[0, NET_TOP - 0.5, 0]}>
        <planeGeometry args={[NET_W, 1]} />
        <meshBasicMaterial map={mesh} transparent side={DoubleSide} depthWrite={false} />
      </mesh>
      <Outlined geometry={parts.band} material={parts.bandMat} position={[0, NET_TOP - 0.035, 0]} />
      <mesh geometry={parts.bottom} material={parts.bandMat} position={[0, NET_TOP - 0.975, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={parts.side} material={parts.bandMat} position={[s * 4.475, NET_TOP - 0.5, 0]} />
          {/* antenna: 1.8 m, 80 cm above the net */}
          <mesh position={[s * 4.525, NET_TOP + 0.8 - 0.9, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 1.8, 10]} />
            <meshBasicMaterial map={antenna} />
          </mesh>
          <Outlined geometry={parts.post} material={parts.postMat} position={[s * 5.45, 1.3, 0]} />
        </group>
      ))}
    </group>
  );
}
