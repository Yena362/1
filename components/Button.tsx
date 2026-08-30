import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "text";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-amber text-black",
  secondary: "bg-surface2 text-ink",
  text: "bg-transparent text-amber",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export default function Button({ variant = "primary", className = "", disabled, ...props }: Props) {
  const base =
    variant === "text"
      ? "h-[50px] px-2 text-[17px] font-semibold"
      : "h-[50px] rounded-ctl px-4 text-[17px] font-semibold";

  return (
    <button
      {...props}
      disabled={disabled}
      className={`pressable ${base} ${VARIANTS[variant]} ${
        disabled ? "pointer-events-none opacity-40" : ""
      } ${className}`}
    />
  );
}
