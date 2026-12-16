'use client';

import React from 'react';
import { Car, Flag, Play, Trophy, Volume2, VolumeX, Wrench } from 'lucide-react';
import { ThemeMode, useRacingStore } from '@/game/store';
import { Difficulty, GameMode, TRACKS, TrackId, VEHICLES } from '@/game/types';

export const MainMenu: React.FC = () => {
  const mode = useRacingStore((s) => s.mode);
  const difficulty = useRacingStore((s) => s.difficulty);
  const selectedTrack = useRacingStore((s) => s.selectedTrack);
  const selectedVehicle = useRacingStore((s) => s.selectedVehicle);
  const credits = useRacingStore((s) => s.credits);
  const completedRaces = useRacingStore((s) => s.completedRaces);
  const soundEnabled = useRacingStore((s) => s.soundEnabled);
  const themeMode = useRacingStore((s) => s.themeMode);
  const accentColor = useRacingStore((s) => s.accentColor);
  const setMode = useRacingStore((s) => s.setMode);
  const setDifficulty = useRacingStore((s) => s.setDifficulty);
  const setTrack = useRacingStore((s) => s.setTrack);
  const toggleSound = useRacingStore((s) => s.toggleSound);
  const setThemeMode = useRacingStore((s) => s.setThemeMode);
  const setAccentColor = useRacingStore((s) => s.setAccentColor);
  const openGarage = useRacingStore((s) => s.openGarage);
  const startRace = useRacingStore((s) => s.startRace);

  const isLight =
    themeMode === 'light' ||
    (themeMode === 'system' &&
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-color-scheme: dark)').matches);

  const accentPalette = ['#0284c7', '#dc2626', '#16a34a', '#d97706', '#7c3aed'];
  const themes: { id: ThemeMode; label: string }[] = [
    { id: 'light', label: 'WHITE' },
    { id: 'dark', label: 'BLACK' },
    { id: 'system', label: 'SYSTEM' },
  ];

  const modes: { id: GameMode; label: string }[] = [
    { id: 'quick_race', label: 'QUICK RACE' },
    { id: 'career', label: 'CAREER' },
    { id: 'time_trial', label: 'TIME TRIAL' },
    { id: 'survival', label: 'SURVIVAL' },
  ];

  const tracks = Object.values(TRACKS);
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  return (
    <div
      className={`fixed inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto px-4 py-6 backdrop-blur-sm transition-colors ${
        isLight ? 'bg-white/85 text-slate-900' : 'bg-slate-950/75 text-white'
      }`}
    >
      <div className="w-full max-w-2xl space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold tracking-[0.28em] text-cyan-400 uppercase">
              3D Mountain & Fantasy Racing
            </div>
            <h1 className="bg-gradient-to-r from-white via-cyan-300 to-blue-500 bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-5xl">
              GRAVITY RUSH 3D
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-slate-900/85 px-3 py-2 text-xs font-black text-amber-300">
              <Trophy className="h-4 w-4" /> {credits.toLocaleString()} CR
            </div>
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/85 px-3 py-2 text-xs font-bold text-slate-300 sm:flex">
              <Flag className="h-3.5 w-3.5 text-cyan-400" /> {completedRaces} RACES
            </div>
            <button
              type="button"
              onClick={toggleSound}
              aria-label="Toggle Sound"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/85 text-slate-200 hover:border-cyan-400"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-cyan-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
            </button>
          </div>
        </div>

        {/* Theme & Accent Color Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 ${
            isLight ? 'border-slate-200 bg-white shadow-sm' : 'border-slate-800 bg-slate-900/80'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeMode(t.id)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-black tracking-wider ${
                  themeMode === t.id
                    ? 'text-white'
                    : isLight
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-slate-800 text-slate-400'
                }`}
                style={themeMode === t.id ? { backgroundColor: accentColor } : undefined}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {accentPalette.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setAccentColor(c)}
                className={`h-5 w-5 rounded-full border-2 transition ${
                  accentColor === c ? 'scale-115 border-slate-900 dark:border-white' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-xl border py-2.5 text-xs font-black tracking-wider transition ${
                mode === m.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-800 bg-slate-900/75 text-slate-400 hover:border-slate-600'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Track Selector */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              Select Circuit
            </span>
            <div className="flex gap-1.5">
              {difficulties.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase ${
                    difficulty === d
                      ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                      : 'bg-slate-950/60 text-slate-400 border border-slate-800'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {tracks.map((t) => {
              const active = selectedTrack === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrack(t.id as TrackId)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-[9px] font-bold tracking-widest text-cyan-400 uppercase">
                    {t.category}
                  </div>
                  <div className="text-xs font-black">{t.name}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-400">{TRACKS[selectedTrack].description}</p>
        </div>

        {/* Bottom Actions: Garage + Play */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={openGarage}
            className="flex items-center justify-between rounded-2xl border border-slate-700 bg-slate-900/90 px-5 py-4 text-left transition hover:border-cyan-400"
          >
            <div>
              <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                3D GARAGE
              </div>
              <div className="text-sm font-black text-white">{VEHICLES[selectedVehicle].name}</div>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-cyan-300">
              <Wrench className="h-3.5 w-3.5" />
              <Car className="h-3.5 w-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={startRace}
            className="flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 py-4 text-base font-black tracking-wider text-white shadow-[0_0_30px_rgba(6,182,212,0.45)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-current" />
            START RACE
          </button>
        </div>
      </div>
    </div>
  );
};
