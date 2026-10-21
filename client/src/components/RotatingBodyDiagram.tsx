/**
 * RotatingBodyDiagram — Interactive 3D muscle/bone visualization
 * Uses Three.js via @react-three/fiber to render a stylized human figure
 * with clickable muscle group hotspots, front/back/side view rotation,
 * and animated auto-rotation.
 */
import { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Html } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Eye } from "lucide-react";

// ─── Body part definitions ────────────────────────────────────────────────────

export interface BodyPartDef {
  id: string;
  label: string;
  position: [number, number, number];
  color: string;
  hoverColor: string;
  geometry: "sphere" | "cylinder" | "box" | "capsule";
  args: number[];
  rotation?: [number, number, number];
}

const BODY_PARTS: BodyPartDef[] = [
  // Head
  { id: "head", label: "Head", position: [0, 2.6, 0], color: "#e8c49a", hoverColor: "#ffd9a0", geometry: "sphere", args: [0.28, 16, 16] },
  // Neck
  { id: "neck", label: "Neck", position: [0, 2.25, 0], color: "#e8c49a", hoverColor: "#ffd9a0", geometry: "cylinder", args: [0.1, 0.12, 0.3, 8] },
  // Torso
  { id: "lower_back", label: "Lower Back", position: [0, 1.5, -0.05], color: "#4a7fa5", hoverColor: "#5a9fc5", geometry: "box", args: [0.55, 0.45, 0.28] },
  { id: "shoulder", label: "Shoulders", position: [0, 2.0, 0], color: "#5a8fb5", hoverColor: "#6aafd5", geometry: "box", args: [0.75, 0.38, 0.3] },
  { id: "chest", label: "Chest", position: [0, 1.78, 0.04], color: "#5a8fb5", hoverColor: "#6aafd5", geometry: "box", args: [0.65, 0.32, 0.28] },
  { id: "general", label: "Core / Abs", position: [0, 1.62, 0.05], color: "#4a7fa5", hoverColor: "#5a9fc5", geometry: "box", args: [0.58, 0.18, 0.25] },
  // Left arm
  { id: "shoulder", label: "L Shoulder", position: [-0.52, 2.0, 0], color: "#7b6ea8", hoverColor: "#9b8ec8", geometry: "sphere", args: [0.14, 12, 12] },
  { id: "shoulder", label: "R Shoulder", position: [0.52, 2.0, 0], color: "#7b6ea8", hoverColor: "#9b8ec8", geometry: "sphere", args: [0.14, 12, 12] },
  { id: "shoulder", label: "L Upper Arm", position: [-0.62, 1.72, 0], color: "#7b6ea8", hoverColor: "#9b8ec8", geometry: "cylinder", args: [0.1, 0.09, 0.48, 8] },
  { id: "shoulder", label: "R Upper Arm", position: [0.62, 1.72, 0], color: "#7b6ea8", hoverColor: "#9b8ec8", geometry: "cylinder", args: [0.1, 0.09, 0.48, 8] },
  { id: "shoulder", label: "L Forearm", position: [-0.68, 1.3, 0], color: "#8b7eb8", hoverColor: "#ab9ed8", geometry: "cylinder", args: [0.08, 0.07, 0.42, 8] },
  { id: "shoulder", label: "R Forearm", position: [0.68, 1.3, 0], color: "#8b7eb8", hoverColor: "#ab9ed8", geometry: "cylinder", args: [0.08, 0.07, 0.42, 8] },
  // Hips
  { id: "hip", label: "L Hip", position: [-0.2, 1.18, 0], color: "#c0794a", hoverColor: "#e0996a", geometry: "sphere", args: [0.16, 12, 12] },
  { id: "hip", label: "R Hip", position: [0.2, 1.18, 0], color: "#c0794a", hoverColor: "#e0996a", geometry: "sphere", args: [0.16, 12, 12] },
  { id: "hip", label: "Pelvis", position: [0, 1.18, 0], color: "#b0694a", hoverColor: "#d0896a", geometry: "box", args: [0.52, 0.22, 0.26] },
  // Thighs / Quads / Hamstrings
  { id: "hamstring", label: "L Hamstring", position: [-0.2, 0.78, -0.06], color: "#d4a44a", hoverColor: "#f4c46a", geometry: "cylinder", args: [0.13, 0.12, 0.55, 8] },
  { id: "hamstring", label: "R Hamstring", position: [0.2, 0.78, -0.06], color: "#d4a44a", hoverColor: "#f4c46a", geometry: "cylinder", args: [0.13, 0.12, 0.55, 8] },
  { id: "knee", label: "L Quad", position: [-0.2, 0.78, 0.06], color: "#c4943a", hoverColor: "#e4b45a", geometry: "cylinder", args: [0.12, 0.11, 0.5, 8] },
  { id: "knee", label: "R Quad", position: [0.2, 0.78, 0.06], color: "#c4943a", hoverColor: "#e4b45a", geometry: "cylinder", args: [0.12, 0.11, 0.5, 8] },
  // Knees
  { id: "acl", label: "L Knee", position: [-0.2, 0.48, 0], color: "#e05050", hoverColor: "#ff7070", geometry: "sphere", args: [0.12, 12, 12] },
  { id: "acl", label: "R Knee", position: [0.2, 0.48, 0], color: "#e05050", hoverColor: "#ff7070", geometry: "sphere", args: [0.12, 12, 12] },
  // Calves / Shins
  { id: "ankle", label: "L Calf", position: [-0.2, 0.18, -0.04], color: "#50a878", hoverColor: "#70c898", geometry: "cylinder", args: [0.1, 0.08, 0.48, 8] },
  { id: "ankle", label: "R Calf", position: [0.2, 0.18, -0.04], color: "#50a878", hoverColor: "#70c898", geometry: "cylinder", args: [0.1, 0.08, 0.48, 8] },
  // Ankles / Feet
  { id: "ankle", label: "L Ankle", position: [-0.2, -0.1, 0], color: "#40987a", hoverColor: "#60b89a", geometry: "sphere", args: [0.1, 12, 12] },
  { id: "ankle", label: "R Ankle", position: [0.2, -0.1, 0], color: "#40987a", hoverColor: "#60b89a", geometry: "sphere", args: [0.1, 12, 12] },
  { id: "ankle", label: "L Foot", position: [-0.2, -0.22, 0.08], color: "#38887a", hoverColor: "#58a89a", geometry: "box", args: [0.14, 0.08, 0.26] },
  { id: "ankle", label: "R Foot", position: [0.2, -0.22, 0.08], color: "#38887a", hoverColor: "#58a89a", geometry: "box", args: [0.14, 0.08, 0.26] },
];

