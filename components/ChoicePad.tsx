"use client";

type Props = {
  count: number;
  value: string;
  onChange: (value: string) => void;
  /** 정답 표시용. 채점 결과 화면에서만 넘긴다. */
  answer?: string;
  disabled?: boolean;
};

/**
 * 객관식 한 문항의 보기 버튼들. 같은 번호를 다시 누르면 선택이 풀린다.
 * (지웠는지 안 눌렀는지 구분할 방법이 없으면 실수를 되돌릴 수 없다.)
 */
export default function ChoicePad({ count, value, onChange, answer, disabled }: Props) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: count }, (_, i) => {
        const n = String(i + 1);
        const picked = value === n;
        const isAnswer = answer === n;
        return (
          <button
            key={n}
            type="button"
            disabled={disabled}
            aria-pressed={picked}
            aria-label={`${n}번`}
            onClick={() => onChange(picked ? "" : n)}
            className={[
              "pressable h-11 w-11 shrink-0 rounded-full text-[16px] font-semibold tabular-nums",
              picked ? "bg-amber text-black" : "bg-surface2 text-ink2",
              !picked && isAnswer ? "text-grn ring-1 ring-inset ring-grn" : "",
              disabled ? "pointer-events-none" : "",
            ].join(" ")}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
