"use client";
import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { Building, type Model3D } from "./factory-3d";

/** Landing-page factory: an illustrative building with one marker per open report on record. Aggregate only: no factory is named. */
export function FactoryScene({ open, reduced }: { open: number; reduced: boolean }) {
  const model: Model3D = useMemo(() => ({
    name: "Illustrative factory", floors: 5, exits: 4, sprinklers: true, fireAlarm: true, workers: 3200,
    incidents: Array.from({ length: Math.min(open, 8) }, (_, i) => ({ id: `home-${i}`, floor: (i % 5) + 1, kind: "fire" as const, severity: (["near_miss", "minor", "serious", "minor"] as const)[i % 4], status: "reported" as const })),
  }), [open]);
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [14, 13, 16], fov: 38 }} aria-label="Rotating 3D model of an illustrative garment factory with one marker per open safety report">
      <hemisphereLight args={["#dbe6ff", "#1b2a55", 0.95]} /><directionalLight position={[8, 14, 6]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><circleGeometry args={[13, 64]} /><meshStandardMaterial color="#22366e" roughness={1} /></mesh>
      <Building m={model} explode={0.9} layers={{ exits: true, sprinklers: false, incidents: true }} markerScale={2.4} selectedFloor={null} onFloor={() => {}} onMarker={() => {}} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={26} blur={2.4} far={6} />
      <OrbitControls enablePan={false} enableDamping autoRotate={!reduced} autoRotateSpeed={0.7} minDistance={11} maxDistance={26} maxPolarAngle={Math.PI / 2.1} target={[0, 3.2, 0]} />
    </Canvas>
  );
}
