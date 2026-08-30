import { NextResponse } from "next/server";
import { extractJson, getAnthropic, MODEL, textOf } from "@/lib/anthropic";
import { buildNoteSystem, scriptToPlainText } from "@/lib/prompts";
import { getScene } from "@/lib/scenes";
import { MY_LABEL, type NoteRequest, type NoteResponse, type ScriptEntry } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: NoteRequest;
  try {
    body = (await request.json()) as NoteRequest;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const scene = getScene(body?.sceneId ?? "");
  if (!scene) {
    return NextResponse.json({ error: "unknown_scene" }, { status: 400 });
  }

  const script: ScriptEntry[] = Array.isArray(body.script) ? body.script : [];
  const transcript = scriptToPlainText(script, MY_LABEL);

  try {
    const response = await getAnthropic().messages.create({
      model: MODEL,
      max_tokens: 700,
      temperature: 0.6,
      system: buildNoteSystem(scene),
      messages: [
        {
          role: "user",
          content: `[방금 끝난 극본]\n${transcript || "(대사 없이 끝났습니다.)"}\n\n위 극본을 읽고 리허설 노트를 쓰세요.`,
        },
      ],
    });

    const parsed = extractJson(textOf(response.content)) as Partial<NoteResponse> | null;

    const strengths = Array.isArray(parsed?.strengths)
      ? parsed!.strengths.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 3)
      : [];

    if (strengths.length === 0) {
      return NextResponse.json({ error: "empty_response" }, { status: 502 });
    }

    const payload: NoteResponse = {
      strengths,
      nextSuggestion: typeof parsed?.nextSuggestion === "string" ? parsed.nextSuggestion.trim() : "",
      closing: typeof parsed?.closing === "string" ? parsed.closing.trim() : "",
    };

    return NextResponse.json(payload, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[note] request failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
