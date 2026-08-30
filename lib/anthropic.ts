import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-sonnet-4-6";

let client: Anthropic | null = null;

/**
 * 이 모듈은 server-only다. 클라이언트 번들에 들어가면 빌드가 실패한다.
 * 키는 오직 여기서만 읽힌다.
 */
export function getAnthropic(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY missing");
  }
  if (!client) {
    client = new Anthropic({ apiKey });
  }
  return client;
}

/** 모델이 코드블록이나 군더더기를 붙여도 JSON 한 덩어리를 건져낸다. */
export function extractJson(raw: string): unknown | null {
  const text = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export function textOf(content: Anthropic.Messages.ContentBlock[]): string {
  return content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
}
