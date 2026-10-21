import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls, PerspectiveCamera, Text } from "@react-three/drei";
import * as THREE from "three";
import type { Drill, ConePosition, MovementType } from "@/lib/drillData";
import { MOVEMENT_COLORS } from "@/lib/drillData";
import type { LandscapeType } from "@/components/FieldLandscape";
import { getRunnerAvatar, type RunnerAvatarId } from "@/lib/runnerAvatars";
import { getRunnerIdentityColors, getRunnerMotionProfile, type RunnerIdentity, type RunnerMovement } from "@/lib/runnerMotion";

export type RunnerPosition = {
  x: number;
  y: number;
  angle: number;
  segmentIndex: number;
  progress: number;
};

type Drill3DSceneProps = {
  drill: Drill | null;
  athlete: RunnerPosition;
  isPlaying: boolean;
  isComplete: boolean;
  showPath: boolean;
  showLabels: boolean;
  avatarId: RunnerAvatarId;
  identity: RunnerIdentity;
  landscape?: LandscapeType;
};

const WORLD_WIDTH = 12;
const WORLD_DEPTH = 8;

function toWorld(point: Pick<ConePosition, "x" | "y">): [number, number, number] {
  return [((point.x - 50) / 100) * WORLD_WIDTH, 0.08, ((point.y - 50) / 100) * WORLD_DEPTH];
}

function fieldColors(landscape: LandscapeType | undefined) {
  if (landscape === "basketball") return { surface: "#9a5e31", stripes: "#e7c598", sky: "#111018" };
  if (landscape === "track") return { surface: "#7f1d1d", stripes: "#fca5a5", sky: "#11151b" };
  if (landscape === "hockey") return { surface: "#b9e7f1", stripes: "#60a5fa", sky: "#081c2b" };
  if (landscape === "baseball") return { surface: "#8b5a2b", stripes: "#fcd39b", sky: "#18130f" };
  return { surface: "#0f5e35", stripes: "#7cc784", sky: "#07100d" };
}

function Field({ landscape }: { landscape?: LandscapeType }) {
  const palette = fieldColors(landscape);
  const horizontalLines = Array.from({ length: 7 }, (_, i) => -WORLD_DEPTH / 2 + 0.75 + i * 1.1);
  const verticalLines = Array.from({ length: 11 }, (_, i) => -WORLD_WIDTH / 2 + 0.7 + i * 1.06);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[WORLD_WIDTH, WORLD_DEPTH]} /><meshStandardMaterial color={palette.surface} roughness={0.85} metalness={0.05} /></mesh>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[WORLD_WIDTH - 0.2, WORLD_DEPTH - 0.2]} /><meshBasicMaterial color={palette.surface} transparent opacity={0.15} /></mesh>
    {horizontalLines.map((z) => <Line key={`h-${z}`} points={[[-WORLD_WIDTH / 2 + 0.18, 0.025, z], [WORLD_WIDTH / 2 - 0.18, 0.025, z]]} color={palette.stripes} transparent opacity={0.22} lineWidth={0.6} />)}
    {verticalLines.map((x) => <Line key={`v-${x}`} points={[[x, 0.025, -WORLD_DEPTH / 2 + 0.18], [x, 0.025, WORLD_DEPTH / 2 - 0.18]]} color={palette.stripes} transparent opacity={0.13} lineWidth={0.5} />)}
    <Line points={[[-WORLD_WIDTH / 2, 0.03, -WORLD_DEPTH / 2], [WORLD_WIDTH / 2, 0.03, -WORLD_DEPTH / 2], [WORLD_WIDTH / 2, 0.03, WORLD_DEPTH / 2], [-WORLD_WIDTH / 2, 0.03, WORLD_DEPTH / 2], [-WORLD_WIDTH / 2, 0.03, -WORLD_DEPTH / 2]]} color={palette.stripes} transparent opacity={0.6} lineWidth={1} />
  </group>;
}

function Cone({ cone, active, touched }: { cone: ConePosition; active: boolean; touched: boolean }) {
  const [x, y, z] = toWorld(cone);
  const glow = active ? "#fb923c" : touched ? "#fbbf24" : "#f97316";
  return <group position={[x, y, z]}>
    <mesh castShadow position={[0, 0.19, 0]}><coneGeometry args={[0.16, 0.38, 24]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={active ? 0.6 : 0.13} roughness={0.5} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}><circleGeometry args={[active ? 0.38 : 0.24, 32]} /><meshBasicMaterial color={glow} transparent opacity={active ? 0.25 : 0.1} /></mesh>
  </group>;
}

