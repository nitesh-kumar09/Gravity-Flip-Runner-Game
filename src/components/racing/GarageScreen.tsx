'use client';

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ArrowLeft, Check, Lock, Play } from 'lucide-react';
import * as THREE from 'three';
import { useRacingStore } from '@/game/store';
import { VEHICLES, VehicleId } from '@/game/types';
import { VehicleMesh } from './VehicleMesh';

const GARAGE_COLORS = ['#e11d48', '#0284c7', '#16a34a', '#f59e0b', '#7c3aed', '#f8fafc'];

const RotatingPreview: React.FC<{ vehicleId: VehicleId; color: string }> = ({ vehicleId, color }) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (groupRef.current) groupRef.current.rotation.y += dt * 0.65;
  });
  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <VehicleMesh vehicleId={vehicleId} color={color} />
    </group>
  );
};

export const GarageScreen: React.FC = () => {
  const previewVehicle = useRacingStore((s) => s.previewVehicle);
  const vehicleColor = useRacingStore((s) => s.vehicleColor);
  const unlockedVehicles = useRacingStore((s) => s.unlockedVehicles);
  const credits = useRacingStore((s) => s.credits);
  const setPreviewVehicle = useRacingStore((s) => s.setPreviewVehicle);
  const unlockVehicle = useRacingStore((s) => s.unlockVehicle);
  const setVehicleColor = useRacingStore((s) => s.setVehicleColor);
  const goToMenu = useRacingStore((s) => s.goToMenu);
  const startRace = useRacingStore((s) => s.startRace);

  const vehicleList = Object.values(VEHICLES);
  const current = VEHICLES[previewVehicle];
  const isUnlocked = unlockedVehicles.includes(previewVehicle);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-slate-950/92 text-white backdrop-blur-md">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 sm:px-8">
        <button
          type="button"
          onClick={goToMenu}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold tracking-wider hover:border-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          BACK
        </button>
        <h2 className="text-lg font-black tracking-widest text-cyan-300 uppercase sm:text-xl">
          3D GARAGE
        </h2>
        <div className="rounded-xl border border-amber-400/30 bg-amber-950/40 px-3.5 py-1.5 font-mono text-sm font-black text-amber-300">
          {credits.toLocaleString()} CR
        </div>
      </div>

      {/* Main Content */}
      <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-12 lg:p-6">
        {/* Left: 3D Rotating Preview */}
        <div className="relative h-64 overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 lg:col-span-7 lg:h-full">
          <Canvas camera={{ position: [3.6, 2.0, 4.2], fov: 45 }}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 8, 5]} intensity={1.5} />
            <pointLight position={[-4, 3, -3]} intensity={1.0} color="#38bdf8" />
            <RotatingPreview vehicleId={previewVehicle} color={vehicleColor} />
          </Canvas>
          <div className="pointer-events-none absolute bottom-4 left-4">
            <div className="text-xs font-bold tracking-widest text-cyan-400 uppercase">
              {current.category === 'bike' ? 'MOTORCYCLE' : 'CAR'}
            </div>
            <div className="text-2xl font-black text-white">{current.name}</div>
            <div className="text-xs text-slate-400">{current.description}</div>
          </div>
        </div>

        {/* Right: Vehicle List, Stats & Paint */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Vehicle Grid */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {vehicleList.map((v) => {
              const unlocked = unlockedVehicles.includes(v.id);
              const active = previewVehicle === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPreviewVehicle(v.id)}
                  className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20'
                      : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      {v.category}
                    </span>
                    {unlocked ? (
                      active && <Check className="h-3.5 w-3.5 text-cyan-400" />
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-300">
                        <Lock className="h-3 w-3" /> {v.cost}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-black text-white">{v.name}</div>
                </button>
              );
            })}
          </div>

          {/* Stats */}
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            {[
              { label: 'Top Speed', val: `${current.maxSpeed} km/h`, pct: (current.maxSpeed / 320) * 100 },
              { label: 'Acceleration', val: current.accel, pct: current.accel },
              { label: 'Handling', val: current.handling, pct: current.handling },
              { label: 'Braking', val: current.braking, pct: current.braking },
            ].map((s) => (
              <div key={s.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>{s.label}</span>
                  <span className="font-mono text-cyan-300">{s.val}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                    style={{ width: `${Math.min(100, s.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Paint Swatches */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
            <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">Paint</span>
            <div className="flex gap-2">
              {GARAGE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setVehicleColor(c)}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    vehicleColor === c ? 'scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Race / Unlock Button */}
          {isUnlocked ? (
            <button
              type="button"
              onClick={startRace}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-black tracking-wider text-white shadow-[0_0_25px_rgba(6,182,212,0.4)] hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              RACE WITH {current.name.toUpperCase()}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => unlockVehicle(previewVehicle)}
              disabled={credits < current.cost}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black tracking-wider transition ${
                credits >= current.cost
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:brightness-110'
                  : 'cursor-not-allowed border border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              <Lock className="h-4 w-4" />
              {credits >= current.cost
                ? `UNLOCK FOR ${current.cost} CR`
                : `NEED ${current.cost} CR (${credits} CR)`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
