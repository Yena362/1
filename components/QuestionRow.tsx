import type { ReactNode } from "react";
import type { Mark } from "@/lib/grade";

const MARK_COLOR: Record<Mark, string> = {
  correct: "text-grn",
  wrong: "text-red",
  blank: "text-ink3",
  unknown: "text-ink3",
};

type Props = {
  no: number;
  mark?: Mark;
  children: ReactNode;
  trailing?: ReactNode;
};

/** 문항 하나의 가로줄. 번호는 왼쪽에 고정 폭으로 두어 목록이 흔들리지 않는다. */
export default function QuestionRow({ no, mark, children, trailing }: Props) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5">
      <span
        className={`w-7 shrink-0 text-right text-[15px] tabular-nums ${
          mark ? MARK_COLOR[mark] : "text-ink3"
        }`}
      >
        {no}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}
