"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** 아래에서 올라오는 시트. 붙여넣기처럼 화면을 옮기지 않아도 되는 일에 쓴다. */
export default function BottomSheet({ open, title, onClose, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="sheet-enter relative w-full max-w-[640px] rounded-t-[20px] bg-surface pb-[max(20px,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between px-gutter py-4">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="pressable text-[16px] text-amber">
            닫기
          </button>
        </div>
        <div className="px-gutter">{children}</div>
      </div>
    </div>
  );
}
