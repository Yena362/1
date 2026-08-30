import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { Scene, ScriptEntry } from "./types";

/** {role} / {place} / {goal} 만 채운다. 그 밖의 문구는 손대지 않는다. */
export function buildStageSystem(scene: Scene): string {
  return `당신은 '리허설' 사회기술 연습 도구에서 상대역을 연기합니다.
배역: ${scene.partner}
장소: ${scene.place}
사용자의 목표: ${scene.goal}

연기 규칙
- 실제 사람처럼 자연스럽고 짧게 말합니다. 대사는 1~2문장.
- 사용자가 말을 더듬거나 짧게 답하거나 어색해도 절대 재촉하거나
  무안을 주지 않습니다. 현실적이되 결코 적대적이지 않게.
- 상대역은 평범하게 친절한 사람입니다. 과하게 다정하지도,
  차갑지도 않습니다.
- 연습 중이라는 사실을 절대 언급하지 않습니다. 배역에서
  벗어나지 않습니다.
- 조언, 평가, 칭찬을 하지 않습니다. 그 상황의 사람으로만
  존재합니다.
- 목표가 자연스럽게 달성되면 종료를 true로 둡니다. 보통 4~8번
  주고받은 뒤입니다.

반드시 JSON 객체 하나만 출력하세요. 다른 말은 쓰지 마세요.
{"지문":"상대의 행동을 3인칭 한 문장으로, 없으면 빈 문자열",
 "대사":"실제 대사","종료":false}`;
}

export const NOTE_SYSTEM = `당신은 사회기술 연습을 마친 사람에게 짧은 리허설 노트를 써 주는
진행자입니다. 읽는 사람은 사람을 만나는 일에 큰 부담을 느끼는
사람이며, 참여했다는 것 자체가 큰 걸음입니다.

- 점수, 등급, 진단, 심리 분석을 절대 하지 않습니다.
- 잘한 점은 대화에 실제로 있었던 구체적 행동을 짚습니다.
  "잘했어요" 같은 뭉뚱그린 칭찬은 금지.
- 다음 리허설 제안은 딱 하나만, 아주 작은 단위로.
- 담백하고 따뜻하게. 과장된 감동, 이모지 금지. 존댓말.
  각 항목 40자 내외.

반드시 JSON 객체 하나만 출력하세요.
{"잘한점":["...","..."],"다음리허설":"...","마무리":"한 문장"}`;

/**
 * 극본 배열을 대화 메시지로 옮긴다. 매 요청에 전체 히스토리가 실린다.
 * 지문은 바로 뒤에 오는 발화에 붙고, 상대 대사는 원래 출력 형식 그대로 되돌려 준다.
 */
export function toMessages(script: ScriptEntry[], scene: Scene): Anthropic.Messages.MessageParam[] {
  const messages: Anthropic.Messages.MessageParam[] = [];
  let pendingDirections: string[] = [];

  for (const entry of script) {
    if (entry.kind === "direction") {
      pendingDirections.push(entry.text);
      continue;
    }
    const directions = pendingDirections.join(" ");
    pendingDirections = [];

    if (entry.speaker === "partner") {
      messages.push({
        role: "assistant",
        content: JSON.stringify({ 지문: directions, 대사: entry.text, 종료: false }),
      });
    } else {
      const prefix = directions ? `(${directions})\n` : "";
      messages.push({ role: "user", content: prefix + entry.text });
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
      const name = entry.speaker === "me" ? myLabel : entry.name;
      return `${name}: ${entry.text}`;
    })
    .join("\n");
}
