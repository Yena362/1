"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/Button";
import { PARTNER_UNAVAILABLE } from "@/lib/types";

export default function Composer({
  draft,
  onDraftChange,
  onSpeak,
  onRewind,
  onFinish,
  canRewind,
  waiting,
  failed,
  onRetry,
}: {
  draft: string;
  onDraftChange: (value: string) => void;
  onSpeak: () => void;
  onRewind: () => void;
  onFinish: () => void;
  canRewind: boolean;
  waiting: boolean;
  failed: boolean;
  onRetry: () => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 입력창은 내용에 따라 자란다. 최대 다섯 줄.
  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 132)}px`;
  }, [draft]);

  return (
    <div className="hairline-top bg-base px-gutter pb-[calc(16px+env(safe-area-inset-bottom))] pt-4">
      {failed && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-caption text-ink2">{PARTNER_UNAVAILABLE}</p>
          <button
            type="button"
            onClick={onRetry}
            className="pressable shrink-0 text-caption font-semibold text-amber"
          >
            다시 시도
          </button>
        </div>
      )}

      {/* 대기 중에도 입력창은 절대 잠기지 않는다. 미리 적어 둘 수 있어야 한다. */}
      <textarea
        ref={textareaRef}
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        rows={1}
        placeholder="할 말을 입력하세요"
        className="w-full resize-none rounded-ctl bg-surface2 px-4 py-3 text-body text-ink placeholder:text-ink3 focus:outline-none"
      />

      <div className="mt-2 flex gap-2">
        <Button variant="secondary" onClick={onRewind} disabled={!canRewind} className="shrink-0">
          되감기
        </Button>
        <Button variant="secondary" onClick={onFinish} className="shrink-0">
          여기서 끝
        </Button>
        <Button
          variant="primary"
          onClick={onSpeak}
          disabled={draft.trim().length === 0 || waiting}
          className="flex-1"
        >
          말하기
        </Button>
      </div>
    </div>
  );
}
