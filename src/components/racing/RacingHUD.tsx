'use client';

import React from 'react';
import { Camera, Flame, Pause, Trophy } from 'lucide-react';
import { useRacingStore } from '@/game/store';
import { TRACKS } from '@/game/types';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.floor((sec % 1) * 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
}

export const RacingHUD: React.FC = () => {
  const speedKmh = useRacingStore((s) => s.speedKmh);
  const gear = useRacingStore((s) => s.gear);
  const nitro = useRacingStore((s) => s.nitro);
  const lap = useRacingStore((s) => s.lap);
  const totalLaps = useRacingStore((s) => s.totalLaps);
  const raceTime = useRacingStore((s) => s.raceTime);
  const position = useRacingStore((s) => s.position);
  const totalRacers = useRacingStore((s) => s.totalRacers);
  const driftScore = useRacingStore((s) => s.driftScore);
  const selectedTrack = useRacingStore((s) => s.selectedTrack);
  const pauseRace = useRacingStore((s) => s.pauseRace);
  const cycleCamera = useRacingStore((s) => s.cycleCamera);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8 sm:pt-5">
      {/* Left: Position, Lap & Timer */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-950/75 px-4 py-2 backdrop-blur-md">
          <div>
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">POS</div>
            <div className="font-mono text-2xl font-black text-amber-400">
              {position}<span className="text-sm text-slate-400">/{totalRacers}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">LAP</div>
            <div className="font-mono text-xl font-black text-white">
              {lap}<span className="text-sm text-slate-400">/{totalLaps}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">TIME</div>
            <div className="font-mono text-base font-bold text-cyan-300">{formatTime(raceTime)}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-[11px] font-bold text-slate-300 backdrop-blur-md">
            {TRACKS[selectedTrack].name}
          </div>
          {driftScore > 0 && (
            <div className="flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-950/60 px-2.5 py-1 font-mono text-xs font-black text-amber-300 backdrop-blur-md">
              <Trophy className="h-3 w-3" /> DRIFT {driftScore}
            </div>
          )}
        </div>
      </div>

      {/* Right: Speedometer, Nitro, Camera & Pause */}
      <div className="pointer-events-auto flex items-start gap-2 sm:gap-3">
        <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 px-3.5 py-2 text-right backdrop-blur-md">
          <div className="flex items-baseline justify-end gap-1.5">
            <span className="font-mono text-2xl font-black text-white sm:text-3xl">{speedKmh}</span>
            <span className="text-[10px] font-bold text-slate-400">KM/H</span>
            <span className="ml-1 rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-xs font-black text-cyan-300">
              G{gear}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-cyan-400" />
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-75"
                style={{ width: `${nitro}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={cycleCamera}
          aria-label="Switch Camera"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-950/80 text-slate-200 backdrop-blur-md hover:border-cyan-400"
        >
          <Camera className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={pauseRace}
          aria-label="Pause Race"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-slate-950/80 text-cyan-300 backdrop-blur-md hover:border-cyan-300"
        >
          <Pause className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