function RunnerBody({ avatarId, athlete, isPlaying, movement, identity }: { avatarId: RunnerAvatarId; athlete: RunnerPosition; isPlaying: boolean; movement: RunnerMovement; identity: RunnerIdentity }) {
  const avatar = getRunnerAvatar(avatarId);
  const colors = getRunnerIdentityColors(identity, avatar);
  const profile = getRunnerMotionProfile(movement);
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const phase = isPlaying ? time * profile.gaitSpeed : 0;
    const stride = isPlaying ? Math.sin(phase) : 0;
    const cross = isPlaying ? Math.sin(phase * 0.5) * profile.crossover : 0;
    const sideStep = isPlaying ? Math.sin(phase) * profile.lateralStep : 0;
    if (root.current) {
      const [x, , z] = toWorld(athlete);
      root.current.position.set(x, isPlaying ? 0.04 + Math.abs(stride) * profile.bounce : 0.04, z);
      root.current.rotation.y = -THREE.MathUtils.degToRad(athlete.angle) + Math.PI / 2 + profile.facingOffset;
    }
    if (torso.current) {
      torso.current.rotation.x = profile.forwardLean + (isPlaying ? Math.abs(stride) * 0.035 : 0);
      torso.current.rotation.z = isPlaying ? profile.sideLean * Math.sin(phase * 0.5) : 0;
    }
    if (leftArm.current) leftArm.current.rotation.x = isPlaying ? stride * profile.armSwing : 0;
    if (rightArm.current) rightArm.current.rotation.x = isPlaying ? -stride * profile.armSwing : 0;
    if (leftLeg.current) {
      leftLeg.current.rotation.x = isPlaying ? -stride * profile.legStride + cross : 0;
      leftLeg.current.position.x = -0.115 + sideStep * 0.17;
      leftLeg.current.position.z = cross * 0.11;
    }
    if (rightLeg.current) {
      rightLeg.current.rotation.x = isPlaying ? stride * profile.legStride - cross : 0;
      rightLeg.current.position.x = 0.115 - sideStep * 0.17;
      rightLeg.current.position.z = -cross * 0.11;
    }
    if (halo.current) {
      const scale = isPlaying ? 1.15 + Math.abs(stride) * 0.38 : 1.05;
      halo.current.scale.setScalar(scale);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = isPlaying ? 0.16 + Math.abs(stride) * 0.16 : 0.1;
    }
  });

  return <group ref={root}>
    <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><ringGeometry args={[0.32, 0.5, 36]} /><meshBasicMaterial color={colors.accent} transparent opacity={0.12} side={THREE.DoubleSide} /></mesh>
    <group ref={torso}>
      <mesh castShadow position={[0, 1.32, 0]}><sphereGeometry args={[0.17, 20, 20]} /><meshStandardMaterial color="#e8b08e" roughness={0.62} /></mesh>
      <mesh castShadow position={[0, 1.16, -0.115]}><boxGeometry args={[0.26, 0.09, 0.04]} /><meshStandardMaterial color={colors.secondary} emissive={colors.accent} emissiveIntensity={0.14} /></mesh>
      <mesh castShadow position={[0, 0.91, 0]}><capsuleGeometry args={[0.2, 0.48, 8, 16]} /><meshStandardMaterial color={colors.primary} roughness={0.42} metalness={0.16} /></mesh>
      <mesh castShadow position={[0, 0.95, -0.21]}><boxGeometry args={[0.12, 0.38, 0.045]} /><meshStandardMaterial color={colors.accent} emissive={colors.accent} emissiveIntensity={0.25} /></mesh>
      <Text position={[0, 0.93, -0.245]} rotation={[0, Math.PI, 0]} fontSize={0.17} color="#ffffff" outlineWidth={0.009} outlineColor={colors.secondary} anchorX="center" anchorY="middle">{identity.jerseyNumber || "01"}</Text>
      <group ref={leftArm} position={[-0.23, 1.08, 0]}><mesh castShadow position={[0, -0.25, 0]}><capsuleGeometry args={[0.06, 0.36, 6, 12]} /><meshStandardMaterial color={colors.secondary} roughness={0.48} /></mesh></group>
      <group ref={rightArm} position={[0.23, 1.08, 0]}><mesh castShadow position={[0, -0.25, 0]}><capsuleGeometry args={[0.06, 0.36, 6, 12]} /><meshStandardMaterial color={colors.secondary} roughness={0.48} /></mesh></group>
    </group>
    <group ref={leftLeg} position={[-0.115, 0.64, 0]}><mesh castShadow position={[0, -0.33, 0]}><capsuleGeometry args={[0.085, 0.46, 6, 12]} /><meshStandardMaterial color={colors.primary} roughness={0.42} /></mesh><mesh position={[0, -0.62, 0.07]} castShadow><boxGeometry args={[0.13, 0.08, 0.3]} /><meshStandardMaterial color={colors.secondary} /></mesh></group>
    <group ref={rightLeg} position={[0.115, 0.64, 0]}><mesh castShadow position={[0, -0.33, 0]}><capsuleGeometry args={[0.085, 0.46, 6, 12]} /><meshStandardMaterial color={colors.primary} roughness={0.42} /></mesh><mesh position={[0, -0.62, 0.07]} castShadow><boxGeometry args={[0.13, 0.08, 0.3]} /><meshStandardMaterial color={colors.secondary} /></mesh></group>
    <Text position={[0, 1.75, 0]} fontSize={0.12} color={colors.accent} outlineWidth={0.006} outlineColor="#07100d" anchorX="center" anchorY="middle">{identity.teamName || "AIR TRAINING"}</Text>
  </group>;
}

