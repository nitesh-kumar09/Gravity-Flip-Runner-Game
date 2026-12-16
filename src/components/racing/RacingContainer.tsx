'use client';

import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useRacingStore } from '@/game/store';
import { racingInput, resetRacingInput } from '@/game/inputRef';
import { RacingWorld } from './RacingWorld';
import { RacingHUD } from './RacingHUD';
import { TouchControls } from './TouchControls';
import { MainMenu } from './MainMenu';
import { GarageScreen } from './GarageScreen';
import { PauseOverlay, ResultsOverlay } from './PauseAndResults';

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export const RacingContainer: React.FC = () => {
  const status = useRacingStore((s) => s.status);
  const hydrate = useRacingStore((s) => s.hydrate);
  const pauseRace = useRacingStore((s) => s.pauseRace);
  const resumeRace = useRacingStore((s) => s.resumeRace);
  const cycleCamera = useRacingStore((s) => s.cycleCamera);

  const [webglOk] = useState(() => checkWebGL());

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const cur = useRacingStore.getState().status;

      if (code === 'Escape' || code === 'KeyP') {
        if (cur === 'playing') {
          e.preventDefault();
          pauseRace();
        } else if (cur === 'paused') {
          e.preventDefault();
          resumeRace();
        }
        return;
      }

      if (cur !== 'playing') return;

      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'KeyW' || code === 'ArrowUp') racingInput.accelerate = true;
      if (code === 'KeyS' || code === 'ArrowDown') racingInput.brake = true;
      if (code === 'KeyA' || code === 'ArrowLeft') racingInput.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') racingInput.right = true;
      if (code === 'Space') racingInput.handbrake = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') racingInput.nitro = true;
      if (code === 'KeyC') cycleCamera();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') racingInput.accelerate = false;
      if (code === 'KeyS' || code === 'ArrowDown') racingInput.brake = false;
      if (code === 'KeyA' || code === 'ArrowLeft') racingInput.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') racingInput.right = false;
      if (code === 'Space') racingInput.handbrake = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') racingInput.nitro = false;
    };

    const onVisibility = () => {
      if (document.hidden && useRacingStore.getState().status === 'playing') {
        resetRacingInput();
        pauseRace();
      }
    };

    const onBlur = () => resetRacingInput();

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [pauseRace, resumeRace, cycleCamera]);

  if (!webglOk) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-white">
        <h1 className="text-2xl font-black text-cyan-400">WebGL Unavailable</h1>
        <p className="mt-2 text-sm text-slate-400">GRAVITY RUSH 3D requires WebGL to render 3D racing circuits.</p>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-slate-950 select-none">
      <Canvas
        dpr={[1, 2]}
        shadows
        camera={{ fov: 60, near: 0.1, far: 400, position: [0, 4, 10] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <RacingWorld />
      </Canvas>

      {status === 'menu' && <MainMenu />}
      {status === 'garage' && <GarageScreen />}
      {status === 'playing' && (
        <>
          <RacingHUD />
          <TouchControls />
        </>
      )}
      {status === 'paused' && (
        <>
          <RacingHUD />
          <PauseOverlay />
        </>
      )}
      {status === 'results' && <ResultsOverlay />}
    </div>
  );
};
