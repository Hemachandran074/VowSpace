"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useStudioStore } from "@/stores/studio-store";
import type { CameraMode } from "@/features/editor/types";
import {
  LIGHTING_3D_CONFIG,
  PALETTE_3D_COLORS,
} from "@/three/scene-palette";

const CAMERA_PRESETS: Record<
  CameraMode,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  perspective: { position: [9.2, 5.8, 11.2], target: [0, 1.5, -1.2] },
  top: { position: [0.01, 18.5, 0.01], target: [0, 0, 0] },
  walkthrough: { position: [0, 1.7, 7.2], target: [0, 1.8, -2.5] },
};

function CameraController({ mode }: { mode: CameraMode }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const preset = CAMERA_PRESETS[mode];
    camera.position.set(...preset.position);
    camera.updateProjectionMatrix();
    if (controlsRef.current) {
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  }, [camera, mode]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={26}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  );
}

function InstancedBanquetSeating({
  chairColor,
  tableColor,
  wireframe,
}: {
  chairColor: string;
  tableColor: string;
  wireframe: boolean;
}) {
  const tableMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const chairMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const tablePositions = useMemo<[number, number, number][]>(
    () => [
      [-5.4, 0.38, -1.2],
      [-5.4, 0.38, 2.2],
      [-5.4, 0.38, 5.2],
      [5.4, 0.38, -1.2],
      [5.4, 0.38, 2.2],
      [5.4, 0.38, 5.2],
    ],
    [],
  );

  const chairTransforms = useMemo(() => {
    const items: { pos: [number, number, number]; rotY: number }[] = [];
    const chairsPerTable = 6;
    const radius = 1.15;
    for (const [tx, , tz] of tablePositions) {
      for (let i = 0; i < chairsPerTable; i += 1) {
        const angle = (i / chairsPerTable) * Math.PI * 2;
        items.push({
          pos: [
            tx + Math.cos(angle) * radius,
            0.24,
            tz + Math.sin(angle) * radius,
          ],
          rotY: -angle,
        });
      }
    }
    return items;
  }, [tablePositions]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (tableMeshRef.current) {
      tablePositions.forEach(([x, y, z], index) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        tableMeshRef.current?.setMatrixAt(index, dummy.matrix);
      });
      tableMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (chairMeshRef.current) {
      chairTransforms.forEach(({ pos, rotY }, index) => {
        dummy.position.set(...pos);
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        chairMeshRef.current?.setMatrixAt(index, dummy.matrix);
      });
      chairMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [chairTransforms, tablePositions]);

  return (
    <group>
      <instancedMesh
        ref={tableMeshRef}
        args={[undefined, undefined, tablePositions.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.82, 0.82, 0.76, 24]} />
        <meshStandardMaterial
          color={tableColor}
          roughness={0.7}
          wireframe={wireframe}
        />
      </instancedMesh>
      <instancedMesh
        ref={chairMeshRef}
        args={[undefined, undefined, chairTransforms.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.4, 0.46, 0.4]} />
        <meshStandardMaterial
          color={chairColor}
          roughness={0.5}
          metalness={0.25}
          wireframe={wireframe}
        />
      </instancedMesh>
    </group>
  );
}

function WeddingVenueScene() {
  const activePaletteId = useStudioStore((s) => s.activePaletteId);
  const activeLighting = useStudioStore((s) => s.activeLighting);
  const snapToGrid = useStudioStore((s) => s.snapToGrid);
  const selectedAssetId = useStudioStore((s) => s.selectedAssetId);
  const wireframe = useStudioStore((s) => s.viewportWireframe);

  const colors = PALETTE_3D_COLORS[activePaletteId];
  const lighting = LIGHTING_3D_CONFIG[activeLighting];

  const pillarCoords: [number, number][] = [
    [-1.85, -1.85],
    [1.85, -1.85],
    [-1.85, 1.85],
    [1.85, 1.85],
  ];

  const aislePillarCoords: [number, number][] = [
    [-1.9, 2.8],
    [1.9, 2.8],
    [-1.9, 4.7],
    [1.9, 4.7],
  ];

  const selectionRingPos: [number, number, number] = useMemo(() => {
    if (selectedAssetId.startsWith("marigold-arch")) return [0, 0.03, 5.9];
    if (selectedAssetId.startsWith("tier-chandelier")) return [0, 0.03, -2.5];
    if (selectedAssetId.startsWith("banquet-round")) return [-5.4, 0.03, 2.2];
    if (selectedAssetId.startsWith("fluted-backdrop")) return [0, 0.03, -5.1];
    if (selectedAssetId.startsWith("orchid-pillar")) return [-1.9, 0.03, 2.8];
    return [0, 0.03, -2.5];
  }, [selectedAssetId]);

  return (
    <>
      <color attach="background" args={[lighting.background]} />
      <fog attach="fog" args={[lighting.background, 18, 36]} />

      <ambientLight
        intensity={lighting.ambientIntensity}
        color={lighting.ambientColor}
      />
      <directionalLight
        castShadow
        position={lighting.keyPosition}
        intensity={lighting.keyIntensity}
        color={lighting.keyColor}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        position={[-8, 7, -6]}
        intensity={lighting.fillIntensity}
        color="#AECBFF"
      />

      {/* Udaipur Courtyard Floor (18.0m x 14.0m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial
          color="#17181D"
          roughness={0.88}
          wireframe={wireframe}
        />
      </mesh>

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.45}
        scale={22}
        blur={2.2}
        far={8}
      />

      {snapToGrid && (
        <Grid
          position={[0, 0.012, 0]}
          args={[18, 14]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#25272E"
          sectionSize={2}
          sectionThickness={0.8}
          sectionColor="#343741"
          fadeDistance={28}
        />
      )}

      {/* Aisle Runner */}
      <mesh position={[0, 0.018, 2.2]} receiveShadow>
        <boxGeometry args={[2.1, 0.02, 8.0]} />
        <meshStandardMaterial
          color={colors.drape}
          roughness={0.78}
          wireframe={wireframe}
        />
      </mesh>

      {/* Fluted Brass Backdrop */}
      <group position={[0, 1.7, -5.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6.0, 3.4, 0.22]} />
          <meshStandardMaterial
            color={colors.brass}
            metalness={0.5}
            roughness={0.38}
            wireframe={wireframe}
          />
        </mesh>
        {[-2.2, -1.1, 0, 1.1, 2.2].map((x) => (
          <mesh key={x} position={[x, 0, 0.13]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 3.2, 16]} />
            <meshStandardMaterial
              color={colors.accent}
              roughness={0.5}
              metalness={0.2}
              wireframe={wireframe}
            />
          </mesh>
        ))}
      </group>

      {/* Carved Lotus Mandap */}
      <group position={[0, 0, -2.5]}>
        <pointLight
          position={[0, 3.1, 0]}
          intensity={lighting.pointIntensity * 2.4}
          distance={12}
          color={lighting.pointColor}
        />
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.28, 4.2]} />
          <meshStandardMaterial
            color="#24262C"
            roughness={0.65}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 0.3, 0]} receiveShadow>
          <boxGeometry args={[3.9, 0.04, 3.9]} />
          <meshStandardMaterial
            color={colors.accent}
            roughness={0.82}
            wireframe={wireframe}
          />
        </mesh>

        {pillarCoords.map(([px, pz], idx) => (
          <group key={idx} position={[px, 0.3, pz]}>
            <mesh position={[0, 0.08, 0]} castShadow>
              <boxGeometry args={[0.42, 0.16, 0.42]} />
              <meshStandardMaterial
                color={colors.wood}
                roughness={0.55}
                wireframe={wireframe}
              />
            </mesh>
            <mesh position={[0, 1.58, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.15, 2.95, 20]} />
              <meshStandardMaterial
                color={colors.wood}
                roughness={0.52}
                wireframe={wireframe}
              />
            </mesh>
            <mesh position={[0, 2.8, 0]} castShadow>
              <torusGeometry args={[0.2, 0.075, 12, 24]} />
              <meshStandardMaterial
                color={colors.floral}
                roughness={0.62}
                wireframe={wireframe}
              />
            </mesh>
          </group>
        ))}

        {/* Stepped Canopy & Lotus Dome */}
        <mesh position={[0, 3.4, 0]} castShadow>
          <boxGeometry args={[4.15, 0.2, 4.15]} />
          <meshStandardMaterial
            color={colors.drape}
            roughness={0.7}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 3.7, 0]} castShadow>
          <coneGeometry args={[2.0, 0.5, 12]} />
          <meshStandardMaterial
            color={colors.brass}
            metalness={0.45}
            roughness={0.4}
            wireframe={wireframe}
          />
        </mesh>

        {/* Floral Fascia */}
        <mesh position={[0, 3.16, 1.98]} castShadow>
          <boxGeometry args={[3.6, 0.2, 0.16]} />
          <meshStandardMaterial
            color={colors.floral}
            roughness={0.65}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 3.16, -1.98]} castShadow>
          <boxGeometry args={[3.6, 0.2, 0.16]} />
          <meshStandardMaterial
            color={colors.floral}
            roughness={0.65}
            wireframe={wireframe}
          />
        </mesh>

        {/* Tier Chandelier */}
        <group position={[0, 2.82, 0]}>
          <mesh>
            <torusGeometry args={[0.55, 0.035, 10, 28]} />
            <meshStandardMaterial
              color={colors.brass}
              emissive={lighting.pointColor}
              emissiveIntensity={0.45}
              metalness={0.7}
              roughness={0.25}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <torusGeometry args={[0.32, 0.03, 10, 24]} />
            <meshStandardMaterial
              color={colors.accent}
              emissive={lighting.pointColor}
              emissiveIntensity={0.55}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      </group>

      {/* Marigold Entrance Arch */}
      <group position={[0, 0, 5.9]}>
        <mesh position={[-1.35, 1.45, 0]} castShadow>
          <boxGeometry args={[0.26, 2.9, 0.32]} />
          <meshStandardMaterial
            color={colors.floral}
            roughness={0.62}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[1.35, 1.45, 0]} castShadow>
          <boxGeometry args={[0.26, 2.9, 0.32]} />
          <meshStandardMaterial
            color={colors.floral}
            roughness={0.62}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 2.85, 0]} castShadow>
          <boxGeometry args={[3.0, 0.34, 0.36]} />
          <meshStandardMaterial
            color={colors.drape}
            roughness={0.65}
            wireframe={wireframe}
          />
        </mesh>
      </group>

      {/* Orchid Aisle Pillars */}
      {aislePillarCoords.map(([ax, az], idx) => (
        <group key={idx} position={[ax, 0, az]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 1.3, 16]} />
            <meshStandardMaterial
              color={colors.accent}
              roughness={0.5}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[0, 1.46, 0]} castShadow>
            <sphereGeometry args={[0.26, 16, 16]} />
            <meshStandardMaterial
              color={colors.floral}
              roughness={0.65}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      ))}

      <InstancedBanquetSeating
        chairColor={colors.brass}
        tableColor={colors.accent}
        wireframe={wireframe}
      />

      <mesh position={selectionRingPos} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.22, 64]} />
        <meshBasicMaterial color="#F7C257" />
      </mesh>
    </>
  );
}

export default function StudioViewportCanvas() {
  const cameraMode = useStudioStore((s) => s.cameraMode);

  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [9.2, 5.8, 11.2], fov: 44 }}
      >
        <CameraController mode={cameraMode} />
        <WeddingVenueScene />
      </Canvas>
    </div>
  );
}
