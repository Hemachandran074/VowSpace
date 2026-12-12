"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid, OrbitControls } from "@react-three/drei";
import type * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useStudioStore } from "@/stores/studio-store";
import { PALETTE_3D_COLORS } from "@/three/scene-palette";

function TurntableModel() {
  const groupRef = useRef<THREE.Group | null>(null);
  const autoTurn = useStudioStore((s) => s.photoAutoTurntable);
  const renderMode = useStudioStore((s) => s.photoRenderMode);
  const assetCategory = useStudioStore((s) => s.photoAssetCategory);
  const colors = PALETTE_3D_COLORS.marigold;
  const wireframe = renderMode === "wireframe";

  useFrame((_, delta) => {
    if (autoTurn && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  const pillarOffsets: [number, number][] = [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ];

  return (
    <group ref={groupRef}>
      {/* Plinth */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[3.4, 0.24, 3.4]} />
        <meshStandardMaterial
          color="#292A2E"
          wireframe={wireframe}
          roughness={0.55}
        />
      </mesh>

      {assetCategory === "floral-arch" ? (
        <group>
          <mesh position={[-1.2, 1.5, 0]} castShadow>
            <boxGeometry args={[0.32, 2.8, 0.32]} />
            <meshStandardMaterial color={colors.floral} wireframe={wireframe} />
          </mesh>
          <mesh position={[1.2, 1.5, 0]} castShadow>
            <boxGeometry args={[0.32, 2.8, 0.32]} />
            <meshStandardMaterial color={colors.floral} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow>
            <boxGeometry args={[2.8, 0.42, 0.42]} />
            <meshStandardMaterial color={colors.drape} wireframe={wireframe} />
          </mesh>
        </group>
      ) : (
        <group>
          {pillarOffsets.map(([px, pz], idx) => (
            <group key={idx} position={[px, 0.24, pz]}>
              <mesh position={[0, 1.35, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.16, 2.7, 16]} />
                <meshStandardMaterial
                  color={colors.wood}
                  wireframe={wireframe}
                  roughness={0.5}
                />
              </mesh>
              <mesh position={[0, 2.45, 0]}>
                <torusGeometry args={[0.2, 0.075, 10, 20]} />
                <meshStandardMaterial
                  color={colors.floral}
                  wireframe={wireframe}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 3.05, 0]} castShadow>
            <boxGeometry args={[3.3, 0.22, 3.3]} />
            <meshStandardMaterial color={colors.drape} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 3.35, 0]} castShadow>
            <coneGeometry args={[1.65, 0.45, 8]} />
            <meshStandardMaterial
              color={colors.brass}
              wireframe={wireframe}
              metalness={0.5}
              roughness={0.35}
            />
          </mesh>
          {renderMode === "split" && (
            <mesh position={[0, 3.36, 0]}>
              <coneGeometry args={[1.68, 0.46, 8]} />
              <meshBasicMaterial color="#F7C257" wireframe />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
}

function TurntableCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const resetTick = useStudioStore((s) => s.photoCameraResetTick);
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(5.6, 3.4, 5.8);
    camera.updateProjectionMatrix();
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.5, 0);
      controlsRef.current.update();
    }
  }, [camera, resetTick]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={12}
    />
  );
}

export default function PhotoTo3DCanvas() {
  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [5.6, 3.4, 5.8], fov: 42 }}
      >
        <color attach="background" args={["#0D0E12"]} />
        <ambientLight intensity={0.6} color="#E3E2E7" />
        <directionalLight position={[6, 8, 5]} intensity={1.8} color="#FFE9C2" />
        <directionalLight position={[-5, 4, -4]} intensity={0.7} color="#AECBFF" />
        <TurntableCameraRig />
        <Grid
          position={[0, 0, 0]}
          args={[10, 10]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#292A2E"
          sectionSize={2}
          sectionThickness={0.8}
          sectionColor="#4F4536"
        />
        <TurntableModel />
      </Canvas>
    </div>
  );
}
