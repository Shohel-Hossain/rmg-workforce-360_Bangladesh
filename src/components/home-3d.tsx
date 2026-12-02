"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Tee } from "./factory-3d";

export interface Pillar { x: number; y: number; n: number; district: string }
const MAP_W = 640, MAP_H = 780, S = 0.0085; // projected px -> world units
const wx = (x: number) => (x - MAP_W / 2) * S, wz = (y: number) => (y - MAP_H / 2) * S;

function Land({ rings }: { rings: [number, number][][] }) {
  const geo = useMemo(() => {
    const shapes = rings.map((r) => { const sh = new THREE.Shape(); r.forEach(([x, y], i) => (i ? sh.lineTo(wx(x), -wz(y)) : sh.moveTo(wx(x), -wz(y)))); sh.closePath(); return sh; });
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2); // lay flat: shape y becomes -z, depth becomes +y
    return g;
  }, [rings]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial color="#27407f" roughness={0.75} metalness={0.05} /></mesh>
      <lineSegments geometry={edges} position={[0, 0.002, 0]}><lineBasicMaterial color="#6fe8b7" transparent opacity={0.55} /></lineSegments>
    </group>
  );
}
function Tower({ p, i, animate }: { p: Pillar; i: number; animate: boolean }) {
  const h = 0.16 + Math.sqrt(p.n) * 0.13;
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (!ref.current) return; const t = animate ? Math.min(1, Math.max(0, (clock.elapsedTime - 0.4 - i * 0.06) / 0.9)) : 1; ref.current.scale.y = 1 - Math.pow(1 - t, 3); });
  const r = 0.05 + Math.min(0.07, p.n * 0.003);
  return (
    <group position={[wx(p.x), 0.16, wz(p.y)]}>
      <group ref={ref}>
        <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r, r * 1.15, h, 20]} /><meshStandardMaterial color="#2FD38F" emissive="#0f9d6b" emissiveIntensity={0.55} roughness={0.35} /></mesh>
        <mesh position={[0, h + 0.03, 0]}><sphereGeometry args={[r * 1.15, 20, 14]} /><meshStandardMaterial color="#c9ffe8" emissive="#2FD38F" emissiveIntensity={0.9} /></mesh>
      </group>
    </group>
  );
}
function Scene({ rings, pillars, reduced }: { rings: [number, number][][]; pillars: Pillar[]; reduced: boolean }) {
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
      <group ref={g} rotation={[0, 0, 0]}><Land rings={rings} />{pillars.map((p, i) => <Tower key={p.district + i} p={p} i={i} animate={!reduced} />)}</group>
    </>
  );
}
export function HomeMap3D({ rings, pillars, reduced }: { rings: [number, number][][]; pillars: Pillar[]; reduced: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [-0.2, 8.3, 7.1], fov: 34 }} gl={{ antialias: true, alpha: true }} style={{ touchAction: "pan-y" }} aria-label="3D map of Bangladesh with towers where garment factories cluster">
      <Scene rings={rings} pillars={pillars} reduced={reduced} />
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
