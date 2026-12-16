import { create } from 'zustand';
import {
  Difficulty,
  GameMode,
  GameStatus,
  TrackId,
  VEHICLES,
  VehicleId,
} from './types';
import {
  STORAGE_KEYS,
  loadNumber,
  loadSelectedVehicle,
  loadUnlockedVehicles,
  saveNumber,
  saveSelectedVehicle,
  saveUnlockedVehicles,
} from './storage';
import { soundEngine } from './sound';

export type CameraMode = 'chase' | 'close' | 'cinematic';
export type ThemeMode = 'light' | 'dark' | 'system';

interface HudData {
  speedKmh: number;
  rpm: number;
  gear: number;
  nitro: number;
  lap: number;
  totalLaps: number;
  raceTime: number;
  position: number;
  totalRacers: number;
  driftScore: number;
  wrongWay: boolean;
  progress: number; // 0..1
}

interface RacingStore {
  status: GameStatus;
  mode: GameMode;
  difficulty: Difficulty;
  selectedVehicle: VehicleId;
  previewVehicle: VehicleId;
  vehicleColor: string;
  selectedTrack: TrackId;
  cameraMode: CameraMode;
  unlockedVehicles: VehicleId[];
  credits: number;
  completedRaces: number;
  bestTime: number;
  soundEnabled: boolean;
  themeMode: ThemeMode;
  accentColor: string;
  raceId: number;

  // Live HUD
  speedKmh: number;
  rpm: number;
  gear: number;
  nitro: number;
  lap: number;
  totalLaps: number;
  raceTime: number;
  position: number;
  totalRacers: number;
  driftScore: number;
  wrongWay: boolean;
  progress: number;
  lastReward: number;

  hydrate: () => void;
  setMode: (mode: GameMode) => void;
  setDifficulty: (d: Difficulty) => void;
  setTrack: (t: TrackId) => void;
  selectVehicle: (id: VehicleId) => void;
  setPreviewVehicle: (id: VehicleId) => void;
  unlockVehicle: (id: VehicleId) => boolean;
  setVehicleColor: (color: string) => void;
  cycleCamera: () => void;
  toggleSound: () => void;
  setThemeMode: (t: ThemeMode) => void;
  setAccentColor: (c: string) => void;
  openGarage: () => void;
  goToMenu: () => void;
  startRace: () => void;
  pauseRace: () => void;
  resumeRace: () => void;
  finishRace: (position: number, finalTime: number, driftBonus: number) => void;
  updateHud: (data: HudData) => void;
}

