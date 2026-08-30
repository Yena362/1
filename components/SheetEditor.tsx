"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import AnswerInput from "./AnswerInput";
import AppBar from "./AppBar";
import BottomSheet from "./BottomSheet";
import Button from "./Button";
import Card, { CardLabel } from "./Card";
import QuestionRow from "./QuestionRow";
import Row from "./Row";
import Segmented from "./Segmented";
import Stepper from "./Stepper";
import { parseBulk, totalPoints } from "@/lib/grade";
import { newId } from "@/lib/id";
import { removeSheet, saveSheet } from "@/lib/storage";
import type { Question, Sheet } from "@/lib/types";

const MAX_QUESTIONS = 100;

function blankQuestion(points: number): Question {
  return { type: "choice", answer: "", points };
}

export function emptySheet(): Sheet {
  const now = Date.now();
  return {
    id: newId(),
    title: "",
    choiceCount: 5,
    questions: Array.from({ length: 20 }, () => blankQuestion(1)),
    createdAt: now,
    updatedAt: now,
  };
}

type Mode = "answer" | "meta";

export default function SheetEditor({ initial, isNew }: { initial: Sheet; isNew: boolean }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<Sheet>(initial);
  const [mode, setMode] = useState<Mode>("answer");
  const [pasting, setPasting] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filled = useMemo(
    () => sheet.questions.filter((q) => q.answer.trim() !== "").length,
    [sheet.questions],
  );

  function patch(next: Partial<Sheet>) {
    setSheet((s) => ({ ...s, ...next }));
  }

  function patchQuestion(index: number, next: Partial<Question>) {
    setSheet((s) => ({
      ...s,
      questions: s.questions.map((q, i) => (i === index ? { ...q, ...next } : q)),
    }));
  }

  /** 문항 수를 바꿔도 이미 입력한 답은 남는다. 줄이면 뒤에서부터 잘린다. */
  function resize(count: number) {
    setSheet((s) => {
      const last = s.questions[s.questions.length - 1];
      const points = last ? last.points : 1;
      const questions = Array.from(
        { length: count },
        (_, i) => s.questions[i] ?? blankQuestion(points),
      );
      return { ...s, questions };
    });
  }

  function applyPointsToAll(points: number) {
    setSheet((s) => ({ ...s, questions: s.questions.map((q) => ({ ...q, points })) }));
  }

  function applyPaste() {
    const values = parseBulk(pasteText, sheet.questions.length);
    setSheet((s) => ({
      ...s,
      questions: s.questions.map((q, i) => {
        const v = values[i] ?? "";
        if (v === "") return q;
        // 보기 번호를 벗어난 값이 들어오면 그 문항은 주관식으로 본다.
        const isChoice = /^[1-9]$/.test(v) && Number(v) <= s.choiceCount;
        return { ...q, answer: v, type: isChoice ? q.type : "short" };
      }),
    }));
    setPasteText("");
    setPasting(false);
  }

  function save() {
    const title = sheet.title.trim() || defaultTitle();
    const next: Sheet = { ...sheet, title, updatedAt: Date.now() };
    saveSheet(next);
    router.replace(`/sheets/${next.id}`);
  }

  return (
    <>
      <AppBar
        title={isNew ? "답지 등록" : "답지 수정"}
        backHref={isNew ? "/" : `/sheets/${sheet.id}`}
        right={
          <button
            type="button"
            onClick={save}
            className="pressable -mr-2 h-9 rounded-ctl px-2 text-[17px] font-semibold text-amber"
          >
            저장
          </button>
        }
      />

      <main className="mx-auto max-w-[640px] px-gutter pb-24">
        <Card className="divide-y divide-hairline">
          <div className="px-4 py-3">
            <input
              value={sheet.title}
              onChange={(e) => patch({ title: e.target.value })}
              placeholder={defaultTitle()}
              aria-label="답지 이름"
              className="h-10 w-full bg-transparent text-title text-ink placeholder:text-ink3 focus:outline-none"
            />
          </div>
          <Row label="문항 수">
            <Stepper
              label="문항 수"
              value={sheet.questions.length}
              min={1}
              max={MAX_QUESTIONS}
              onChange={resize}
            />
          </Row>
          <Row label="보기 개수" hint="객관식 문항에 적용">
            <div className="w-[160px]">
              <Segmented
                value={String(sheet.choiceCount)}
                options={[
                  { value: "3", label: "3" },
                  { value: "4", label: "4" },
                  { value: "5", label: "5" },
                ]}
                onChange={(v) => patch({ choiceCount: Number(v) })}
              />
            </div>
          </Row>
          <Row label="배점" hint={`총 ${totalPoints(sheet.questions)}점`}>
            <div className="flex items-center gap-2">
              <input
                aria-label="일괄 배점"
                inputMode="decimal"
                defaultValue={String(sheet.questions[0]?.points ?? 1)}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  if (raw === "") return; // 지우고 다시 치는 동안 0점으로 덮어쓰지 않는다
                  const n = Number(raw);
                  if (Number.isFinite(n) && n >= 0) applyPointsToAll(n);
                }}
                className="h-9 w-16 rounded-ctl bg-surface2 text-center text-[16px] tabular-nums focus:outline-none focus:ring-2 focus:ring-amber/70"
              />
              <span className="text-sub text-ink3">점씩</span>
            </div>
          </Row>
        </Card>

        <div className="mt-section flex items-center justify-between gap-3">
          <CardLabel>
            정답 {filled}/{sheet.questions.length}
          </CardLabel>
          <button
            type="button"
            onClick={() => setPasting(true)}
            className="pressable mb-2 text-[15px] font-medium text-amber"
          >
            한 번에 붙여넣기
          </button>
        </div>

        <div className="mb-3">
          <Segmented
            value={mode}
            options={[
              { value: "answer" as Mode, label: "정답" },
              { value: "meta" as Mode, label: "배점 · 유형" },
            ]}
            onChange={setMode}
          />
        </div>

        <Card className="py-2">
          {sheet.questions.map((q, i) =>
            mode === "answer" ? (
              <QuestionRow
                key={i}
                no={i + 1}
                trailing={<span className="text-caption tabular-nums text-ink3">{q.points}점</span>}
              >
                <AnswerInput
                  type={q.type}
                  choiceCount={sheet.choiceCount}
                  value={q.answer}
                  onChange={(answer) => patchQuestion(i, { answer })}
                  placeholder="정답"
                />
              </QuestionRow>
            ) : (
              <QuestionRow key={i} no={i + 1}>
                <div className="flex items-center gap-2">
                  <div className="w-[150px]">
                    <Segmented
                      value={q.type}
                      options={[
                        { value: "choice" as const, label: "객관식" },
                        { value: "short" as const, label: "주관식" },
                      ]}
                      onChange={(type) => patchQuestion(i, { type })}
                    />
                  </div>
                  <input
                    aria-label={`${i + 1}번 배점`}
                    inputMode="decimal"
                    value={String(q.points)}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isFinite(n) && n >= 0) patchQuestion(i, { points: n });
                    }}
                    className="h-9 w-14 rounded-ctl bg-surface2 text-center text-[15px] tabular-nums focus:outline-none focus:ring-2 focus:ring-amber/70"
                  />
                  <span className="text-caption text-ink3">점</span>
                </div>
              </QuestionRow>
            ),
          )}
        </Card>

        {!isNew ? (
          <div className="mt-section">
            {confirmDelete ? (
              <Card className="p-4">
                <p className="text-sub text-ink2">
                  이 답지와 채점 기록이 함께 지워집니다. 되돌릴 수 없습니다.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setConfirmDelete(false)}
                  >
                    그대로 두기
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      removeSheet(sheet.id);
                      router.replace("/");
                    }}
                    className="pressable h-[50px] flex-1 rounded-ctl bg-red text-[17px] font-semibold text-white"
                  >
                    삭제
                  </button>
                </div>
              </Card>
            ) : (
              <Button variant="text" className="w-full !text-red" onClick={() => setConfirmDelete(true)}>
                답지 삭제
              </Button>
            )}
          </div>
        ) : null}
      </main>

      <BottomSheet open={pasting} title="정답 붙여넣기" onClose={() => setPasting(false)}>
        <p className="text-sub text-ink2">
          띄어쓰기·쉼표·줄바꿈 어느 쪽으로 구분해도 됩니다. 앞에서부터 {sheet.questions.length}
          문항에 채워집니다.
        </p>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          rows={5}
          autoFocus
          placeholder={"예) 3 1 5 2 4 …\n또는 31524…"}
          className="mt-3 w-full resize-none rounded-ctl bg-surface2 p-3 text-[16px] leading-relaxed text-ink placeholder:text-ink3 focus:outline-none focus:ring-2 focus:ring-amber/70"
        />
        <Button className="mt-3 w-full" disabled={pasteText.trim() === ""} onClick={applyPaste}>
          채우기
        </Button>
      </BottomSheet>
    </>
  );
}

function defaultTitle(): string {
  const d = new Date();
  return `테모 ${d.getMonth() + 1}/${d.getDate()}`;
}
