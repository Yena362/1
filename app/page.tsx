"use client";

import { useState } from "react";
import LobbyScreen from "@/components/lobby/LobbyScreen";
import NoteScreen from "@/components/note/NoteScreen";
import StageScreen from "@/components/stage/StageScreen";
import type { Scene, ScriptEntry } from "@/lib/types";

type Phase = "lobby" | "stage" | "note";

/**
 * 세 화면을 한 라우트 안의 상태머신으로 둔다.
 * 대화는 이 메모리 안에서만 존재한다. 서버에도, 브라우저 저장소에도 남기지 않는다.
 */
export default function Page() {
  const [phase, setPhase] = useState<Phase>("lobby");
  const [scene, setScene] = useState<Scene | null>(null);
  const [finishedScript, setFinishedScript] = useState<ScriptEntry[]>([]);
  const [runKey, setRunKey] = useState(0);

  const openScene = (next: Scene) => {
    setScene(next);
    setFinishedScript([]);
    setRunKey((value) => value + 1);
    setPhase("stage");
  };

  const finishScene = (script: ScriptEntry[]) => {
    setFinishedScript(script);
    setPhase("note");
  };

  const again = () => {
    setFinishedScript([]);
    setRunKey((value) => value + 1);
    setPhase("stage");
  };

  const backToLobby = () => {
    setScene(null);
    setFinishedScript([]);
    setPhase("lobby");
  };

  if (phase === "stage" && scene) {
    return <StageScreen key={runKey} scene={scene} onFinish={finishScene} />;
  }

  if (phase === "note" && scene) {
    return (
      <NoteScreen
        scene={scene}
        script={finishedScript}
        onAgain={again}
        onOtherScene={backToLobby}
      />
    );
  }

  return <LobbyScreen onSelect={openScene} />;
}
