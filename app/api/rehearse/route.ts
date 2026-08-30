import { NextResponse } from "next/server";
import { askForJson } from "@/lib/anthropic";
import { buildStageSystem, toMessages } from "@/lib/prompts";
import { getScene } from "@/lib/scenes";
import type { RehearseRequest, RehearseResponse, ScriptEntry } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ModelTurn = { 지문?: unknown; 대사?: unknown; 종료?: unknown; 안전?: unknown };

/** 대사가 비어 있으면 실패로 본다. 지문과 종료는 없어도 채워 넣는다. */
function shapeTurn(value: unknown): RehearseResponse | null {
  if (!value || typeof value !== "object") return null;
  const turn = value as ModelTurn;

  const line = typeof turn.대사 === "string" ? turn.대사.trim() : "";
  if (!line) return null;

  // 안전 턴은 배역의 말이 아니다. 지문 없이 안내만 내보내고 장면은 닫지 않는다.
  if (turn.안전 === true) {
    return { line, ended: false, safety: true };
  }

  const rawDirection = typeof turn.지문 === "string" ? turn.지문.trim() : "";
  const direction = rawDirection ? rawDirection.replace(/^\(|\)$/g, "").trim() : undefined;

  return { direction: direction || undefined, line, ended: turn.종료 === true };
}

/**
 * 무상태 라우트. 클라이언트가 매 요청에 전체 대화 히스토리를 보내고,
 * 응답 후 서버에는 아무것도 남지 않는다. 요청 본문을 로그로 남기지 않는다.
 */
export async function POST(request: Request) {
  let body: RehearseRequest;
  try {
    body = (await request.json()) as RehearseRequest;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const scene = getScene(body?.sceneId ?? "");
  if (!scene) {
    return NextResponse.json({ error: "unknown_scene" }, { status: 400 });
  }

  const script: ScriptEntry[] = Array.isArray(body.script) ? body.script : [];

  try {
    const turn = await askForJson({
      system: buildStageSystem(scene),
      messages: toMessages(script, scene),
      maxTokens: 400,
      temperature: 0.8,
      shape: shapeTurn,
    });

    // 두 번 불러도 JSON이 아니면 무대에 안내를 띄운다.
    if (!turn) {
      return NextResponse.json({ error: "unparseable" }, { status: 502 });
    }

    return NextResponse.json(turn, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    // 대화 내용은 절대 로그에 남기지 않는다. 실패 사실만 남긴다.
    console.error("[rehearse] request failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
