"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RehearseResponse, Scene, ScriptEntry } from "@/lib/types";

let counter = 0;
const nextId = () => `e${++counter}`;

type Status = "idle" | "waiting" | "failed";

/**
 * 극본 배열 하나가 유일한 진실이다.
 * 서버는 무상태이므로 되감기는 네트워크 왕복 없이 즉시 끝난다.
 */
export function useRehearsal(scene: Scene) {
  const [script, setScript] = useState<ScriptEntry[]>([
    { id: nextId(), kind: "direction", text: scene.openingDirection },
  ]);
  const [take, setTake] = useState(1);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  // 진행 중인 요청을 되감기가 무효화할 수 있게 하는 표식
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const openedRef = useRef(false);

  const askPartner = useCallback(
    async (currentScript: ScriptEntry[]) => {
      const requestId = ++requestIdRef.current;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus("waiting");

      try {
        const response = await fetch("/api/rehearse", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sceneId: scene.id, script: currentScript }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("request failed");
        const data = (await response.json()) as RehearseResponse;

        // 되감기가 이 요청을 앞질렀다면 응답을 버린다.
        if (requestId !== requestIdRef.current) return;

        setScript((prev) => {
          const added: ScriptEntry[] = [];
          if (data.safety) {
            added.push({ id: nextId(), kind: "safety", text: data.line });
            return [...prev, ...added];
          }
          if (data.direction) {
            added.push({ id: nextId(), kind: "direction", text: data.direction });
          }
          added.push({
            id: nextId(),
            kind: "line",
            speaker: "partner",
            name: scene.partnerLabel,
            text: data.line,
          });
          return [...prev, ...added];
        });
        setStatus("idle");
      } catch (error) {
        if (controller.signal.aborted || requestId !== requestIdRef.current) return;
        setStatus("failed");
      }
    },
    [scene.id, scene.partnerLabel],
  );

  // 상대가 먼저 말하는 장면이면 여는 대사를 받아 온다.
  useEffect(() => {
    if (scene.userOpensScene || openedRef.current) return;
    openedRef.current = true;
    const opening: ScriptEntry[] = [{ id: nextId(), kind: "direction", text: scene.openingDirection }];
    void askPartner(opening);
    return () => {
      abortRef.current?.abort();
    };
  }, [askPartner, scene.openingDirection, scene.userOpensScene]);

  const speak = useCallback(() => {
    const text = draft.trim();
    if (!text || status === "waiting") return;
    const mine: ScriptEntry = {
      id: nextId(),
      kind: "line",
      speaker: "me",
      name: "나",
      text,
    };
    const next = [...script, mine];
    setScript(next);
    setDraft("");
    void askPartner(next);
  }, [askPartner, draft, script, status]);

  const retry = useCallback(() => {
    if (status !== "failed") return;
    void askPartner(script);
  }, [askPartner, script, status]);

  const lastMineIndex = (() => {
    for (let i = script.length - 1; i >= 0; i -= 1) {
      const entry = script[i];
      if (entry.kind === "line" && entry.speaker === "me") return i;
    }
    return -1;
  })();

  const canRewind = lastMineIndex !== -1;

  /**
   * 마지막 내 대사와 그 뒤에 붙은 반응을 함께 걷어내고,
   * 그 말을 입력창에 되돌려 놓는다. 고쳐 말할 수 있게.
   */
  const rewind = useCallback(() => {
    if (lastMineIndex === -1) return;
    const entry = script[lastMineIndex];
    // 진행 중인 요청은 이제 없던 말에 대한 답이다. 버린다.
    requestIdRef.current += 1;
    abortRef.current?.abort();
    setScript(script.slice(0, lastMineIndex));
    setDraft(entry.kind === "line" ? entry.text : "");
    setTake((value) => value + 1);
    setStatus("idle");
  }, [lastMineIndex, script]);

  return { script, take, draft, setDraft, status, speak, rewind, retry, canRewind };
}
