'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';
import {
  TRACKS,
  VEHICLES,
  VehicleId,
} from '@/game/types';
import { useRacingStore } from '@/game/store';
import { racingInput } from '@/game/inputRef';
import { soundEngine } from '@/game/sound';
import { VehicleMesh } from './VehicleMesh';

const ROAD_WIDTH = 14;
const ROAD_HALF = ROAD_WIDTH / 2;
const AI_COUNT = 5;
const AI_VEHICLES: VehicleId[] = ['lamborghini', 'kawasaki', 'gwagon', 'bmw', 'bullet'];
const AI_COLORS = ['#0ea5e9', '#a855f7', '#10b981', '#f97316', '#ec4899'];

function buildTrackCurve(isFantasy: boolean): THREE.CatmullRomCurve3 {
  const pts = isFantasy
    ? [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 2, -65),
        new THREE.Vector3(55, 8, -120),
        new THREE.Vector3(120, 4, -95),
        new THREE.Vector3(135, 10, -25),
        new THREE.Vector3(95, 6, 45),
        new THREE.Vector3(35, 1, 65),
        new THREE.Vector3(-25, 0, 40),
      ]
    : [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -70),
        new THREE.Vector3(45, 3, -125),
        new THREE.Vector3(115, 5, -110),
        new THREE.Vector3(140, 2, -40),
        new THREE.Vector3(105, 0, 35),
        new THREE.Vector3(45, 0, 60),
        new THREE.Vector3(-20, 0, 35),
      ];
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
}

