"use client";

type Props = {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
};

/** −/+ 두 버튼과 직접 입력. 문항 수처럼 값이 큰 항목은 타이핑이 빠르다. */
export default function Stepper({ value, min, max, onChange, label }: Props) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`${label} 줄이기`}
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        className="pressable h-9 w-9 rounded-full bg-surface2 text-[20px] leading-none text-ink disabled:opacity-30"
      >
        −
      </button>
      <input
        aria-label={label}
        value={value}
        inputMode="numeric"
        onChange={(e) => {
          const n = Number(e.target.value.replace(/[^0-9]/g, ""));
          if (Number.isFinite(n)) onChange(clamp(n));
        }}
        className="h-9 w-14 rounded-ctl bg-surface2 text-center text-[16px] tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-amber/70"
      />
      <button
        type="button"
        aria-label={`${label} 늘리기`}
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        className="pressable h-9 w-9 rounded-full bg-surface2 text-[20px] leading-none text-ink disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}
