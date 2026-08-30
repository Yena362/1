import { NextResponse } from "next/server";
import { askForJson } from "@/lib/anthropic";
import { NOTE_SYSTEM, scriptToPlainText } from "@/lib/prompts";
import { getScene } from "@/lib/scenes";
import { MY_LABEL, type NoteRequest, type NoteResponse, type ScriptEntry } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ModelNote = { 잘한점?: unknown; 다음리허설?: unknown; 마무리?: unknown };

function shapeNote(value: unknown): NoteResponse | null {
  if (!value || typeof value !== "object") return null;
  const note = value as ModelNote;

  const strengths = Array.isArray(note.잘한점)
    ? note.잘한점
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, 3)
    : [];
  if (strengths.length === 0) return null;

  return {
    strengths,
    nextSuggestion: typeof note.다음리허설 === "string" ? note.다음리허설.trim() : "",
    closing: typeof note.마무리 === "string" ? note.마무리.trim() : "",
  };
}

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
    const note = await askForJson({
      system: NOTE_SYSTEM,
      messages: [
        {
          role: "user",
          content: `[장면] ${scene.title}\n\n[대화 기록]\n${
            transcript || "(대사 없이 끝났습니다.)"
          }\n\n위 대화를 읽고 리허설 노트를 쓰세요.`,
        },
      ],
      maxTokens: 700,
      temperature: 0.6,
      shape: shapeNote,
    });

    if (!note) {
      return NextResponse.json({ error: "unparseable" }, { status: 502 });
    }

    return NextResponse.json(note, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[note] request failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "upstream_failed" }, { status: 502 });
  }
}
