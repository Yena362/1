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

function textOf(content: Anthropic.Messages.ContentBlock[]): string {
  return content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
}

/**
 * JSON 응답을 받아 shape까지 검사한다. 파싱이나 검사에 실패하면 딱 한 번 다시 부른다.
 * 시스템 프롬프트는 그대로 두고 같은 요청을 반복한다.
 */
export async function askForJson<T>({
  system,
  messages,
  maxTokens,
  temperature,
  shape,
}: {
  system: string;
  messages: Anthropic.Messages.MessageParam[];
  maxTokens: number;
  temperature: number;
  shape: (value: unknown) => T | null;
}): Promise<T | null> {
  const anthropic = getAnthropic();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: maxTokens,
      temperature,
      system,
      messages,
    });
    const parsed = shape(extractJson(textOf(response.content)));
    if (parsed) return parsed;
  }

  return null;
}
