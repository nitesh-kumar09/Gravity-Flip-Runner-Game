'use client';

import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { VEHICLES, VehicleId } from '@/game/types';

interface VehicleMeshProps {
  vehicleId: VehicleId;
  color?: string;
  speed?: number;
  steer?: number;
  nitroActive?: boolean;
}

const FerrariCarModel: React.FC<{ color: string; nitroActive: boolean }> = ({
  color,
  nitroActive,
}) => {
  const { scene } = useGLTF('/models/ferrari.glb');
  const flameRef = useRef<THREE.Mesh>(null);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.name && mat.name.toLowerCase().includes('body')) {
          const newMat = mat.clone();
          newMat.color = new THREE.Color(color);
          newMat.metalness = 0.85;
          newMat.roughness = 0.18;
          mesh.material = newMat;
        }
      }
    });
    return clone;
  }, [scene, color]);

  useFrame((state) => {
    if (flameRef.current) {
      flameRef.current.visible = nitroActive;
      if (nitroActive) {
        const s = 0.85 + Math.sin(state.clock.elapsedTime * 32) * 0.25;
        flameRef.current.scale.set(s, s, 1 + Math.cos(state.clock.elapsedTime * 25) * 0.3);
      }
    }
  });

  return (
    <group>
      <primitive object={clonedScene} scale={1.05} />
      <mesh ref={flameRef} visible={false} position={[0, 0.4, 2.35]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.25, 1.35, 12]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
      </mesh>
    </group>
  );
};

export const VehicleMesh: React.FC<VehicleMeshProps> = ({
  vehicleId,
  color,
  speed = 0,
  steer = 0,
  nitroActive = false,
}) => {
  const cfg = VEHICLES[vehicleId];
  const bodyColor = color ?? cfg.defaultColor;
  const isBike = cfg.category === 'bike';

  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const leanGroupRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Mesh>(null);

  // Sculpted Ducati-style Superbike side-profile fairing
  const superbikeBodyGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.92, 0.42); // nose tip
    shape.lineTo(-0.55, 0.88); // upper fairing
    shape.lineTo(-0.18, 0.92); // tank front
    shape.lineTo(0.15, 0.82); // tank rear / seat
    shape.lineTo(0.55, 0.72); // seat dip
    shape.lineTo(0.95, 0.92); // raised tail cowl
    shape.lineTo(0.75, 0.68); // tail underside
    shape.lineTo(0.32, 0.48); // rear frame
    shape.lineTo(-0.15, 0.28); // belly pan
    shape.lineTo(-0.68, 0.32); // lower fairing
    shape.lineTo(-0.92, 0.42);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.18);
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const spin = speed * dt * 0.65;
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.x -= spin;
    });

    if (isBike && leanGroupRef.current) {
      const targetLean = -steer * 0.48 * Math.min(1, Math.abs(speed) / 14);
      leanGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        leanGroupRef.current.rotation.z,
        targetLean,
        10 * dt
      );
    }

    if (flameRef.current) {
      flameRef.current.visible = nitroActive;
      if (nitroActive) {
        const s = 0.85 + Math.sin(state.clock.elapsedTime * 32) * 0.25;
        flameRef.current.scale.set(s, s, 1 + Math.cos(state.clock.elapsedTime * 25) * 0.3);
      }
    }
  });

  if (isBike) {
    return (
      <group ref={leanGroupRef}>
        {/* Sculpted Superbike Fairing, Tank & Tail Cowl */}
        <mesh geometry={superbikeBodyGeo} castShadow>
          <meshStandardMaterial color={bodyColor} metalness={0.85} roughness={0.16} />
        </mesh>

        {/* Tinted Bubble Windscreen */}
        <mesh position={[0, 0.96, -0.62]} rotation={[0.55, 0, 0]}>
          <boxGeometry args={[0.28, 0.34, 0.04]} />
          <meshStandardMaterial color="#020617" metalness={0.95} roughness={0.08} transparent opacity={0.78} />
        </mesh>

        {/* Gold USD Front Forks */}
        {[-0.12, 0.12].map((fx, i) => (
          <mesh key={i} position={[fx, 0.56, -0.72]} rotation={[-0.36, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.68, 10]} />
            <meshStandardMaterial color="#eab308" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}

        {/* Clip-on Handlebars & Mirrors */}
        <mesh position={[0, 0.88, -0.48]}>
          <boxGeometry args={[0.72, 0.04, 0.05]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Engine & Underbelly Exhaust */}
        <mesh position={[0, 0.42, 0.05]}>
          <boxGeometry args={[0.38, 0.32, 0.48]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.35} />
        </mesh>
        <mesh position={[0.18, 0.34, 0.55]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.07, 0.52, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>

      {/* Real Human Rider on Bike */}
      <Suspense fallback={null}>
        <BikeRiderModel />
      </Suspense>

        {/* Front & Rear Wheels with Brake Discs & Alloy Rims */}
        {[-0.86, 0.84].map((zPos, i) => (
          <group
            key={i}
            ref={(el) => {
              wheelRefs.current[i] = el;
            }}
            position={[0, 0.36, zPos]}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.36, 0.36, 0.2, 24]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.23, 0.23, 0.21, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}
        <mesh ref={flameRef} visible={false} position={[0, 0.45, 1.25]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.16, 0.95, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
      </group>
    );
  }

  return (
    <Suspense fallback={null}>
      <FerrariCarModel color={bodyColor} nitroActive={nitroActive} />
    </Suspense>
  );
};

const BikeRiderModel: React.FC = () => {
  const { scene } = useGLTF('/models/soldier.glb');

  const posedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Bone).isBone) {
        const name = obj.name.toLowerCase();
        if (name.includes('spine')) obj.rotation.x = 0.42;
        if (name.includes('upleg')) obj.rotation.x = -1.15;
        if (name.includes('leg') && !name.includes('upleg')) obj.rotation.x = 1.35;
        if (name.includes('arm') && !name.includes('forearm')) {
          obj.rotation.x = -0.85;
          obj.rotation.z = name.includes('left') ? -0.25 : 0.25;
        }
      }
    });
    return clone;
  }, [scene]);

  return (
    <group position={[0, 0.28, 0.08]} rotation={[0, Math.PI, 0]} scale={0.62}>
      <primitive object={posedScene} />
    </group>
  );
};

useGLTF.preload('/models/ferrari.glb');
useGLTF.preload('/models/soldier.glb');
