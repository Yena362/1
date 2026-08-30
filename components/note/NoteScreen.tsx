"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import GhostLight from "@/components/GhostLight";
import Sheet from "@/components/Sheet";
import SafetyNotice from "@/components/lobby/SafetyNotice";
import type { NoteResponse, Scene, ScriptEntry } from "@/lib/types";

type Status = "loading" | "ready" | "failed";

export default function NoteScreen({
  scene,
  script,
  onAgain,
  onOtherScene,
}: {
  scene: Scene;
  script: ScriptEntry[];
  onAgain: () => void;
  onOtherScene: () => void;
}) {
  const [note, setNote] = useState<NoteResponse | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const startedRef = useRef(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await fetch("/api/note", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sceneId: scene.id, script }),
      });
      if (!response.ok) throw new Error("request failed");
      setNote((await response.json()) as NoteResponse);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, [scene.id, script]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void load();
  }, [load]);

  return (
    <Sheet>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col bg-base">
        <header className="px-gutter pb-2 pt-4">
          <GhostLight />
        </header>

        <main className="flex-1 px-gutter">
          <div className="pb-8 pt-8">
            <h1 className="text-large-title text-ink">리허설 노트</h1>
            <p className="mt-2 text-sub text-ink2">{scene.title}</p>
          </div>

          {status === "loading" && (
            <p className="waiting-mark text-center text-[15px] text-direction">
              노트를 정리하는 중
            </p>
          )}

          {status === "failed" && (
            <div className="rounded-card bg-surface p-gutter shadow-card">
              <p className="text-body text-ink2">노트를 불러오지 못했습니다.</p>
              <button
                type="button"
                onClick={() => void load()}
                className="pressable mt-3 text-body font-semibold text-amber"
              >
                다시 시도
              </button>
            </div>
          )}

          {status === "ready" && note && (
            <div className="flex flex-col gap-4">
              <section className="rounded-card bg-surface p-gutter shadow-card">
                <h2 className="text-label uppercase text-ink3">잘한 점</h2>
                <ul className="mt-4 flex flex-col gap-4">
                  {note.strengths.map((item, index) => (
                    <li key={index} className="text-body text-ink">
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              {note.nextSuggestion && (
                <section className="rounded-card bg-surface p-gutter shadow-card">
                  <h2 className="text-label uppercase text-ink3">다음 리허설</h2>
                  <p className="mt-4 text-body text-ink">{note.nextSuggestion}</p>
                </section>
              )}

              {note.closing && (
                <p className="px-1 pt-2 text-body text-ink2">{note.closing}</p>
              )}
            </div>
          )}
        </main>

        <footer className="px-gutter pb-[calc(24px+env(safe-area-inset-bottom))] pt-section">
          <div className="flex flex-col gap-2">
            <Button variant="primary" onClick={onAgain} className="w-full">
              한 번 더
            </Button>
            <Button variant="secondary" onClick={onOtherScene} className="w-full">
              다른 장면
            </Button>
          </div>
          <div className="pt-6">
            <SafetyNotice />
          </div>
        </footer>
      </div>
    </Sheet>
  );
}
