"use client";

import Button from "@/components/Button";

/**
 * 상대역이 장면을 닫았을 때. 곧장 노트로 넘기지 않는다.
 * 넘어갈지 되감을지는 사용자가 정한다.
 */
export default function CurtainCall({
  onOpenNote,
  onRewind,
  canRewind,
}: {
  onOpenNote: () => void;
  onRewind: () => void;
  canRewind: boolean;
}) {
  return (
    <div className="hairline-top bg-base px-gutter pb-[calc(16px+env(safe-area-inset-bottom))] pt-4">
      <p className="pb-4 text-center text-sub text-ink2">장면이 여기서 마무리됐습니다.</p>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={onRewind} disabled={!canRewind} className="shrink-0">
          되감기
        </Button>
        <Button variant="primary" onClick={onOpenNote} className="flex-1">
          리허설 노트
        </Button>
      </div>
    </div>
  );
}
