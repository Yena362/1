"use client";

import { useMemo } from "react";
import Card, { CardLabel } from "./Card";
import QuestionRow from "./QuestionRow";
import { grade } from "@/lib/grade";
import type { Attempt, Sheet } from "@/lib/types";

const SYMBOL = { correct: "○", wrong: "✕", blank: "−", unknown: "·" } as const;

export default function ResultView({ sheet, attempt }: { sheet: Sheet; attempt: Attempt }) {
  // 저장된 점수를 그대로 보여주되, 문항별 판정은 지금 답지 기준으로 다시 계산한다.
  // (답지를 고친 뒤 옛 기록을 열면 어긋날 수 있어서, 아래에 그 사실을 알린다.)
  const result = useMemo(() => grade(sheet, attempt.responses), [sheet, attempt.responses]);
  const stale = result.score !== attempt.score;
  const graded = result.marks.filter((m) => m !== "unknown").length;
  const rate = graded === 0 ? 0 : Math.round((result.correctCount / graded) * 100);

  return (
    <>
      <Card className="px-5 py-6 text-center">
        <div className="text-label uppercase text-ink3">원점수</div>
        <div className="mt-1 text-[56px] font-bold leading-none tabular-nums text-amber">
          {result.score}
          <span className="text-[24px] font-semibold text-ink3"> / {result.total}</span>
        </div>
        <div className="mt-3 text-sub text-ink2">
          {result.correctCount}/{graded}문항 정답 · 정답률 {rate}%
        </div>
        <div className="mt-1 text-caption text-ink3">{formatWhen(attempt.at)}</div>
      </Card>

      {stale ? (
        <p className="mt-3 px-1 text-caption text-ink3">
          저장 당시 점수는 {attempt.score}점이었습니다. 답지를 고친 뒤라 다시 채점한 결과를
          보여줍니다.
        </p>
      ) : null}

      {result.wrong.length > 0 ? (
        <div className="mt-section">
          <CardLabel>틀린 문항 {result.wrong.length}개</CardLabel>
          <Card className="flex flex-wrap gap-1.5 p-4">
            {result.wrong.map((no) => (
              <span
                key={no}
                className="rounded-full bg-surface2 px-3 py-1 text-[15px] tabular-nums text-red"
              >
                {no}
              </span>
            ))}
          </Card>
        </div>
      ) : (
        <p className="mt-section px-1 text-body text-grn">다 맞았습니다.</p>
      )}

      <div className="mt-section">
        <CardLabel>문항별</CardLabel>
        <Card className="py-2">
          {sheet.questions.map((q, i) => {
            const mark = result.marks[i];
            const mine = (attempt.responses[i] ?? "").trim();
            return (
              <QuestionRow
                key={i}
                no={i + 1}
                mark={mark}
                trailing={
                  <span
                    className={`text-[15px] ${mark === "correct" ? "text-grn" : mark === "wrong" ? "text-red" : "text-ink3"}`}
                  >
                    {SYMBOL[mark]}
                  </span>
                }
              >
                <div className="flex items-baseline gap-3 text-[15px]">
                  <span className={mine === "" ? "text-ink3" : "text-ink"}>
                    {mine === "" ? "무응답" : mine}
                  </span>
                  {mark === "wrong" || mark === "blank" ? (
                    <span className="text-ink2">
                      정답 <span className="text-grn">{q.answer}</span>
                    </span>
                  ) : null}
                  {mark === "unknown" ? <span className="text-ink3">정답 미등록</span> : null}
                </div>
              </QuestionRow>
            );
          })}
        </Card>
      </div>
    </>
  );
}

export function formatWhen(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
