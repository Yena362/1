import type { ReactNode } from "react";

/** 화면 전환은 아래에서 위로 올라오는 시트. reduced-motion이면 전역 CSS가 정지시킨다. */
export default function Sheet({ children }: { children: ReactNode }) {
  return <div className="sheet-enter flex h-full flex-col">{children}</div>;
}
