import type { ReactNode } from "react";

/** 카드 안의 설정 한 줄: 왼쪽 이름, 오른쪽 조작부. 구분선은 부모의 divide-y 가 긋는다. */
export default function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[54px] items-center justify-between gap-3 px-4 py-2">
      <div className="min-w-0">
        <div className="text-[16px]">{label}</div>
        {hint ? <div className="text-caption text-ink3">{hint}</div> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
