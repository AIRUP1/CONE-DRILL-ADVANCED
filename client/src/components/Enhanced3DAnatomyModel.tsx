/**
 * Enhanced3DAnatomyModel.tsx
 * Interactive 3D rotatable anatomy model with:
 * - Full human body mesh (procedurally generated with Three.js geometry)
 * - 16 clickable muscle group hotspots
 * - OrbitControls for drag rotation
 * - Front/Back/Left/Right/3-Quarter view presets
 * - Hover glow + selected pulse animation
 * - Floating HTML labels anchored to 3D positions
 */

import { useRef, useState, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { MUSCLE_GROUPS, type MuscleGroup } from "@/lib/muscleData";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ViewPreset = "front" | "back" | "left" | "right" | "three-quarter";

interface Props {
  selectedMuscleId: string | null;
  hoveredMuscleId: string | null;
  onSelectMuscle: (id: string | null) => void;
  onHoverMuscle: (id: string | null) => void;
  viewPreset?: ViewPreset;
}

// ─── Camera controller ────────────────────────────────────────────────────────

const VIEW_POSITIONS: Record<ViewPreset, [number, number, number]> = {
  front:          [0, 1.0, 4.5],
  back:           [0, 1.0, -4.5],
  left:           [-4.5, 1.0, 0],
  right:          [4.5, 1.0, 0],
  "three-quarter": [3.0, 1.2, 3.0],
};

function CameraController({ preset }: { preset: ViewPreset }) {
  const { camera } = useThree();
  const targetRef = useRef<[number, number, number]>(VIEW_POSITIONS[preset]);
  const progressRef = useRef(0);
  const startPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.0, 4.5));

  useEffect(() => {
    startPosRef.current = camera.position.clone();
    progressRef.current = 0;
    targetRef.current = VIEW_POSITIONS[preset];
  }, [preset, camera]);

  useFrame((_, delta) => {
    if (progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + delta * 2.5);
      const t = 1 - Math.pow(1 - progressRef.current, 3); // ease-out cubic
      const [tx, ty, tz] = targetRef.current;
      camera.position.lerpVectors(
        startPosRef.current,
        new THREE.Vector3(tx, ty, tz),
        t
      );
      camera.lookAt(0, 1.0, 0);
    }
  });

  return null;
}

// ─── Body mesh (procedural human silhouette) ──────────────────────────────────

