'use client';

import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flame, OctagonAlert, Zap } from 'lucide-react';
import { racingInput } from '@/game/inputRef';
import { InputState } from '@/game/types';

interface TouchBtnProps {
  action: keyof InputState;
  label: string;
  icon: React.ReactNode;
  accentClass: string;
  sizeClass?: string;
}

const TouchBtn: React.FC<TouchBtnProps> = ({
  action,
  label,
  icon,
  accentClass,
  sizeClass = 'h-14 w-14 sm:h-16 sm:w-16',
}) => {
  const [pressed, setPressed] = useState(false);
  const pointers = useRef<Set<number>>(new Set());

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.add(e.pointerId);
    racingInput[action] = true;
    setPressed(true);
  };

  const onRelease = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      racingInput[action] = false;
      setPressed(false);
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={onDown}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-none select-none flex items-center justify-center rounded-2xl border backdrop-blur-md transition-transform duration-75 ${accentClass} ${sizeClass} ${
        pressed ? 'scale-92 brightness-125' : 'opacity-85'
      }`}
    >
      {icon}
    </button>
  );
};

export const TouchControls: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 sm:px-8">
      {/* Steering */}
      <div className="pointer-events-auto flex items-center gap-3">
        <TouchBtn
          action="left"
          label="Steer Left"
          icon={<ArrowLeft className="h-7 w-7 text-cyan-300" />}
          accentClass="border-cyan-400/50 bg-slate-950/70"
        />
        <TouchBtn
          action="right"
          label="Steer Right"
          icon={<ArrowRight className="h-7 w-7 text-cyan-300" />}
          accentClass="border-cyan-400/50 bg-slate-950/70"
        />
      </div>

      {/* Pedals & Nitro */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        <TouchBtn
          action="handbrake"
          label="Handbrake Drift"
          icon={<Zap className="h-6 w-6 text-amber-300" />}
          accentClass="border-amber-400/50 bg-amber-950/60"
        />
        <TouchBtn
          action="nitro"
          label="Nitro"
          icon={<Flame className="h-6 w-6 text-cyan-300" />}
          accentClass="border-cyan-400/60 bg-cyan-950/60"
        />
        <TouchBtn
          action="brake"
          label="Brake"
          icon={<OctagonAlert className="h-6 w-6 text-rose-300" />}
          accentClass="border-rose-400/60 bg-rose-950/60"
        />
        <TouchBtn
          action="accelerate"
          label="Accelerate"
          icon={<span className="text-xs font-black tracking-wider text-emerald-200">GAS</span>}
          accentClass="border-emerald-400/60 bg-emerald-950/60"
          sizeClass="h-16 w-16 sm:h-20 sm:w-20"
        />
      </div>
    </div>
  );
};
