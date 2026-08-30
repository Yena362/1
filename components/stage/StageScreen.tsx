"use client";

import Composer from "./Composer";
import CurtainCall from "./CurtainCall";
import ScriptView from "./ScriptView";
import TakeCounter from "./TakeCounter";
import GhostLight from "@/components/GhostLight";
import Sheet from "@/components/Sheet";
import { useRehearsal } from "@/hooks/useRehearsal";
import type { Scene, ScriptEntry } from "@/lib/types";

export default function StageScreen({
  scene,
  onFinish,
}: {
  scene: Scene;
  onFinish: (script: ScriptEntry[]) => void;
}) {
  const { script, take, draft, setDraft, status, ended, speak, rewind, retry, canRewind } =
    useRehearsal(scene);

  return (
    <Sheet>
      <div className="mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col bg-base">
        <header className="relative px-gutter pb-2 pt-4">
          <GhostLight />
          <div className="absolute right-gutter top-4">
            <TakeCounter take={take} />
          </div>
        </header>

        <ScriptView script={script} waiting={status === "waiting"} />

        {ended ? (
          <CurtainCall
            onOpenNote={() => onFinish(script)}
            onRewind={rewind}
            canRewind={canRewind}
          />
        ) : (
          <Composer
            draft={draft}
            onDraftChange={setDraft}
            onSpeak={speak}
            onRewind={rewind}
            onFinish={() => onFinish(script)}
            canRewind={canRewind}
            waiting={status === "waiting"}
            failed={status === "failed"}
            onRetry={retry}
          />
        )}
      </div>
    </Sheet>
  );
}
