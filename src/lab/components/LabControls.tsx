import React from "react";

interface RangeControlProps {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
}

export function RangeControl({
  label,
  valueDisplay,
  min,
  max,
  step = 1,
  value,
  onChange,
}: RangeControlProps) {
  return (
    <label className="block space-y-1.5">
      <div className="flex justify-between text-xs gap-2">
        <span className="font-medium text-[var(--foreground)]">{label}</span>
        <span className="font-mono text-[var(--foreground)] tabular-nums shrink-0">
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full sci-slider"
      />
    </label>
  );
}

interface ModeToggleOption<T extends string> {
  id: T;
  label: string;
}

interface ModeToggleProps<T extends string> {
  label: string;
  value: T;
  options: readonly ModeToggleOption<T>[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
}

export function ModeToggle<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 2,
}: ModeToggleProps<T>) {
  const gridCls =
    columns === 4 ? "grid-cols-2 sm:grid-cols-4" : columns === 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <div>
      <div className="text-xs font-medium text-[var(--foreground)] mb-1.5">{label}</div>
      <div className={`grid ${gridCls} gap-1 p-1 bg-[var(--parchment)] rounded-lg`}>
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              value === opt.id
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