function buildRoadGeometry(curve: THREE.CatmullRomCurve3, segments = 220): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const leftPt = pt.clone().addScaledVector(right, -ROAD_HALF);
    const rightPt = pt.clone().addScaledVector(right, ROAD_HALF);

    positions.push(leftPt.x, leftPt.y, leftPt.z);
    positions.push(rightPt.x, rightPt.y, rightPt.z);
    uvs.push(0, t * 20, 1, t * 20);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const RacingWorld: React.FC = () => {
  const status = useRacingStore((s) => s.status);
  const difficulty = useRacingStore((s) => s.difficulty);
  const selectedVehicle = useRacingStore((s) => s.selectedVehicle);
  const vehicleColor = useRacingStore((s) => s.vehicleColor);
  const selectedTrack = useRacingStore((s) => s.selectedTrack);
  const cameraMode = useRacingStore((s) => s.cameraMode);
  const raceId = useRacingStore((s) => s.raceId);
  const updateHud = useRacingStore((s) => s.updateHud);
  const finishRace = useRacingStore((s) => s.finishRace);

  const track = TRACKS[selectedTrack];
  const vehicleCfg = VEHICLES[selectedVehicle];

  const playerGroupRef = useRef<THREE.Group>(null);
  const aiGroupRefs = useRef<(THREE.Group | null)[]>([]);

  const curve = useMemo(() => buildTrackCurve(track.category === 'fantasy'), [track.category]);
  const roadGeo = useMemo(() => buildRoadGeometry(curve, 220), [curve]);

  // Procedural Asphalt / Fantasy Rainbow Road Texture
  const roadTexture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (track.category === 'fantasy') {
      const grad = ctx.createLinearGradient(0, 0, 512, 0);
      grad.addColorStop(0, '#06b6d4');
      grad.addColorStop(0.25, '#3b82f6');
      grad.addColorStop(0.5, '#a855f7');
      grad.addColorStop(0.75, '#ec4899');
      grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
    } else {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, 512, 512);
      // Subtle deterministic asphalt grain
      for (let i = 0; i < 4000; i++) {
        const x = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 512;
        const y = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * 512;
        const v = 25 + (i % 35);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // Crisp white edge lines
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(18, 0, 12, 512);
      ctx.fillRect(482, 0, 12, 512);
      // Dashed yellow center line
      ctx.fillStyle = '#facc15';
      for (let y = 0; y < 512; y += 64) {
        ctx.fillRect(250, y + 8, 12, 36);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }, [track.category]);

  // Displaced 3D Mountain Terrain surrounding the circuit
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(420, 420, 64, 64);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(track.terrainColor);
    const cRock = new THREE.Color('#475569');
    const cSnow = new THREE.Color('#f1f5f9');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.hypot(x - 55, z + 35);
      const outerMask = Math.max(0, (distFromCenter - 110) / 80);
      const h =
        (Math.abs(Math.sin(x * 0.03) * Math.cos(z * 0.03)) * 38 +
          Math.abs(Math.sin(x * 0.08 + 1) * Math.sin(z * 0.07)) * 14) *
          outerMask -
        2.5;
      pos.setY(i, h);
      const col = h > 22 ? cSnow : h > 8 ? cRock : cBase;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [track.terrainColor]);

  useEffect(() => {
    return () => {
      roadGeo.dispose();
      terrainGeo.dispose();
      roadTexture?.dispose();
    };
  }, [roadGeo, terrainGeo, roadTexture]);

  // Player & AI mutable physics state
  const stateRef = useRef({
    t: 0.01,
    latOffset: 0,
    speed: 0, // world units/sec
    steer: 0,
    nitro: 100,
    nitroActive: false,
    lap: 1,
    raceTime: 0,
    driftScore: 0,
    hudTimer: 0,
    finished: false,
    ai: Array.from({ length: AI_COUNT }, (_, i) => ({
      t: 0.015 + i * 0.008,
      latOffset: (i % 2 === 0 ? -1 : 1) * (1.8 + (i % 3) * 0.9),
      speed: 22 + i * 1.5,
      lap: 1,
    })),
  });

  // Reset on new race
  useEffect(() => {
    const s = stateRef.current;
    s.t = 0.005;
    s.latOffset = 0;
    s.speed = 0;
    s.steer = 0;
    s.nitro = 100;
    s.nitroActive = false;
    s.lap = 1;
    s.raceTime = 0;
    s.driftScore = 0;
    s.hudTimer = 0;
    s.finished = false;
    s.ai.forEach((a, i) => {
      a.t = 0.012 + i * 0.007;
      a.latOffset = (i % 2 === 0 ? -1 : 1) * (2.0 + (i % 2) * 1.4);
      a.speed = 20 + i * 1.2;
      a.lap = 1;
    });
  }, [raceId, selectedTrack, selectedVehicle]);

  const startPt = useMemo(() => curve.getPointAt(0), [curve]);
  const startTan = useMemo(() => curve.getTangentAt(0), [curve]);
  const startAngle = useMemo(() => Math.atan2(-startTan.x, -startTan.z), [startTan]);

  const checkpointGates = useMemo(() => {
    return [0.22, 0.48, 0.75].map((t) => {
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const angle = Math.atan2(-tan.x, -tan.z);
      return { pt, angle };
    });
  }, [curve]);

  const roadsideTrees = useMemo(() => {
    const list: { x: number; y: number; z: number; scale: number }[] = [];
    for (let i = 0; i < 28; i++) {
      const t = i / 28;
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
      const side = i % 2 === 0 ? 1 : -1;
      const pos = pt.clone().addScaledVector(right, side * (ROAD_HALF + 3.2));
      list.push({ x: pos.x, y: pos.y, z: pos.z, scale: 0.9 + (i % 3) * 0.25 });
    }
    return list;
  }, [curve]);

  function computePosition(s: typeof stateRef.current): number {
    const playerScore = s.lap * 10 + s.t;
    let rank = 1;
    for (const a of s.ai) {
      if (a.lap * 10 + a.t > playerScore) rank += 1;
    }
    return rank;
  }

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = stateRef.current;
    const totalLen = curve.getLength();

    if (status === 'menu') {
      const tMenu = (state.clock.elapsedTime * 0.03) % 1;
      const pt = curve.getPointAt(tMenu);
      const tan = curve.getTangentAt(tMenu);
      state.camera.position.set(pt.x - tan.x * 10, pt.y + 5.5, pt.z - tan.z * 10);
      state.camera.lookAt(pt.x + tan.x * 12, pt.y + 1, pt.z + tan.z * 12);
      return;
    }

    if (status !== 'playing' || s.finished) return;

    s.raceTime += dt;

    // 1. Player Acceleration, Braking, Nitro & Drifting
    const maxWorldSpeed = (vehicleCfg.maxSpeed / 220) * 52;
    const accelRate = (vehicleCfg.accel / 75) * 26;
    const brakeRate = (vehicleCfg.braking / 75) * 38;

    const usingNitro = racingInput.nitro && s.nitro > 1 && racingInput.accelerate;
    s.nitroActive = usingNitro;
    if (usingNitro) {
      s.nitro = Math.max(0, s.nitro - 28 * dt);
    } else {
      s.nitro = Math.min(100, s.nitro + 8 * dt);
    }

    const effectiveMax = usingNitro ? maxWorldSpeed * 1.32 : maxWorldSpeed;
    const effectiveAccel = usingNitro ? accelRate * 1.65 : accelRate;

    if (racingInput.accelerate) {
      s.speed = Math.min(effectiveMax, s.speed + effectiveAccel * dt);
    } else if (racingInput.brake) {
      s.speed = Math.max(-14, s.speed - brakeRate * dt);
    } else {
      // Natural rolling resistance
      s.speed = THREE.MathUtils.lerp(s.speed, 0, 1.4 * dt);
    }

    // 2. Steering & Handbrake Drift
    let steerInput = 0;
    if (racingInput.left) steerInput -= 1;
    if (racingInput.right) steerInput += 1;
    s.steer = THREE.MathUtils.lerp(s.steer, steerInput, 10 * dt);

    const isDrifting = racingInput.handbrake && Math.abs(s.speed) > 12 && Math.abs(s.steer) > 0.2;
    if (isDrifting) {
      s.driftScore += Math.abs(s.speed) * dt * 2.5;
    }

    const handlingFactor = (vehicleCfg.handling / 80) * (isDrifting ? 15.5 : 11.5);
    s.latOffset += s.steer * handlingFactor * (Math.min(1, Math.abs(s.speed) / 14)) * dt;

    // Barrier collision response
    const maxLat = ROAD_HALF - 1.2;
    if (Math.abs(s.latOffset) > maxLat) {
      s.latOffset = Math.sign(s.latOffset) * maxLat;
      s.speed *= 0.88;
      soundEngine.playHit();
    }

    // 3. Advance along spline
    const prevT = s.t;
    s.t += (s.speed * dt) / totalLen;
    if (s.t >= 1) {
      s.t -= 1;
      if (prevT > 0.7) {
        s.lap += 1;
        soundEngine.playCoin();
        if (s.lap > track.laps) {
          s.finished = true;
          const pos = computePosition(s);
          finishRace(pos, s.raceTime, s.driftScore);
          return;
        }
      }
    } else if (s.t < 0) {
      s.t += 1;
    }

    // 4. Position Player Mesh
    const pt = curve.getPointAt(s.t);
    const tan = curve.getTangentAt(s.t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
    const worldPos = pt.clone().addScaledVector(right, s.latOffset);

    if (playerGroupRef.current) {
      playerGroupRef.current.position.copy(worldPos);
      const heading = Math.atan2(-tan.x, -tan.z) - s.steer * (isDrifting ? 0.35 : 0.14);
      playerGroupRef.current.rotation.set(0, heading, 0);
    }

    // 5. Update AI Opponents
    const aiDiffMult =
      difficulty === 'easy' ? 0.78 : difficulty === 'hard' ? 1.06 : 0.92;
    for (let i = 0; i < s.ai.length; i++) {
      const a = s.ai[i];
      const targetSpeed = (34 + (i % 3) * 4) * aiDiffMult;
      a.speed = THREE.MathUtils.lerp(a.speed, targetSpeed, 2 * dt);
      const prevAiT = a.t;
      a.t += (a.speed * dt) / totalLen;
      if (a.t >= 1) {
        a.t -= 1;
        if (prevAiT > 0.7) a.lap += 1;
      }
      const aiPt = curve.getPointAt(a.t);
      const aiTan = curve.getTangentAt(a.t).normalize();
      const aiRight = new THREE.Vector3().crossVectors(aiTan, new THREE.Vector3(0, 1, 0)).normalize();
      const aiWorld = aiPt.clone().addScaledVector(aiRight, a.latOffset);

      const aiMesh = aiGroupRefs.current[i];
      if (aiMesh) {
        aiMesh.position.copy(aiWorld);
        aiMesh.rotation.set(0, Math.atan2(-aiTan.x, -aiTan.z), 0);
      }
    }

    // 6. Third-Person Racing Camera
    const camDist = cameraMode === 'close' ? 5.2 : cameraMode === 'cinematic' ? 10.5 : 7.8;
    const camHeight = cameraMode === 'close' ? 2.4 : cameraMode === 'cinematic' ? 4.4 : 3.2;
    const desiredCam = worldPos
      .clone()
      .addScaledVector(tan, -camDist)
      .add(new THREE.Vector3(0, camHeight, 0));
    state.camera.position.lerp(desiredCam, 9 * dt);
    state.camera.lookAt(worldPos.x + tan.x * 8, worldPos.y + 1.1, worldPos.z + tan.z * 8);

    // 7. Throttled HUD Update
    s.hudTimer += dt;
    if (s.hudTimer >= 0.065) {
      s.hudTimer = 0;
      const speedKmh = Math.abs(Math.round((s.speed / 52) * 220));
      const gear = Math.min(6, Math.max(1, Math.ceil(speedKmh / 45)));
      const rpm = Math.min(8500, 900 + (speedKmh % 45) * 165);
      updateHud({
        speedKmh,
        rpm,
        gear,
        nitro: Math.round(s.nitro),
        lap: Math.min(track.laps, s.lap),
        totalLaps: track.laps,
        raceTime: s.raceTime,
        position: computePosition(s),
        totalRacers: AI_COUNT + 1,
        driftScore: Math.round(s.driftScore),
        wrongWay: s.speed < -2,
        progress: s.t,
      });
    }
  });

  return (
    <>
      <Sky sunPosition={[100, 35, -80]} turbidity={3} rayleigh={1.1} />
      <fog attach="fog" args={[track.fogColor, 60, 260]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[40, 60, 30]} intensity={1.4} castShadow />
      <hemisphereLight args={[track.skyColor, track.terrainColor, 0.6]} />

      {/* Displaced 3D Mountain Terrain */}
      <mesh geometry={terrainGeo} position={[0, -0.5, 0]} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.9} flatShading />
      </mesh>

      {/* Glowing Checkpoint Portal Arches */}
      {checkpointGates.map((g, idx) => (
        <group key={idx} position={[g.pt.x, g.pt.y, g.pt.z]} rotation={[0, g.angle, 0]}>
          <mesh>
            <torusGeometry args={[ROAD_HALF + 0.6, 0.45, 12, 32, Math.PI]} />
            <meshStandardMaterial color="#e879f9" emissive="#c026d3" emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}

      {/* Roadside Trees */}
      {roadsideTrees.map((tr, idx) => (
        <group key={idx} position={[tr.x, tr.y, tr.z]} scale={tr.scale}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.18, 0.28, 2.8, 6]} />
            <meshStandardMaterial color="#5c4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <coneGeometry args={[1.4, 3.2, 7]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Racing Road with Asphalt / Fantasy Texture */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          map={roadTexture}
          color={roadTexture ? '#ffffff' : track.roadColor}
          roughness={0.65}
          metalness={track.category === 'fantasy' ? 0.35 : 0.1}
        />
      </mesh>

      {/* Start / Finish Gate */}
      <group position={[startPt.x, startPt.y, startPt.z]} rotation={[0, startAngle, 0]}>
        <mesh position={[-ROAD_HALF, 3.2, 0]}>
          <boxGeometry args={[0.8, 6.4, 0.8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[ROAD_HALF, 3.2, 0]}>
          <boxGeometry args={[0.8, 6.4, 0.8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 6.2, 0]}>
          <boxGeometry args={[ROAD_WIDTH + 1.2, 1.1, 0.8]} />
          <meshStandardMaterial color={track.accentColor} emissive={track.accentColor} emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Player Vehicle */}
      <group ref={playerGroupRef}>
        <VehicleMesh
          vehicleId={selectedVehicle}
          color={vehicleColor}
          speed={28}
        />
      </group>

      {/* AI Opponent Vehicles */}
      {AI_VEHICLES.map((vId, idx) => (
        <group
          key={idx}
          ref={(el) => {
            aiGroupRefs.current[idx] = el;
          }}
        >
          <VehicleMesh vehicleId={vId} color={AI_COLORS[idx]} speed={26} />
        </group>
      ))}
    </>
  );
};
