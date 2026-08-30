"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AnswerInput from "@/components/AnswerInput";
import AppBar from "@/components/AppBar";
import Card from "@/components/Card";
import NotFound from "@/components/NotFound";
import QuestionRow from "@/components/QuestionRow";
import { useDB, useHydrated } from "@/hooks/useDB";
import { toAttempt } from "@/lib/grade";
import { newId } from "@/lib/id";
import { getSheet, saveAttempt } from "@/lib/storage";
import type { Sheet } from "@/lib/types";

export default function GradePage({ params }: { params: { id: string } }) {
  const db = useDB();
  const hydrated = useHydrated();
  const sheet = getSheet(db, params.id);

  if (!hydrated) return <AppBar title="채점" backHref={`/sheets/${params.id}`} />;
  if (!sheet) return <NotFound what="답지" />;

  return <GradeBoard key={sheet.id} sheet={sheet} />;
}

function GradeBoard({ sheet }: { sheet: Sheet }) {
  const router = useRouter();
  const [responses, setResponses] = useState<string[]>(() => sheet.questions.map(() => ""));
  const [warned, setWarned] = useState(false);

  const answered = responses.filter((r) => r.trim() !== "").length;
  const blanks = sheet.questions.length - answered;

  function set(index: number, value: string) {
    setResponses((prev) => prev.map((r, i) => (i === index ? value : r)));
    setWarned(false);
  }

  function submit() {
    // 빈 문항이 있으면 한 번은 알린다. 같은 버튼을 다시 누르면 그대로 채점한다.
    if (blanks > 0 && !warned) {
      setWarned(true);
      return;
    }
    const attempt = toAttempt(sheet, responses, newId());
    saveAttempt(attempt);
    router.replace(`/sheets/${sheet.id}/attempts/${attempt.id}`);
  }

  return (
    <>
      <AppBar
        title="채점"
        backHref={`/sheets/${sheet.id}`}
        right={
          <span className="text-caption tabular-nums text-ink3">
            {answered}/{sheet.questions.length}
          </span>
        }
      />

      <main className="mx-auto max-w-[640px] px-gutter pb-40">
        <h2 className="pb-1 pt-2 text-title">{sheet.title}</h2>
        <p className="pb-4 text-sub text-ink3">내가 쓴 답을 그대로 찍으세요.</p>

        <Card className="py-2">
          {sheet.questions.map((q, i) => (
            <QuestionRow
              key={i}
              no={i + 1}
              trailing={<span className="text-caption tabular-nums text-ink3">{q.points}점</span>}
            >
              <AnswerInput
                type={q.type}
                choiceCount={sheet.choiceCount}
                value={responses[i] ?? ""}
                onChange={(v) => set(i, v)}
                placeholder="내 답"
              />
            </QuestionRow>
          ))}
        </Card>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-base/85 backdrop-blur-xl">
        <div className="mx-auto max-w-[640px] px-gutter pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          {warned ? (
            <p className="pb-2 text-center text-caption text-ink2">
              비어 있는 {blanks}문항은 오답으로 처리됩니다. 한 번 더 누르면 채점합니다.
            </p>
          ) : null}
          <button
            type="button"
            onClick={submit}
            className={`pressable h-[52px] w-full rounded-ctl text-[17px] font-semibold ${
              warned ? "bg-surface2 text-ink" : "bg-amber text-black"
            }`}
          >
            {warned ? "그대로 채점" : "채점하기"}
          </button>
        </div>
      </div>
    </>
  );
}