function Scene({ drill, athlete, isPlaying, isComplete, showPath, avatarId, identity, landscape }: Drill3DSceneProps) {
  const cones = drill?.cones ?? [];
  const segmentPath = useMemo(() => drill?.path.map((segment) => {
    const from = cones.find((cone) => cone.id === segment.from);
    const to = cones.find((cone) => cone.id === segment.to);
    return from && to ? { from, to, movement: segment.movement } : null;
  }).filter(Boolean) ?? [], [cones, drill?.path]);
  const palette = fieldColors(landscape);
  const movement = (drill?.path[athlete.segmentIndex]?.movement ?? "Idle") as RunnerMovement;
  const colors = getRunnerIdentityColors(identity, getRunnerAvatar(avatarId));

  return <>
    <color attach="background" args={[palette.sky]} />
    <ambientLight intensity={1.15} />
    <hemisphereLight intensity={0.85} color="#d9f9ff" groundColor={palette.surface} />
    <spotLight position={[2.8, 8, 2.5]} angle={0.48} penumbra={0.7} intensity={2.2} color="#ffffff" castShadow />
    <pointLight position={[-4, 2.5, -2.5]} intensity={2} color={colors.accent} />
    <PerspectiveCamera makeDefault position={[0, 7.2, 8.7]} fov={46} />
    <Field landscape={landscape} />
    {showPath && segmentPath.map((segment) => segment && <Line key={`${segment.from.id}-${segment.to.id}`} points={[toWorld(segment.from), toWorld(segment.to)]} color={MOVEMENT_COLORS[segment.movement]} transparent opacity={0.84} lineWidth={1.8} />)}
    {cones.map((cone) => {
      const active = drill && isPlaying && !isComplete && (drill.path[athlete.segmentIndex]?.from === cone.id || drill.path[athlete.segmentIndex]?.to === cone.id);
      const targetSegment = drill?.path.findIndex((segment) => segment.to === cone.id) ?? -1;
      return <Cone key={cone.id} cone={cone} active={Boolean(active)} touched={athlete.segmentIndex > targetSegment} />;
    })}
    {drill && <RunnerBody avatarId={avatarId} athlete={athlete} isPlaying={isPlaying && !isComplete} movement={movement} identity={identity} />}
    <OrbitControls enablePan={false} minDistance={6.5} maxDistance={13} maxPolarAngle={1.38} minPolarAngle={0.55} target={[0, 0.25, 0]} />
  </>;
}

export default function Drill3DScene(props: Drill3DSceneProps) {
  const activeMovement = (props.drill?.path[props.athlete.segmentIndex]?.movement ?? "Ready") as RunnerMovement | "Ready";
  const motionLabel = activeMovement === "Ready" ? "Ready stance" : getRunnerMotionProfile(activeMovement).label;
  return <div className="absolute inset-0 overflow-hidden bg-[#07100d]" data-testid="drill-3d-scene">
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}>
      <Scene {...props} />
    </Canvas>
    <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/10 bg-black/45 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-white/60 backdrop-blur-sm">3D field · drag to orbit</div>
    <div className="pointer-events-none absolute right-3 top-3 rounded-md border px-2.5 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] backdrop-blur-sm" style={{ borderColor: `${getRunnerIdentityColors(props.identity, getRunnerAvatar(props.avatarId)).accent}55`, color: getRunnerIdentityColors(props.identity, getRunnerAvatar(props.avatarId)).accent, background: "rgba(0,0,0,0.38)" }}>{motionLabel}</div>
  </div>;
}
