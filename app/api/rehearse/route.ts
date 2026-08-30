import { NextResponse } from "next/server";
import { extractJson, getAnthropic, MODEL, textOf } from "@/lib/anthropic";
import { buildStageSystem, SAFETY_FALLBACK, toMessages } from "@/lib/prompts";
import { getScene } from "@/lib/scenes";
import type { RehearseRequest, RehearseResponse, ScriptEntry } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * 무상태 라우트. 클라이언트가 매번 극본 전체를 보내고,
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
    const response = await getAnthropic().messages.create({
      model: MODEL,
      max_tokens: 400,
      temperature: 0.8,
      system: buildStageSystem(scene),
      messages: toMessages(script, scene),
    });

    const raw = textOf(response.content);
    const parsed = extractJson(raw) as Partial<RehearseResponse> | null;

    if (parsed?.safety === true) {
      const payload: RehearseResponse = {
        line: typeof parsed.line === "string" && parsed.line.trim() ? parsed.line.trim() : SAFETY_FALLBACK,
        safety: true,
      };
      return NextResponse.json(payload, { headers: { "cache-control": "no-store" } });
    }

    const line = typeof parsed?.line === "string" && parsed.line.trim() ? parsed.line.trim() : raw;
    if (!line) {
      return NextResponse.json({ error: "empty_response" }, { status: 502 });
    }

    const direction =
      typeof parsed?.direction === "string" && parsed.direction.trim()
        ? parsed.direction.trim().replace(/^\(|\)$/g, "")
        : undefined;

    const payload: RehearseResponse = { direction, line };
    return NextResponse.json(payload, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    // 대화 내용은 절대 로그에 남기지 않는다. 실패 사실만 남긴다.
    console.error("[rehearse] request failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