// ─── Color legend ─────────────────────────────────────────────────────────────

export const BODY_PART_COLORS: Record<string, string> = {
  ankle: "#40987a",
  acl: "#e05050",
  knee: "#c4943a",
  hamstring: "#d4a44a",
  hip: "#c0794a",
  lower_back: "#4a7fa5",
  shoulder: "#7b6ea8",
  general: "#4a7fa5",
  head: "#e8c49a",
  chest: "#5a8fb5",
};

// ─── Single mesh component ────────────────────────────────────────────────────

function BodyMesh({
  part,
  isActive,
  isHighlighted,
  onClick,
}: {
  part: BodyPartDef;
  isActive: boolean;
  isHighlighted: boolean;
  onClick: (id: string) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (!meshRef.current) return;
    const target = isActive ? 1.12 : hovered ? 1.06 : 1.0;
    meshRef.current.scale.lerp(new THREE.Vector3(target, target, target), 0.12);
  });

  const color = isActive || isHighlighted ? part.hoverColor : part.color;
  const emissive = isActive ? part.hoverColor : hovered ? part.color : "#000000";
  const emissiveIntensity = isActive ? 0.4 : hovered ? 0.15 : 0;

  let geometry: React.ReactNode;
  if (part.geometry === "sphere") {
    geometry = <sphereGeometry args={part.args as [number, number, number]} />;
  } else if (part.geometry === "cylinder") {
    geometry = <cylinderGeometry args={part.args as [number, number, number, number]} />;
  } else if (part.geometry === "capsule") {
    geometry = <capsuleGeometry args={part.args as [number, number, number, number]} />;
  } else {
    geometry = <boxGeometry args={part.args as [number, number, number]} />;
  }

  return (
    <mesh
      ref={meshRef}
      position={part.position}
      rotation={part.rotation ?? [0, 0, 0]}
      onClick={(e) => { e.stopPropagation(); onClick(part.id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = "default"; }}
    >
      {geometry}
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.6}
        metalness={0.1}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
}

// ─── Spine line ───────────────────────────────────────────────────────────────

