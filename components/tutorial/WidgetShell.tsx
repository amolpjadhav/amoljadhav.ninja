'use client';

import type { ReactNode } from 'react';

/** One shared shell so every tutorial widget feels like one product. */
export default function WidgetShell({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 rounded-xl bg-black/30 border border-white/[0.08] p-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e5c07b] mb-3">
        Try it: {title}
      </p>
      {children}
      {caption && <p className="text-[11px] text-white/50 mt-3 leading-relaxed">{caption}</p>}
    </div>
  );
}

export function WidgetButton({
  children,
  onClick,
  primary = false,
  disabled = false,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={
        primary
          ? 'px-3.5 py-1.5 rounded-md bg-[#e5c07b] text-black font-bold hover:brightness-110 disabled:opacity-30 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b]'
          : 'px-3 py-1.5 rounded-md bg-white/[0.06] text-white/80 border border-white/10 hover:bg-white/[0.12] disabled:opacity-25 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5c07b]'
      }
    >
      {children}
    </button>
  );
}

export function WidgetSlider({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex justify-between text-xs font-mono text-white/60">
        <span>{label}</span>
        <span className="text-white/90 font-bold">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="w-full mt-1.5 accent-[#e5c07b]"
      />
    </label>
  );
}
