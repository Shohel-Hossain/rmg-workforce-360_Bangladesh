"use client";
import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { IncidentKind, IncidentStatus, Severity } from "@/lib/types";

export interface Model3D {
  name: string; floors: number; exits: number; sprinklers: boolean; fireAlarm: boolean; workers: number;
  incidents: { id: string; floor: number; kind: IncidentKind; severity: Severity; status: IncidentStatus }[];
}
const SEV_COLOR: Record<Severity, string> = { near_miss: "#F5B7AE", minor: "#E8786C", serious: "#C8372D", critical: "#7E1A14" };
const DEPTS = ["Packing & dispatch", "Finishing", "Sewing", "Sewing", "Cutting", "Quality", "Sewing", "Washing", "Sample room"];
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

export function Building({ m, explode, layers, selectedFloor, onFloor, onMarker, markerScale = 1 }: { markerScale?: number; m: Model3D; explode: number; layers: { exits: boolean; sprinklers: boolean; incidents: boolean }; selectedFloor: number | null; onFloor: (f: number) => void; onMarker: (id: string | null) => void }) {
  const W = Math.min(13, Math.max(7, 5 + m.workers / 900)), D = 5, FH = 1;
  const gap = explode * 0.9;
  const windows = useMemo(() => Array.from({ length: Math.floor(W / 0.9) }, (_, i) => -W / 2 + 0.7 + i * 0.9), [W]);
  const marks = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => { marks.current.forEach((mm, i) => { if (mm) mm.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.5 + i) * 0.12); }); });
  const roofY = m.floors * FH + (m.floors - 1) * gap;
  const teeth = Math.max(3, Math.floor(W / 2.2));
  const roofShape = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(W / teeth, 0); s.lineTo(W / teeth, 0.7); s.lineTo(0, 0); return s; }, [W, teeth]);
  const exitSpots = useMemo(() => Array.from({ length: m.exits }, (_, i) => { const t = (i + 0.5) / m.exits; return [-W / 2 + t * W, 0.25, i % 2 ? -D / 2 - 0.05 : D / 2 + 0.05] as const; }), [m.exits, W]);
  return (
    <group>
      {Array.from({ length: m.floors }, (_, f) => {
        const y = f * (FH + gap) + FH / 2; const sel = selectedFloor === f;
        return (
          <group key={f} position={[0, y, 0]}>
            <mesh onClick={(e) => { e.stopPropagation(); onFloor(f); }} castShadow receiveShadow>
              <boxGeometry args={[W, FH * 0.96, D]} />
              <meshStandardMaterial color={sel ? "#3b6fd8" : "#c9d3e8"} emissive={sel ? "#1e3a8a" : "#000"} emissiveIntensity={sel ? 0.5 : 0} roughness={0.8} />
            </mesh>
            {[1, -1].map((side) => windows.map((x) => (<mesh key={`${side}${x}`} position={[x, 0.05, side * (D / 2 + 0.01)]}><boxGeometry args={[0.55, 0.38, 0.03]} /><meshStandardMaterial color="#1b2a4e" roughness={0.3} metalness={0.2} /></mesh>)))}
          </group>
        );
      })}
      {/* sawtooth roof */}
      {Array.from({ length: teeth }, (_, i) => (
        <mesh key={i} position={[-W / 2 + i * (W / teeth), roofY, -D / 2]} castShadow><extrudeGeometry args={[roofShape, { depth: D, bevelEnabled: false }]} /><meshStandardMaterial color="#8d9bb8" roughness={0.7} /></mesh>
      ))}
      {/* chimney + stair towers */}
      <mesh position={[W / 2 + 1.2, (roofY + 1.5) / 2, -D / 2 - 0.8]} castShadow><cylinderGeometry args={[0.35, 0.5, roofY + 1.5, 20]} /><meshStandardMaterial color="#7a5a4a" roughness={0.9} /></mesh>
      {[-1, 1].map((s) => (<mesh key={s} position={[s * (W / 2 + 0.55), (roofY + 0.9) / 2, D / 2 - 0.9]} castShadow><boxGeometry args={[1.1, roofY + 0.9, 1.6]} /><meshStandardMaterial color="#a9b6d1" roughness={0.8} /></mesh>))}
      {/* gate & wall */}
      <mesh position={[0, 0.2, D / 2 + 3.2]}><boxGeometry args={[W + 5, 0.4, 0.15]} /><meshStandardMaterial color="#94a3c4" /></mesh>
      <mesh position={[0, 0.2, -D / 2 - 3.2]}><boxGeometry args={[W + 5, 0.4, 0.15]} /><meshStandardMaterial color="#94a3c4" /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 + 2.5), 0.2, 0]}><boxGeometry args={[0.15, 0.4, D + 6.4]} /><meshStandardMaterial color="#94a3c4" /></mesh>)}
      {/* exits (declared) */}
      {layers.exits && exitSpots.map((p, i) => (<mesh key={i} position={[p[0], p[1], p[2]]}><boxGeometry args={[0.6, 0.5, 0.08]} /><meshStandardMaterial color="#2FD38F" emissive="#2FD38F" emissiveIntensity={0.9} /></mesh>))}
      {/* sprinklers (declared) */}
      {layers.sprinklers && m.sprinklers && Array.from({ length: m.floors }, (_, f) => Array.from({ length: 10 }, (_, i) => (<mesh key={`${f}-${i}`} position={[-W / 2 + 0.8 + (i % 5) * ((W - 1.6) / 4), f * (FH + gap) + FH - 0.08, i < 5 ? -1 : 1]}><sphereGeometry args={[0.07, 8, 8]} /><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.8} /></mesh>)))}
      {/* incidents */}
      {layers.incidents && m.incidents.map((inc, i) => {
        const h = hash(inc.id); const f = Math.min(m.floors - 1, Math.max(0, inc.floor - 1));
        const x = -W / 2 + 1 + (h % 100) / 100 * (W - 2), z = -D / 2 + 1 + ((h >> 7) % 100) / 100 * (D - 2);
        return (
          <mesh key={inc.id} ref={(el) => { if (el) marks.current[i] = el; }} position={[x, f * (FH + gap) + FH + 0.35, z]} onPointerOver={() => onMarker(inc.id)} onPointerOut={() => onMarker(null)}>
            <coneGeometry args={[0.2 * markerScale, 0.5 * markerScale, 16]} /><meshStandardMaterial color={SEV_COLOR[inc.severity]} emissive={SEV_COLOR[inc.severity]} emissiveIntensity={0.7} />
          </mesh>
        );
      })}
    </group>
  );
}
function Ground() { return (<group><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#dfe6f3" roughness={1} /></mesh><gridHelper args={[60, 60, "#b9c3d8", "#cfd8ea"]} position={[0, 0, 0]} /></group>); }

export function Factory3D({ model }: { model: Model3D }) {
  const [explode, setExplode] = useState(0);
  const [layers, setLayers] = useState({ exits: true, sprinklers: true, incidents: true });
  const [floor, setFloor] = useState<number | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [spin, setSpin] = useState(false);
  const inc = model.incidents.find((i) => i.id === hover);
  const perFloor = Math.round(model.workers / model.floors);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="relative overflow-hidden rounded-xl border" style={{ borderColor: "var(--border)", background: "linear-gradient(#eaf0fb,#f6f8fd)", height: "min(70vh, 620px)", minHeight: 380 }}>
        <Canvas shadows camera={{ position: [14, 10, 16], fov: 38 }} onPointerMissed={() => setFloor(null)} aria-label="Interactive 3D model of the factory building">
          <hemisphereLight args={["#ffffff", "#9fb0d3", 0.9]} /><directionalLight position={[8, 14, 6]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
          <Ground />
          <Building m={model} explode={explode} layers={layers} selectedFloor={floor} onFloor={setFloor} onMarker={setHover} />
          <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={30} blur={2.2} far={6} />
          <OrbitControls enableDamping makeDefault autoRotate={spin} autoRotateSpeed={0.9} minDistance={8} maxDistance={40} maxPolarAngle={Math.PI / 2.05} target={[0, model.floors * 0.4, 0]} />
          {inc && <Html position={[0, model.floors + 1.5, 0]} center><div className="pointer-events-none whitespace-nowrap rounded-md bg-dye-900 px-2 py-1 text-xs font-semibold text-white shadow">{inc.id} · {inc.kind.replace(/_/g, " ")} · floor {inc.floor} · {inc.status.replace(/_/g, " ")}</div></Html>}
        </Canvas>
        <div className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-dye-700">Drag to rotate · scroll to zoom · click a floor</div>
      </div>
      <aside className="card self-start space-y-4 p-4 text-sm">
        <div><h2 className="text-lg font-bold">{model.name}</h2><p className="text-xs" style={{ color: "var(--muted)" }}>Illustrative model built from declared figures: {model.floors} floors, {model.exits} exits. It is not a building survey or engineering assessment.</p></div>
        <fieldset><legend className="mb-1 font-semibold">Layers</legend>
          {([["exits", `Fire exits (${model.exits}, declared)`], ["sprinklers", model.sprinklers ? "Sprinklers (declared)" : "Sprinklers — none declared"], ["incidents", `Incident markers (${model.incidents.length})`]] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 py-0.5"><input type="checkbox" checked={layers[k]} onChange={(e) => setLayers({ ...layers, [k]: e.target.checked })} />{l}</label>))}
          <label className="flex items-center gap-2 py-0.5"><input type="checkbox" checked={spin} onChange={(e) => setSpin(e.target.checked)} />Auto-rotate</label>
        </fieldset>
        <label className="block"><span className="mb-1 block font-semibold">Separate floors</span><input type="range" min={0} max={1} step={0.05} value={explode} onChange={(e) => setExplode(Number(e.target.value))} className="w-full" aria-label="Separate floors" /></label>
        <div className="rounded-lg bg-[var(--bg)] p-3">
          {floor === null ? <p style={{ color: "var(--muted)" }}>Click a floor to see its illustrative use and headcount.</p> : (<><div className="font-semibold">Floor {floor + 1}</div><div>Typical use: {DEPTS[floor % DEPTS.length]}</div><div>Approx. headcount: {perFloor.toLocaleString()} (declared total ÷ floors)</div><div>Incidents recorded here: {model.incidents.filter((i) => i.floor === floor + 1).length}</div></>)}
        </div>
        <ul className="space-y-1 text-xs"><li><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#2FD38F]" />Fire exit</li><li><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#38bdf8]" />Sprinkler head</li><li><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: SEV_COLOR.serious }} />Incident (colour = severity)</li></ul>
      </aside>
    </div>
  );
}

const COLORS = [["Indigo denim", "#2A3F78"], ["Cotton white", "#f2f4f8"], ["Bottle green", "#0B7F56"], ["Madder red", "#C8372D"], ["Turmeric", "#E7A117"]] as const;
export function Tee({ color }: { color: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.5; });
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.65, 2.05); s.lineTo(-1.65, 1.75); s.lineTo(-2.7, 0.7); s.lineTo(-2.15, 0.1); s.lineTo(-1.45, 0.7); s.lineTo(-1.45, -2.1);
    s.lineTo(1.45, -2.1); s.lineTo(1.45, 0.7); s.lineTo(2.15, 0.1); s.lineTo(2.7, 0.7); s.lineTo(1.65, 1.75); s.lineTo(0.65, 2.05);
    s.quadraticCurveTo(0, 1.15, -0.65, 2.05);
    return new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 6, curveSegments: 16 });
  }, []);
  return (<group ref={ref} position={[0, 0, -0.2]}><mesh geometry={geo} castShadow><meshStandardMaterial color={color} roughness={0.95} /></mesh></group>);
}
export function Garment3D() {
  const [c, setC] = useState<string>(COLORS[0][1]);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="overflow-hidden rounded-xl border" style={{ borderColor: "var(--border)", background: "linear-gradient(#eaf0fb,#f6f8fd)", height: "min(60vh, 520px)", minHeight: 340 }}>
        <Canvas camera={{ position: [0, 0.5, 8], fov: 38 }} aria-label="Rotating 3D sample garment"><hemisphereLight args={["#ffffff", "#9fb0d3", 1]} /><directionalLight position={[4, 6, 5]} intensity={1.3} /><Tee color={c} /><OrbitControls enablePan={false} minDistance={5} maxDistance={14} /></Canvas>
      </div>
      <aside className="card self-start space-y-3 p-4 text-sm"><h2 className="text-lg font-bold">Sample garment</h2><p className="text-xs" style={{ color: "var(--muted)" }}>A generic T-shirt form generated in code. It is a visual illustration, not a product specification.</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Fabric colour">{COLORS.map(([n, h]) => (<button key={h} type="button" role="radio" aria-checked={c === h} aria-label={n} title={n} onClick={() => setC(h)} className="h-9 w-9 rounded-full border-2" style={{ background: h, borderColor: c === h ? "#E7A117" : "var(--border)" }} />))}</div></aside>
    </div>
  );
}
