'use client';

import React from 'react';
import { Home, Play, RotateCcw, Trophy, Wrench } from 'lucide-react';
import { useRacingStore } from '@/game/store';

export const PauseOverlay: React.FC = () => {
  const resumeRace = useRacingStore((s) => s.resumeRace);
  const startRace = useRacingStore((s) => s.startRace);
  const openGarage = useRacingStore((s) => s.openGarage);
  const goToMenu = useRacingStore((s) => s.goToMenu);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 px-4 backdrop-blur-md">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border border-cyan-500/30 bg-slate-900/90 p-6 text-center">
        <h2 className="text-2xl font-black tracking-widest text-white">RACE PAUSED</h2>
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={resumeRace}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-sm font-black text-white"
          >
            <Play className="h-4 w-4 fill-current" /> RESUME
          </button>
          <button
            type="button"
            onClick={startRace}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-3 text-sm font-bold text-slate-200"
          >
            <RotateCcw className="h-4 w-4" /> RESTART
          </button>
          <button
            type="button"
            onClick={openGarage}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-3 text-sm font-bold text-cyan-300"
          >
            <Wrench className="h-4 w-4" /> GARAGE
          </button>
          <button
            type="button"
            onClick={goToMenu}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 py-3 text-sm font-bold text-slate-400"
          >
            <Home className="h-4 w-4" /> MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};

export const ResultsOverlay: React.FC = () => {
  const position = useRacingStore((s) => s.position);
  const raceTime = useRacingStore((s) => s.raceTime);
  const lastReward = useRacingStore((s) => s.lastReward);
  const startRace = useRacingStore((s) => s.startRace);
  const openGarage = useRacingStore((s) => s.openGarage);
  const goToMenu = useRacingStore((s) => s.goToMenu);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-md">
      <div className="w-full max-w-sm space-y-5 rounded-3xl border border-amber-400/40 bg-slate-900/95 p-6 text-center">
        <div>
          <div className="text-xs font-bold tracking-widest text-amber-400 uppercase">Race Complete</div>
          <h2 className="mt-1 text-4xl font-black text-white">
            {position === 1 ? '1ST PLACE!' : `${position}TH PLACE`}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Time</div>
            <div className="font-mono text-lg font-black text-cyan-300">{raceTime.toFixed(2)}s</div>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-300 uppercase">
              <Trophy className="h-3 w-3" /> Reward
            </div>
            <div className="font-mono text-lg font-black text-amber-300">+{lastReward} CR</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={startRace}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-black text-white"
          >
            <RotateCcw className="h-4 w-4" /> RACE AGAIN
          </button>
          <button
            type="button"
            onClick={openGarage}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-3 text-sm font-bold text-cyan-300"
          >
            <Wrench className="h-4 w-4" /> GARAGE
          </button>
          <button
            type="button"
            onClick={goToMenu}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 py-3 text-sm font-bold text-slate-400"
          >
            <Home className="h-4 w-4" /> MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
