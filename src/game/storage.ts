import { VehicleId } from './types';

const KEYS = {
  UNLOCKED: 'gr3d_unlocked_v1',
  SELECTED_VEHICLE: 'gr3d_vehicle_v1',
  CREDITS: 'gr3d_credits_v1',
  COMPLETED_RACES: 'gr3d_races_v1',
  BEST_TIME: 'gr3d_best_time_v1',
  SOUND: 'gr3d_sound_v1',
} as const;

function hasStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem('__gr3d_t__', '1');
    window.localStorage.removeItem('__gr3d_t__');
    return true;
  } catch {
    return false;
  }
}

export function loadUnlockedVehicles(): VehicleId[] {
  if (!hasStorage()) return ['ferrari', 'ktm'];
  try {
    const raw = window.localStorage.getItem(KEYS.UNLOCKED);
    if (!raw) return ['ferrari', 'ktm'];
    const parsed = JSON.parse(raw) as VehicleId[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : ['ferrari', 'ktm'];
  } catch {
    return ['ferrari', 'ktm'];
  }
}

export function saveUnlockedVehicles(list: VehicleId[]): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.UNLOCKED, JSON.stringify(list));
  } catch {}
}

export function loadSelectedVehicle(): VehicleId {
  if (!hasStorage()) return 'ferrari';
  try {
    const raw = window.localStorage.getItem(KEYS.SELECTED_VEHICLE) as VehicleId | null;
    return raw || 'ferrari';
  } catch {
    return 'ferrari';
  }
}

export function saveSelectedVehicle(id: VehicleId): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.SELECTED_VEHICLE, id);
  } catch {}
}

export function loadNumber(key: string, fallback: number): number {
  if (!hasStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const n = raw ? parseFloat(raw) : fallback;
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

export function saveNumber(key: string, val: number): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(key, String(val));
  } catch {}
}

export const STORAGE_KEYS = KEYS;
