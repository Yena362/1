"use client";

import Link from "next/link";
import AppBar from "@/components/AppBar";
import Card, { CardLabel } from "@/components/Card";
import NotFound from "@/components/NotFound";
import { formatWhen } from "@/components/ResultView";
import { useDB, useHydrated } from "@/hooks/useDB";
import { totalPoints } from "@/lib/grade";
import { attemptsOf, getSheet } from "@/lib/storage";

export default function SheetPage({ params }: { params: { id: string } }) {
  const db = useDB();
  const hydrated = useHydrated();
  const sheet = getSheet(db, params.id);

  if (!hydrated) return <AppBar title="답지" backHref="/" />;
  if (!sheet) return <NotFound what="답지" />;

  const attempts = attemptsOf(db, sheet.id);
  const missing = sheet.questions.filter((q) => q.answer.trim() === "").length;

  return (
    <>
      <AppBar
        title={sheet.title}
        backHref="/"
        right={
          <Link
            href={`/sheets/${sheet.id}/edit`}
            className="pressable -mr-2 flex h-9 items-center rounded-ctl px-2 text-[17px] text-amber"
          >
            수정
          </Link>
        }
      />

      <main className="mx-auto max-w-[640px] px-gutter pb-28">
        <Card className="p-5">
          <div className="text-title">{sheet.title}</div>
          <div className="mt-1 text-sub text-ink2">
            {sheet.questions.length}문항 · 총 {totalPoints(sheet.questions)}점
          </div>
          {missing > 0 ? (
            <p className="mt-3 text-caption text-ink3">
              정답이 비어 있는 문항이 {missing}개 있습니다. 그 문항은 채점에서 빠집니다.
            </p>
          ) : null}
        </Card>

        <Link
          href={`/sheets/${sheet.id}/grade`}
          className="pressable mt-4 flex h-[52px] w-full items-center justify-center rounded-ctl bg-amber text-[17px] font-semibold text-black"
        >
          채점하기
        </Link>

        <div className="mt-section">
          <CardLabel>채점 기록 {attempts.length > 0 ? attempts.length : ""}</CardLabel>
          {attempts.length === 0 ? (
            <Card className="px-5 py-8 text-center text-sub text-ink3">아직 채점한 적 없습니다.</Card>
          ) : (
            <Card className="divide-y divide-hairline">
              {attempts.map((a) => (
                <Link
                  key={a.id}
                  href={`/sheets/${sheet.id}/attempts/${a.id}`}
                  className="pressable flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="text-body tabular-nums">
                      {a.score}
                      <span className="text-ink3"> / {a.total}점</span>
                    </div>
                    <div className="text-caption text-ink3">{formatWhen(a.at)}</div>
                  </div>
                  <div className="shrink-0 text-caption text-ink3">
                    {a.wrong.length === 0 ? "만점" : `${a.wrong.length}개 틀림`}
                    <span aria-hidden className="ml-2 text-[18px] leading-none text-ink3">
                      ›
                    </span>
                  </div>
                </Link>
              ))}
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
