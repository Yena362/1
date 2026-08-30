"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AppBar from "@/components/AppBar";
import Button from "@/components/Button";
import NotFound from "@/components/NotFound";
import ResultView from "@/components/ResultView";
import { useDB, useHydrated } from "@/hooks/useDB";
import { getSheet, removeAttempt } from "@/lib/storage";

export default function AttemptPage({
  params,
}: {
  params: { id: string; attemptId: string };
}) {
  const router = useRouter();
  const db = useDB();
  const hydrated = useHydrated();
  const [confirming, setConfirming] = useState(false);

  const sheet = getSheet(db, params.id);
  const attempt = db.attempts.find((a) => a.id === params.attemptId);

  if (!hydrated) return <AppBar title="채점 결과" backHref={`/sheets/${params.id}`} />;
  if (!sheet || !attempt) return <NotFound what="채점 기록" />;

  return (
    <>
      <AppBar title="채점 결과" backHref={`/sheets/${sheet.id}`} />

      <main className="mx-auto max-w-[640px] px-gutter pb-24">
        <ResultView sheet={sheet} attempt={attempt} />

        <div className="mt-section space-y-2">
          <Link
            href={`/sheets/${sheet.id}/grade`}
            className="pressable flex h-[50px] w-full items-center justify-center rounded-ctl bg-surface2 text-[17px] font-semibold text-ink"
          >
            다시 채점하기
          </Link>
          {confirming ? (
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>
                그대로 두기
              </Button>
              <button
                type="button"
                onClick={() => {
                  removeAttempt(attempt.id);
                  router.replace(`/sheets/${sheet.id}`);
                }}
                className="pressable h-[50px] flex-1 rounded-ctl bg-red text-[17px] font-semibold text-white"
              >
                기록 삭제
              </button>
            </div>
          ) : (
            <Button variant="text" className="w-full !text-red" onClick={() => setConfirming(true)}>
              이 기록 삭제
            </Button>
          )}
        </div>
      </main>
    </>
  );
}
