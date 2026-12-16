export type GameStatus = 'menu' | 'garage' | 'playing' | 'paused' | 'results';

export type GameMode = 'quick_race' | 'career' | 'time_trial' | 'survival';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type VehicleCategory = 'car' | 'bike';

export type VehicleId =
  | 'ferrari'
  | 'lamborghini'
  | 'gwagon'
  | 'ktm'
  | 'bullet'
  | 'kawasaki'
  | 'bmw';

export interface VehicleConfig {
  id: VehicleId;
  name: string;
  category: VehicleCategory;
  description: string;
  maxSpeed: number;
  accel: number;
  handling: number;
  braking: number;
  cost: number;
  defaultColor: string;
}

export const VEHICLES: Record<VehicleId, VehicleConfig> = {
  ferrari: {
    id: 'ferrari',
    name: 'Ferrari 458',
    category: 'car',
    description: 'Iconic Italian V8 supercar with razor-sharp cornering.',
    maxSpeed: 295,
    accel: 90,
    handling: 88,
    braking: 88,
    cost: 0,
    defaultColor: '#dc2626',
  },
  lamborghini: {
    id: 'lamborghini',
    name: 'Lamborghini Aventador',
    category: 'car',
    description: 'Aggressive V12 hypercar built for extreme top speed.',
    maxSpeed: 325,
    accel: 95,
    handling: 86,
    braking: 90,
    cost: 800,
    defaultColor: '#eab308',
  },
  gwagon: {
    id: 'gwagon',
    name: 'Mercedes G-Wagon',
    category: 'car',
    description: 'Luxury 4x4 powerhouse that dominates mountain terrain.',
    maxSpeed: 220,
    accel: 76,
    handling: 74,
    braking: 82,
    cost: 500,
    defaultColor: '#1e293b',
  },
  ktm: {
    id: 'ktm',
    name: 'KTM RC 390',
    category: 'bike',
    description: 'Lightweight orange track weapon with agile lean control.',
    maxSpeed: 240,
    accel: 84,
    handling: 94,
    braking: 85,
    cost: 0,
    defaultColor: '#f97316',
  },
  bullet: {
    id: 'bullet',
    name: 'Royal Enfield Bullet',
    category: 'bike',
    description: 'Classic thumper cruiser built for mountain passes.',
    maxSpeed: 185,
    accel: 70,
    handling: 80,
    braking: 78,
    cost: 300,
    defaultColor: '#111827',
  },
  kawasaki: {
    id: 'kawasaki',
    name: 'Kawasaki Ninja H2',
    category: 'bike',
    description: 'Supercharged green beast with blistering acceleration.',
    maxSpeed: 315,
    accel: 96,
    handling: 92,
    braking: 88,
    cost: 900,
    defaultColor: '#16a34a',
  },
  bmw: {
    id: 'bmw',
    name: 'BMW S1000RR',
    category: 'bike',
    description: 'Precision German superbike with balanced track dynamics.',
    maxSpeed: 299,
    accel: 92,
    handling: 93,
    braking: 90,
    cost: 700,
    defaultColor: '#2563eb',
  },
};

export type TrackId = 'himalayan' | 'emerald' | 'desert' | 'frozen' | 'sky' | 'gravity';

export interface TrackConfig {
  id: TrackId;
  name: string;
  category: 'mountain' | 'fantasy';
  description: string;
  laps: number;
  skyColor: string;
  fogColor: string;
  roadColor: string;
  terrainColor: string;
  accentColor: string;
}

export const TRACKS: Record<TrackId, TrackConfig> = {
  himalayan: {
    id: 'himalayan',
    name: 'Himalayan Pass',
    category: 'mountain',
    description: 'Snow-capped peaks, hairpin bends, and sheer alpine cliffs.',
    laps: 3,
    skyColor: '#7dd3fc',
    fogColor: '#bae6fd',
    roadColor: '#334155',
    terrainColor: '#2d6a4f',
    accentColor: '#f59e0b',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Forest',
    category: 'mountain',
    description: 'Misty pine valleys, wooden bridges, and cascading waterfalls.',
    laps: 3,
    skyColor: '#6ee7b7',
    fogColor: '#a7f3d0',
    roadColor: '#1e293b',
    terrainColor: '#1b4332',
    accentColor: '#10b981',
  },
  desert: {
    id: 'desert',
    name: 'Desert Canyon',
    category: 'mountain',
    description: 'Red rock canyon walls and high-speed desert straights.',
    laps: 3,
    skyColor: '#fdba74',
    fogColor: '#fed7aa',
    roadColor: '#44403c',
    terrainColor: '#b45309',
    accentColor: '#ea580c',
  },
  frozen: {
    id: 'frozen',
    name: 'Frozen Peaks',
    category: 'mountain',
    description: 'Icy mountain switchbacks and crystalline glaciers.',
    laps: 3,
    skyColor: '#bae6fd',
    fogColor: '#e0f2fe',
    roadColor: '#475569',
    terrainColor: '#cbd5e1',
    accentColor: '#38bdf8',
  },
  sky: {
    id: 'sky',
    name: 'Sky Kingdom',
    category: 'fantasy',
    description: 'Floating islands, ancient stone bridges, and sky waterfalls.',
    laps: 3,
    skyColor: '#38bdf8',
    fogColor: '#7dd3fc',
    roadColor: '#475569',
    terrainColor: '#059669',
    accentColor: '#a855f7',
  },
  gravity: {
    id: 'gravity',
    name: 'Gravity Circuit',
    category: 'fantasy',
    description: 'Twisting elevated sky-tracks, jump ramps, and energy gates.',
    laps: 3,
    skyColor: '#1e1b4b',
    fogColor: '#312e81',
    roadColor: '#0f172a',
    terrainColor: '#4c1d95',
    accentColor: '#00f0ff',
  },
};

export interface InputState {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  handbrake: boolean;
  nitro: boolean;
}