function BodyMesh() {
  const bodyParts = [
    // Head
    { geo: new THREE.SphereGeometry(0.18, 16, 16), pos: [0, 1.82, 0] },
    // Neck
    { geo: new THREE.CylinderGeometry(0.07, 0.09, 0.18, 12), pos: [0, 1.64, 0] },
    // Torso upper
    { geo: new THREE.CylinderGeometry(0.28, 0.22, 0.45, 16), pos: [0, 1.35, 0] },
    // Torso lower
    { geo: new THREE.CylinderGeometry(0.22, 0.20, 0.35, 16), pos: [0, 1.0, 0] },
    // Pelvis
    { geo: new THREE.CylinderGeometry(0.22, 0.18, 0.22, 16), pos: [0, 0.78, 0] },
    // Left shoulder
    { geo: new THREE.SphereGeometry(0.1, 12, 12), pos: [-0.38, 1.52, 0] },
    // Right shoulder
    { geo: new THREE.SphereGeometry(0.1, 12, 12), pos: [0.38, 1.52, 0] },
    // Left upper arm
    { geo: new THREE.CylinderGeometry(0.075, 0.065, 0.38, 12), pos: [-0.52, 1.28, 0] },
    // Right upper arm
    { geo: new THREE.CylinderGeometry(0.075, 0.065, 0.38, 12), pos: [0.52, 1.28, 0] },
    // Left forearm
    { geo: new THREE.CylinderGeometry(0.06, 0.05, 0.36, 12), pos: [-0.6, 0.93, 0] },
    // Right forearm
    { geo: new THREE.CylinderGeometry(0.06, 0.05, 0.36, 12), pos: [0.6, 0.93, 0] },
    // Left hand
    { geo: new THREE.BoxGeometry(0.09, 0.12, 0.04), pos: [-0.65, 0.7, 0] },
    // Right hand
    { geo: new THREE.BoxGeometry(0.09, 0.12, 0.04), pos: [0.65, 0.7, 0] },
    // Left thigh
    { geo: new THREE.CylinderGeometry(0.11, 0.095, 0.46, 12), pos: [-0.14, 0.45, 0] },
    // Right thigh
    { geo: new THREE.CylinderGeometry(0.11, 0.095, 0.46, 12), pos: [0.14, 0.45, 0] },
    // Left knee
    { geo: new THREE.SphereGeometry(0.075, 12, 12), pos: [-0.14, 0.2, 0] },
    // Right knee
    { geo: new THREE.SphereGeometry(0.075, 12, 12), pos: [0.14, 0.2, 0] },
    // Left shin
    { geo: new THREE.CylinderGeometry(0.075, 0.06, 0.42, 12), pos: [-0.14, -0.08, 0] },
    // Right shin
    { geo: new THREE.CylinderGeometry(0.075, 0.06, 0.42, 12), pos: [0.14, -0.08, 0] },
    // Left foot
    { geo: new THREE.BoxGeometry(0.09, 0.06, 0.2), pos: [-0.14, -0.33, 0.06] },
    // Right foot
    { geo: new THREE.BoxGeometry(0.09, 0.06, 0.2), pos: [0.14, -0.33, 0.06] },
  ];

  return (
    <group>
      {bodyParts.map((part, i) => (
        <mesh key={i} position={part.pos as [number, number, number]} geometry={part.geo}>
          <meshStandardMaterial
            color="#c8a882"
            roughness={0.7}
            metalness={0.05}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

// ─── Muscle hotspot ───────────────────────────────────────────────────────────

interface HotspotProps {
  muscle: MuscleGroup;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function MuscleHotspot({ muscle, isSelected, isHovered, onSelect, onHover }: HotspotProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    pulseRef.current += delta * 3;

    if (isSelected) {
      const scale = 1 + Math.sin(pulseRef.current) * 0.25;
      meshRef.current.scale.setScalar(scale);
      (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        0.6 + Math.sin(pulseRef.current) * 0.4;
    } else if (isHovered) {
      meshRef.current.scale.setScalar(1.2);
      (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
    } else {
      meshRef.current.scale.setScalar(1.0);
      (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.15;
    }
  });

  const color = isSelected ? muscle.glowColor : isHovered ? muscle.glowColor : muscle.color;

  return (
    <group position={[muscle.position3D.x, muscle.position3D.y, muscle.position3D.z]}>
      {/* Outer glow sphere */}
      {(isSelected || isHovered) && (
        <mesh>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial
            color={muscle.glowColor}
            transparent
            opacity={0.25}
            emissive={muscle.glowColor}
            emissiveIntensity={0.8}
          />
        </mesh>
      )}

      {/* Main hotspot sphere */}
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(muscle.id); }}
        onPointerEnter={(e) => { e.stopPropagation(); onHover(muscle.id); document.body.style.cursor = "pointer"; }}
        onPointerLeave={(e) => { e.stopPropagation(); onHover(null); document.body.style.cursor = "default"; }}
      >
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 0.8 : 0.15}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      {/* HTML label */}
      <Html
        position={[muscle.labelOffset.x * 0.22, muscle.labelOffset.y * 0.22, 0]}
        center
        style={{ pointerEvents: "none" }}
        distanceFactor={6}
      >
        <div
          style={{
            background: isSelected
              ? `${muscle.color}ee`
              : isHovered
              ? `${muscle.color}cc`
              : "rgba(0,0,0,0.75)",
            color: "#fff",
            fontSize: "9px",
            fontWeight: "700",
            fontFamily: "monospace",
            padding: "2px 5px",
            borderRadius: "3px",
            border: `1px solid ${muscle.color}`,
            whiteSpace: "nowrap",
            letterSpacing: "0.5px",
            boxShadow: isSelected ? `0 0 8px ${muscle.glowColor}` : "none",
            transition: "all 0.2s",
          }}
        >
          {muscle.shortName}
        </div>
      </Html>
    </group>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────

function Scene({ selectedMuscleId, hoveredMuscleId, onSelectMuscle, onHoverMuscle, viewPreset }: Props & { viewPreset: ViewPreset }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 1.0, 4.5]} fov={45} />
      <CameraController preset={viewPreset} />

      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 3]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 3, -2]} intensity={0.5} />
      <pointLight position={[0, 3, 2]} intensity={0.4} color="#a0c4ff" />

      {/* Floor grid */}
      <gridHelper args={[4, 10, "#1a3a1a", "#0d2a0d"]} position={[0, -0.38, 0]} />

      {/* Body mesh */}
      <BodyMesh />

      {/* Muscle hotspots */}
      {MUSCLE_GROUPS.map((muscle) => (
        <MuscleHotspot
          key={muscle.id}
          muscle={muscle}
          isSelected={selectedMuscleId === muscle.id}
          isHovered={hoveredMuscleId === muscle.id}
          onSelect={onSelectMuscle}
          onHover={onHoverMuscle}
        />
      ))}

      {/* OrbitControls */}
      <OrbitControls
        target={[0, 1.0, 0]}
        enablePan={false}
        minDistance={2.5}
        maxDistance={7}
        minPolarAngle={Math.PI * 0.1}
        maxPolarAngle={Math.PI * 0.85}
      />
    </>
  );
}

