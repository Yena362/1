import type { ReactNode } from "react";

export default function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`rounded-card bg-surface ${className}`}>{children}</section>;
}

/** 카드 위에 붙는 작은 제목. */
export function CardLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 px-1 text-label uppercase text-ink3">{children}</h2>;
}