export const useRacingStore = create<RacingStore>((set, get) => ({
  status: 'menu',
  mode: 'quick_race',
  difficulty: 'medium',
  selectedVehicle: 'ferrari',
  previewVehicle: 'ferrari',
  vehicleColor: VEHICLES.ferrari.defaultColor,
  selectedTrack: 'himalayan',
  cameraMode: 'chase',
  unlockedVehicles: ['ferrari', 'ktm'],
  credits: 400,
  completedRaces: 0,
  bestTime: 0,
  soundEnabled: true,
  themeMode: 'light',
  accentColor: '#0284c7',
  raceId: 0,

  speedKmh: 0,
  rpm: 800,
  gear: 1,
  nitro: 100,
  lap: 1,
  totalLaps: 3,
  raceTime: 0,
  position: 1,
  totalRacers: 6,
  driftScore: 0,
  wrongWay: false,
  progress: 0,
  lastReward: 0,

  hydrate: () => {
    const unlocked = loadUnlockedVehicles().filter((id) => id in VEHICLES);
    const safeUnlocked: VehicleId[] = unlocked.length > 0 ? unlocked : ['ferrari', 'ktm'];
    const rawVeh = loadSelectedVehicle();
    const veh: VehicleId = rawVeh in VEHICLES ? rawVeh : 'ferrari';
    const credits = loadNumber(STORAGE_KEYS.CREDITS, 400);
    const races = loadNumber(STORAGE_KEYS.COMPLETED_RACES, 0);
    const bestTime = loadNumber(STORAGE_KEYS.BEST_TIME, 0);
    set({
      unlockedVehicles: safeUnlocked,
      selectedVehicle: veh,
      previewVehicle: veh,
      vehicleColor: VEHICLES[veh].defaultColor,
      credits,
      completedRaces: races,
      bestTime,
    });
  },

  setMode: (mode) => {
    soundEngine.playClick();
    set({ mode });
  },

  setDifficulty: (difficulty) => {
    soundEngine.playClick();
    set({ difficulty });
  },

  setTrack: (selectedTrack) => {
    soundEngine.playClick();
    set({ selectedTrack });
  },

  setPreviewVehicle: (id) => {
    soundEngine.playClick();
    const unlocked = get().unlockedVehicles.includes(id);
    if (unlocked) {
      saveSelectedVehicle(id);
      set({ previewVehicle: id, selectedVehicle: id, vehicleColor: VEHICLES[id].defaultColor });
    } else {
      set({ previewVehicle: id, vehicleColor: VEHICLES[id].defaultColor });
    }
  },

  selectVehicle: (id) => {
    if (!get().unlockedVehicles.includes(id)) return;
    soundEngine.playClick();
    saveSelectedVehicle(id);
    set({ selectedVehicle: id, previewVehicle: id, vehicleColor: VEHICLES[id].defaultColor });
  },

  unlockVehicle: (id) => {
    const { credits, unlockedVehicles } = get();
    const cost = VEHICLES[id].cost;
    if (unlockedVehicles.includes(id) || credits < cost) return false;
    const nextUnlocked = [...unlockedVehicles, id];
    const nextCredits = credits - cost;
    saveUnlockedVehicles(nextUnlocked);
    saveNumber(STORAGE_KEYS.CREDITS, nextCredits);
    saveSelectedVehicle(id);
    soundEngine.playCoin();
    set({
      unlockedVehicles: nextUnlocked,
      credits: nextCredits,
      selectedVehicle: id,
      vehicleColor: VEHICLES[id].defaultColor,
    });
    return true;
  },

  setVehicleColor: (vehicleColor) => {
    set({ vehicleColor });
  },

  cycleCamera: () => {
    const order: CameraMode[] = ['chase', 'close', 'cinematic'];
    const idx = order.indexOf(get().cameraMode);
    set({ cameraMode: order[(idx + 1) % order.length] });
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    soundEngine.setEnabled(next);
    if (next) soundEngine.playClick();
    set({ soundEnabled: next });
  },

  setThemeMode: (themeMode) => {
    soundEngine.playClick();
    set({ themeMode });
  },

  setAccentColor: (accentColor) => {
    soundEngine.playClick();
    set({ accentColor });
  },

  openGarage: () => {
    soundEngine.playClick();
    set({ status: 'garage' });
  },

  goToMenu: () => {
    soundEngine.playClick();
    set({ status: 'menu' });
  },

  startRace: () => {
    soundEngine.playClick();
    set((s) => ({
      status: 'playing',
      raceId: s.raceId + 1,
      speedKmh: 0,
      nitro: 100,
      lap: 1,
      raceTime: 0,
      position: 6,
      driftScore: 0,
      wrongWay: false,
      progress: 0,
    }));
  },

  pauseRace: () => {
    if (get().status !== 'playing') return;
    soundEngine.playClick();
    set({ status: 'paused' });
  },

  resumeRace: () => {
    if (get().status !== 'paused') return;
    soundEngine.playClick();
    set({ status: 'playing' });
  },

  finishRace: (position, finalTime, driftBonus) => {
    soundEngine.playHeal();
    const baseReward = Math.max(100, (7 - position) * 120);
    const reward = baseReward + Math.floor(driftBonus * 0.2);
    const nextCredits = get().credits + reward;
    const nextRaces = get().completedRaces + 1;
    const prevBest = get().bestTime;
    const nextBest = prevBest === 0 ? finalTime : Math.min(prevBest, finalTime);

    saveNumber(STORAGE_KEYS.CREDITS, nextCredits);
    saveNumber(STORAGE_KEYS.COMPLETED_RACES, nextRaces);
    saveNumber(STORAGE_KEYS.BEST_TIME, nextBest);

    set({
      status: 'results',
      position,
      raceTime: finalTime,
      credits: nextCredits,
      completedRaces: nextRaces,
      bestTime: nextBest,
      lastReward: reward,
    });
  },

  updateHud: (data) => {
    set(data);
  },
}));
