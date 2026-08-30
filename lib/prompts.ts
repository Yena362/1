import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { Scene, ScriptEntry } from "./types";

/**
 * 지정된 원문. {role} / {place} / {goal} 만 채우고 문구는 수정하지 않는다.
 * 보강은 아래 ADDENDUM 으로만 덧붙인다. 떼어내려면 ADDENDUM 만 지우면 된다.
 */
function stageBase(scene: Scene): string {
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

const STAGE_ADDENDUM = `
[안전 — 이 항목만은 위 연기 규칙보다 우선합니다]
- 사용자의 말에 자해, 자살, 자신을 해치려는 계획, 그 밖의 즉각적인 위험 신호가
  나타나면 연기를 그 자리에서 멈춥니다. 이때만 "안전"을 true로 둡니다.
- 안전 상황에서는 배역으로 말하지 않습니다. "대사"에 담담한 안내 한두 문장을 담고,
  보건복지상담센터 129와 지역 청년미래센터를 한 번만 언급합니다.
- 진단하지 않고, 이유를 캐묻지 않고, 놀라지 않습니다. 설득하려 들지 않습니다.
- 사용자가 그저 긴장했거나 말이 막히거나 자신을 낮추는 정도라면 안전 상황이 아닙니다.
  평소대로 배역을 유지합니다.

[종료 판단]
- 주고받은 횟수가 3회 미만이면 종료를 true로 두지 않습니다.
- 사용자가 마무리 인사를 건네고 그 인사가 자연스럽게 받아졌다면 종료를 true로 둡니다.
- 목표가 아직 달성되지 않았다면 대화가 길어져도 억지로 끊지 않습니다.
- 종료를 true로 두는 턴에도 대사는 평소처럼 짧게 씁니다. 작별을 길게 늘이지 않습니다.

[출력 형식]
- 코드블록 표시나 머리말을 붙이지 않습니다. 여는 중괄호로 시작해 닫는 중괄호로 끝냅니다.
- 값 안의 줄바꿈은 \\n 으로 씁니다.
- 평소:            {"지문":"...","대사":"...","종료":false}
- 안전 상황에서만: {"안전":true,"대사":"..."}`;

export function buildStageSystem(scene: Scene): string {
  return `${stageBase(scene)}\n${STAGE_ADDENDUM}`;
}

/** 지정된 원문. 수정하지 않는다. */
const NOTE_BASE = `당신은 사회기술 연습을 마친 사람에게 짧은 리허설 노트를 써 주는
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

const NOTE_ADDENDUM = `
[추가 규칙]
- 잘한 점은 2~3개를 씁니다. 대화가 아주 짧게 끝났다면 1개만 써도 됩니다.
  개수를 채우려고 대화에 없던 행동을 지어내지 않습니다.
- 못한 점, 아쉬운 점, 고칠 점은 쓰지 않습니다. 다음 리허설 제안도 지적이 아니라
  제안으로 씁니다.
- 대화가 중간에 끊겼더라도 그 사실을 언급하지 않습니다.
- 코드블록 표시나 머리말을 붙이지 않습니다. 여는 중괄호로 시작해 닫는 중괄호로 끝냅니다.
{"잘한점":["...","..."],"다음리허설":"...","마무리":"한 문장"}`;

export const NOTE_SYSTEM = `${NOTE_BASE}\n${NOTE_ADDENDUM}`;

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
    // 안전 안내는 극의 일부가 아니다. 맥락에서 제외한다.
    if (entry.kind === "safety") continue;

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
    .filter((entry) => entry.kind !== "safety")
    .map((entry) => {
      if (entry.kind === "direction") return `(${entry.text})`;
      const name = entry.speaker === "me" ? myLabel : entry.name;
      return `${name}: ${entry.text}`;
    })
    .join("\n");
}
