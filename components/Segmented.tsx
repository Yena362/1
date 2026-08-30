"use client";

type Props<T extends string> = {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

export default function Segmented<T extends string>({ value, options, onChange }: Props<T>) {
  return (
    <div role="tablist" className="flex gap-1 rounded-ctl bg-surface2 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-8 flex-1 rounded-[9px] px-3 text-[14px] font-medium transition-colors ${
            value === o.value ? "bg-surface text-ink shadow-card" : "text-ink2"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
