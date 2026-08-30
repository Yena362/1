"use client";

import Link from "next/link";
import AppBar from "@/components/AppBar";
import Card from "@/components/Card";
import { useDB, useHydrated } from "@/hooks/useDB";
import { totalPoints } from "@/lib/grade";
import { attemptsOf } from "@/lib/storage";
import type { DB, Sheet } from "@/lib/types";

export default function HomePage() {
  const db = useDB();
  const hydrated = useHydrated();

  return (
    <>
      <AppBar
        title="채점기"
        right={
          <Link
            href="/sheets/new"
            className="pressable -mr-2 flex h-9 items-center rounded-ctl px-2 text-[22px] font-semibold text-amber"
            aria-label="답지 등록"
          >
            +
          </Link>
        }
      />

      <main className="mx-auto max-w-[640px] px-gutter pb-24">
        <h2 className="pb-4 pt-2 text-large-title">답지</h2>

        {!hydrated ? null : db.sheets.length === 0 ? (
          <Empty />
        ) : (
          <div className="space-y-2">
            {db.sheets.map((sheet) => (
              <SheetCell key={sheet.id} sheet={sheet} db={db} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

function SheetCell({ sheet, db }: { sheet: Sheet; db: DB }) {
  const attempts = attemptsOf(db, sheet.id);
  const last = attempts[0];
  const answered = sheet.questions.filter((q) => q.answer.trim() !== "").length;

  return (
    <Link href={`/sheets/${sheet.id}`} className="pressable block">
      <Card className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="truncate text-body font-medium">{sheet.title}</div>
          <div className="mt-0.5 text-caption text-ink3">
            {sheet.questions.length}문항 · 총 {totalPoints(sheet.questions)}점
            {answered < sheet.questions.length ? ` · 정답 ${answered}개만 등록됨` : ""}
          </div>
        </div>
        <div className="shrink-0 text-right">
          {last ? (
            <>
              <div className="text-title tabular-nums text-amber">{last.score}</div>
              <div className="text-caption text-ink3">최근 {attempts.length}회</div>
            </>
          ) : (
            <span className="text-caption text-ink3">기록 없음</span>
          )}
        </div>
      </Card>
    </Link>
  );
}

function Empty() {
  return (
    <Card className="px-6 py-10 text-center">
      <p className="text-body text-ink2">등록된 답지가 없습니다.</p>
      <p className="mt-1 text-sub text-ink3">
        답지의 정답을 한 번 넣어 두면, 그 뒤로는 내 답만 찍어서 채점합니다.
      </p>
      <Link
        href="/sheets/new"
        className="pressable mt-5 inline-flex h-[50px] items-center rounded-ctl bg-amber px-5 text-[17px] font-semibold text-black"
      >
        답지 등록
      </Link>
    </Card>
  );
}
