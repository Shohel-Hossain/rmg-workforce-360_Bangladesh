"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Tee } from "./factory-3d";

export interface Pillar { x: number; y: number; n: number; district: string }
const MAP_W = 640, MAP_H = 780, S = 0.0085; // projected px -> world units
const wx = (x: number) => (x - MAP_W / 2) * S, wz = (y: number) => (y - MAP_H / 2) * S;

const inside = (x: number, y: number, rings: [number, number][][]) => {
  let c = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** The land is drawn as a halftone: a grid of small discs clipped to the real outline, with a bright coastline on top. */
function Land({ rings }: { rings: [number, number][][] }) {
  const { pts } = useMemo(() => {
    const out: { x: number; z: number; t: number }[] = []; const step = 7.2;
    for (let y = 20; y < MAP_H - 20; y += step) for (let x = 20 + ((Math.round(y / step) % 2) * step) / 2; x < MAP_W - 20; x += step) if (inside(x, y, rings)) out.push({ x: wx(x), z: wz(y), t: (y / MAP_H) * 0.7 + (Math.sin(x * 0.05) * 0.5 + 0.5) * 0.3 });
    return { pts: out };
  }, [rings]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const lines = useMemo(() => rings.map((r) => new THREE.BufferGeometry().setFromPoints([...r, r[0]].map(([x, y]) => new THREE.Vector3(wx(x), 0.045, wz(y))))), [rings]);
  const setRef = (m: THREE.InstancedMesh | null) => {
    (ref as { current: THREE.InstancedMesh | null }).current = m; if (!m) return;
    const o = new THREE.Object3D(); const c = new THREE.Color(); const a = new THREE.Color("#3C63C9"), b = new THREE.Color("#3FD6A0");
    pts.forEach((p, i) => { o.position.set(p.x, 0.02, p.z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.copy(a).lerp(b, p.t)); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
  return (
    <group>
      <instancedMesh key={pts.length} ref={setRef} args={[undefined, undefined, pts.length]}><cylinderGeometry args={[0.032, 0.032, 0.05, 10]} /><meshStandardMaterial roughness={0.5} emissive="#2a4aa8" emissiveIntensity={0.35} /></instancedMesh>
      {lines.map((g, i) => (<line key={i}><primitive object={g} attach="geometry" /><lineBasicMaterial color="#8FF3CF" transparent opacity={0.85} /></line>))}
    </group>
  );
}
function Tower({ p, i, animate, active, onHover, onPick }: { p: Pillar; i: number; animate: boolean; active: boolean; onHover: (d: string | null) => void; onPick: (d: string) => void }) {
  const h = 0.3 + Math.sqrt(p.n) * 0.2;
  const ref = useRef<THREE.Group>(null); const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return; const t = animate ? Math.min(1, Math.max(0, (clock.elapsedTime - 0.4 - i * 0.08) / 1.0)) : 1;
    const w = ref.current.scale.x + ((active ? 1.5 : 1) - ref.current.scale.x) * 0.2;
    ref.current.scale.set(w, 1 - Math.pow(1 - t, 3), w);
    if (ring.current && animate) { const k = ((clock.elapsedTime * 0.5 + i * 0.37) % 1); ring.current.scale.setScalar(1 + k * 2.2); (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - k); }
  });
  const r = 0.035 + Math.min(0.03, p.n * 0.0012);
  return (
    <group position={[wx(p.x), 0.05, wz(p.y)]}
      onPointerOver={(e) => { e.stopPropagation(); onHover(p.district); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
      onClick={(e) => { e.stopPropagation(); onPick(p.district); }}>
      <mesh position={[0, 0.6, 0]} visible={false}><cylinderGeometry args={[0.28, 0.28, 1.4, 8]} /><meshBasicMaterial /></mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[0.09, 0.115, 32]} /><meshBasicMaterial color="#9CFFD8" transparent opacity={0.6} depthWrite={false} /></mesh>
      <group ref={ref}>
        <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r * 0.55, r, h, 16]} /><meshStandardMaterial color={active ? "#B8FFE3" : "#46E3A5"} emissive="#16b07a" emissiveIntensity={active ? 1.4 : 0.8} roughness={0.3} transparent opacity={0.92} /></mesh>
        <mesh position={[0, h + 0.04, 0]}><sphereGeometry args={[r * 1.5, 18, 14]} /><meshStandardMaterial color="#F4FFFA" emissive="#7CF0C0" emissiveIntensity={1.2} /></mesh>
      </group>
    </group>
  );
}
type Ix = { active: string | null; onHover: (d: string | null) => void; onPick: (d: string) => void };
function Scene({ rings, pillars, reduced, ix }: { rings: [number, number][][]; pillars: Pillar[]; reduced: boolean; ix: Ix }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock, pointer }) => {
    if (!g.current || reduced) return;
    const ty = Math.sin(clock.elapsedTime * 0.25) * 0.18 + pointer.x * 0.35, tx = -pointer.y * 0.08;
    g.current.rotation.y += (ty - g.current.rotation.y) * 0.05; g.current.rotation.x += (tx - g.current.rotation.x) * 0.05;
  });
  return (
    <>
      <hemisphereLight args={["#cfe0ff", "#1a2447", 0.9]} />
      <directionalLight position={[-4, 8, 6]} intensity={1.6} />
      <pointLight position={[2, 3, 1]} intensity={8} color="#2FD38F" distance={9} />
      <group ref={g} rotation={[0, 0, 0]}><Land rings={rings} />{pillars.map((p, i) => <Tower key={p.district + i} p={p} i={i} animate={!reduced} active={ix.active === p.district} onHover={ix.onHover} onPick={ix.onPick} />)}</group>
    </>
  );
}
export function HomeMap3D({ rings, pillars, reduced, ix }: { rings: [number, number][][]; pillars: Pillar[]; reduced: boolean; ix: Ix }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0.15, 10, 6.6], fov: 31 }} gl={{ antialias: true, alpha: true }} style={{ touchAction: "pan-y" }} aria-label="3D map of Bangladesh with towers where garment factories cluster">
      <Scene rings={rings} pillars={pillars} reduced={reduced} ix={ix} />
    </Canvas>
  );
}

/** Small spinning garment for the feature card. */
function Spin({ color, reduced }: { color: string; reduced: boolean }) {
  const r = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (r.current && !reduced) r.current.rotation.y += d * 0.6; });
  return <group ref={r} scale={0.95}><Tee color={color} /></group>;
}
export function GarmentSpin({ reduced }: { reduced: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.4, 8], fov: 38 }} gl={{ alpha: true }} aria-label="Rotating 3D sample garment">
      <hemisphereLight args={["#ffffff", "#9fb0d3", 1]} /><directionalLight position={[4, 6, 5]} intensity={1.3} /><Spin color="#2E4C8F" reduced={reduced} />
    </Canvas>
  );
}
