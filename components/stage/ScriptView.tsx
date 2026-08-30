"use client";

import { useEffect, useRef } from "react";
import Direction from "./Direction";
import Line from "./Line";
import SafetyBreak from "./SafetyBreak";
import WaitingMark from "./WaitingMark";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { ScriptEntry } from "@/lib/types";

export default function ScriptView({
  script,
  waiting,
}: {
  script: ScriptEntry[];
  waiting: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "end" });
  }, [script, waiting, reduced]);

  return (
    <div className="flex-1 overflow-y-auto px-gutter pb-6">
      {script.map((entry) => {
        if (entry.kind === "direction") return <Direction key={entry.id} text={entry.text} />;
        if (entry.kind === "safety") return <SafetyBreak key={entry.id} text={entry.text} />;
        return (
          <Line
            key={entry.id}
            name={entry.name}
            text={entry.text}
            mine={entry.speaker === "me"}
          />
        );
      })}
      {waiting && <WaitingMark />}
      <div ref={endRef} />
    </div>
  );
}
