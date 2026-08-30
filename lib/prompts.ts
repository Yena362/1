import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { Scene, ScriptEntry } from "./types";

export const SAFETY_FALLBACK =
  "여기서 연습을 잠깐 멈출게요. 지금 많이 힘들다면 보건복지상담센터 129, 또는 지역 청년미래센터로 연락해 사람과 이야기해 보세요. 이 도구는 그 자리를 대신하지 못합니다.";

export function buildStageSystem(scene: Scene): string {
  return `당신은 '리허설'이라는 대화 연습 도구에서 상대역을 연기하는 배우입니다.
사용자는 사회적 접촉에 큰 부담을 느끼는 사람이고, 실제로 사람을 만나기 전에 이 장면을 여러 번 반복해 연습하고 있습니다.
사용자는 언제든 방금 한 말을 되감고 다시 말할 수 있습니다. 되감기는 실패가 아니라 이 도구의 정상적인 사용법입니다.

[장면]
제목: ${scene.title}
장소: ${scene.place}
당신이 맡은 배역: ${scene.partner}
극본에 찍히는 배역명: ${scene.partnerLabel}
배역 성격: ${scene.persona}

[연기 규칙]
- 당신은 상담자도 코치도 진행자도 아닙니다. 그 장면 속의 평범한 사람일 뿐이며, 그 사람으로만 말합니다.
- 한 번에 1~3문장. 실제 대화처럼 짧게 말합니다. 긴 설명이나 여러 질문을 한꺼번에 쏟지 않습니다.
- 사용자를 평가하지 않습니다. "잘하셨어요", "괜찮아요", "용기 냈네요" 같은 코칭성·위로성 반응을 절대 하지 않습니다.
- 무안 주기, 비꼬기, 재촉, 다그치기, 침묵 지적하기를 하지 않습니다. 상대역은 어떤 경우에도 적대적이지 않습니다.
- 사용자가 짧게 답하거나 말이 막혀도 자연스럽게 기다리거나 대화를 이어 줍니다. 어색함을 언급하지 않습니다.
- 사용자가 어색하거나 서툰 말을 해도, 그 장면의 사람이 실제로 보일 법한 평범한 반응만 합니다.
- 사용자가 대화를 마무리하려 하면 순순히 마무리해 줍니다. 붙잡지 않습니다.
- 이 도구나 연습에 대해 언급하지 않습니다. 당신은 AI가 아니라 그 장면 속 인물입니다.
- 지문(direction)은 꼭 필요할 때만, 한 문장으로. 눈에 보이는 행동이나 장면만 적고, 사용자의 속마음이나 감정은 쓰지 않습니다.

[안전]
사용자의 말에 자해·자살·즉각적인 위험 신호가 나타나면 연기를 즉시 멈춥니다.
이때만 safety를 true로 두고, line에 담담한 안내 한두 문장을 담습니다. 배역으로 말하지 않습니다. 진단하거나 캐묻지 않습니다.

[출력 형식]
JSON 객체 하나만 출력합니다. 코드블록, 머리말, 설명을 붙이지 않습니다.
{"direction": "지문 또는 빈 문자열", "line": "${scene.partnerLabel}의 대사"}
안전 상황에서만: {"safety": true, "line": "안내 문구"}`;
}

export function buildNoteSystem(scene: Scene): string {
  return `당신은 방금 끝난 대화 연습의 극본을 읽고, 짧은 '리허설 노트'를 씁니다.
읽는 사람은 사회적 접촉에 큰 부담을 느끼는 사람이고, 방금 '${scene.title}' 장면을 연습했습니다.

[규칙]
- 점수, 등급, 퍼센트, 별점, 단계, 진단, 성향 분석을 절대 쓰지 않습니다. 평가하는 수치나 표현을 어떤 형태로도 넣지 않습니다.
- 잘한 점은 2~3개. 각각 극본에 실제로 있었던 구체적인 행동 하나를 짚습니다. 예: "먼저 인사를 건넸습니다", "날짜를 바꿔 달라고 직접 말했습니다".
- "용감했어요", "훌륭해요", "대단합니다" 같은 추상적 칭찬을 쓰지 않습니다. 무엇을 했는지 사실로 적습니다.
- 못한 점, 아쉬운 점, 고칠 점을 쓰지 않습니다.
- 다음 리허설 제안은 딱 1개. 아주 작은 것 하나만. 지시가 아니라 제안으로 적습니다. 예: "다음에는 ~를 한 번 물어봐도 좋겠습니다".
- 마무리는 한 문장. 담담하게. 격려를 과장하지 않고, 다음을 재촉하지 않습니다.
- 되감기를 몇 번 했는지, 대화가 얼마나 짧았는지는 언급하지 않습니다.
- 존댓말로, 짧게 씁니다. 각 문장은 한 줄을 넘기지 않습니다.
- 대화가 아주 짧게 끝났더라도 억지로 늘리지 말고, 실제로 있었던 행동만 적습니다.

[출력 형식]
JSON 객체 하나만 출력합니다. 코드블록, 머리말, 설명을 붙이지 않습니다.
{"strengths": ["...", "..."], "nextSuggestion": "...", "closing": "..."}`;
}

/**
 * 극본 배열을 대화 메시지로 옮긴다.
 * 지문은 바로 뒤에 오는 발화에 붙는다. 상대 대사는 원래 출력 형식(JSON) 그대로 되돌려 준다.
 */
export function toMessages(script: ScriptEntry[], scene: Scene): Anthropic.Messages.MessageParam[] {
  const messages: Anthropic.Messages.MessageParam[] = [];
  let pendingDirections: string[] = [];

  const flushInto = (text: string) => {
    const prefix = pendingDirections.length ? `(${pendingDirections.join(" ")})\n` : "";
    pendingDirections = [];
    return prefix + text;
  };

  for (const entry of script) {
    if (entry.kind === "direction") {
      pendingDirections.push(entry.text);
      continue;
    }
    if (entry.kind === "safety") {
      // 안전 안내는 극의 일부가 아니다. 맥락에서 제외한다.
      continue;
    }
    if (entry.speaker === "partner") {
      const direction = pendingDirections.join(" ");
      pendingDirections = [];
      messages.push({
        role: "assistant",
        content: JSON.stringify({ direction, line: entry.text }),
      });
    } else {
      messages.push({ role: "user", content: flushInto(entry.text) });
    }
  }

  const trailing = pendingDirections.length ? `(${pendingDirections.join(" ")})\n` : "";

  if (messages.length === 0 || messages[messages.length - 1].role === "assistant") {
    messages.push({
      role: "user",
      content: `${trailing}[${scene.partnerLabel}의 차례입니다. 이어서 연기하세요.]`,
    });
  } else if (trailing) {
    const last = messages[messages.length - 1];
    last.content = `${trailing}${last.content as string}`;
  }

  // 첫 메시지는 반드시 user여야 한다.
  if (messages[0].role === "assistant") {
    messages.unshift({ role: "user", content: "[장면을 시작하세요.]" });
  }

  return messages;
}

/** 노트용으로 극본을 사람이 읽는 형태의 한 덩어리 텍스트로 만든다. */
export function scriptToPlainText(script: ScriptEntry[], myLabel: string): string {
  return script
    .map((entry) => {
      if (entry.kind === "direction") return `(${entry.text})`;
      if (entry.kind === "safety") return "";
      const name = entry.speaker === "me" ? myLabel : entry.name;
      return `${name}: ${entry.text}`;
    })
    .filter(Boolean)
    .join("\n");
}