function SpineLine() {
  const points = [
    new THREE.Vector3(0, 2.2, -0.04),
    new THREE.Vector3(0, 1.95, -0.04),
    new THREE.Vector3(0, 1.7, -0.05),
    new THREE.Vector3(0, 1.45, -0.06),
    new THREE.Vector3(0, 1.2, -0.05),
  ];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return (
    <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: "#ffffff", opacity: 0.15, transparent: true }))} />
  );
}

// ─── Auto-rotating figure ─────────────────────────────────────────────────────

function Figure({
  activeBodyPart,
  hoveredBodyPart,
  onPartClick,
  autoRotate,
  targetRotation,
}: {
  activeBodyPart: string | null;
  hoveredBodyPart: string | null;
  onPartClick: (id: string) => void;
  autoRotate: boolean;
  targetRotation: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const currentY = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.4;
    } else {
      // Lerp to target rotation
      const diff = targetRotation - currentY.current;
      currentY.current += diff * 0.08;
      groupRef.current.rotation.y = currentY.current;
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.2, 0]}>
      <SpineLine />
      {BODY_PARTS.map((part, i) => (
        <BodyMesh
          key={`${part.id}-${i}`}
          part={part}
          isActive={activeBodyPart === part.id}
          isHighlighted={hoveredBodyPart === part.id}
          onClick={onPartClick}
        />
      ))}
    </group>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────

function Scene({
  activeBodyPart,
  hoveredBodyPart,
  onPartClick,
  autoRotate,
  targetRotation,
}: {
  activeBodyPart: string | null;
  hoveredBodyPart: string | null;
  onPartClick: (id: string) => void;
  autoRotate: boolean;
  targetRotation: number;
}) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 3]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 3, -2]} intensity={0.4} color="#88aaff" />
      <pointLight position={[0, 4, 2]} intensity={0.5} color="#aaffcc" />
      <Figure
        activeBodyPart={activeBodyPart}
        hoveredBodyPart={hoveredBodyPart}
        onPartClick={onPartClick}
        autoRotate={autoRotate}
        targetRotation={targetRotation}
      />
    </>
  );
}

// ─── View presets ─────────────────────────────────────────────────────────────

const VIEW_PRESETS: { label: string; rotation: number }[] = [
  { label: "Front", rotation: 0 },
  { label: "Side", rotation: Math.PI / 2 },
  { label: "Back", rotation: Math.PI },
  { label: "¾", rotation: Math.PI / 4 },
];

// ─── Main exported component ──────────────────────────────────────────────────

export default function RotatingBodyDiagram({
  activeBodyPart,
  hoveredBodyPart,
  onPartClick,
}: {
  activeBodyPart: string | null;
  hoveredBodyPart?: string | null;
  onPartClick: (id: string) => void;
}) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [targetRotation, setTargetRotation] = useState(0);
  const [activeView, setActiveView] = useState("Front");

  const handleViewSelect = (preset: { label: string; rotation: number }) => {
    setAutoRotate(false);
    setTargetRotation(preset.rotation);
    setActiveView(preset.label);
  };

  const toggleAutoRotate = () => {
    setAutoRotate((v) => !v);
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Canvas */}
      <div className="flex-1 relative">
        <Canvas
          camera={{ position: [0, 0.5, 4.5], fov: 45 }}
          style={{ background: "transparent" }}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <Scene
              activeBodyPart={activeBodyPart}
              hoveredBodyPart={hoveredBodyPart ?? null}
              onPartClick={onPartClick}
              autoRotate={autoRotate}
              targetRotation={targetRotation}
            />
          </Suspense>
        </Canvas>

        {/* Auto-rotate indicator */}
        {autoRotate && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-full px-2.5 py-1 text-xs text-white/50">
            <div className="w-1.5 h-1.5 rounded-full bg-[#AAFF00] animate-pulse" />
            Rotating
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-white/8 bg-black/20">
        {/* View presets */}
        <div className="flex items-center gap-1">
          {VIEW_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => handleViewSelect(preset)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                activeView === preset.label && !autoRotate
                  ? "bg-[#AAFF00]/20 text-[#AAFF00] border border-[#AAFF00]/30"
                  : "text-white/40 hover:text-white/70 hover:bg-white/5"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Auto-rotate toggle */}
        <button
          onClick={toggleAutoRotate}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all ${
            autoRotate
              ? "bg-[#AAFF00]/20 text-[#AAFF00] border border-[#AAFF00]/30"
              : "text-white/40 hover:text-white/70 border border-white/10"
          }`}
        >
          <RotateCcw className="w-3 h-3" />
          Auto
        </button>
      </div>
    </div>
  );
}