// ─── View preset buttons ──────────────────────────────────────────────────────

const VIEW_PRESETS: { id: ViewPreset; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "three-quarter", label: "3/4" },
];

// ─── Main export ──────────────────────────────────────────────────────────────

export default function Enhanced3DAnatomyModel({
  selectedMuscleId,
  hoveredMuscleId,
  onSelectMuscle,
  onHoverMuscle,
}: Props) {
  const [viewPreset, setViewPreset] = useState<ViewPreset>("front");

  const handleCanvasClick = useCallback(() => {
    // Deselect when clicking empty space — handled by hotspot stopPropagation
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* View preset buttons */}
      <div className="flex gap-1 justify-center mb-2 flex-wrap">
        {VIEW_PRESETS.map((v) => (
          <button
            key={v.id}
            onClick={() => setViewPreset(v.id)}
            className={`px-3 py-1 text-xs font-bold rounded border transition-all ${
              viewPreset === v.id
                ? "bg-lime-500 border-lime-400 text-black"
                : "bg-gray-800 border-gray-600 text-gray-300 hover:border-lime-500 hover:text-lime-400"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* 3D Canvas */}
      <div className="flex-1 min-h-0 rounded-lg overflow-hidden border border-gray-700 bg-gray-950" style={{ minHeight: 380 }}>
        <Canvas
          shadows
          gl={{ antialias: true, alpha: false }}
          style={{ background: "linear-gradient(180deg, #0a1628 0%, #050d18 100%)" }}
          onClick={handleCanvasClick}
        >
          <Scene
            selectedMuscleId={selectedMuscleId}
            hoveredMuscleId={hoveredMuscleId}
            onSelectMuscle={onSelectMuscle}
            onHoverMuscle={onHoverMuscle}
            viewPreset={viewPreset}
          />
        </Canvas>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap gap-1 justify-center">
        {[
          { color: "#e74c3c", label: "Critical Risk" },
          { color: "#e67e22", label: "High Risk" },
          { color: "#f39c12", label: "Medium Risk" },
          { color: "#27ae60", label: "Low Risk" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-gray-400">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Hint */}
      <p className="text-center text-xs text-gray-500 mt-1">
        Click a hotspot to explore · Drag to rotate · Scroll to zoom
      </p>
    </div>
  );
}
