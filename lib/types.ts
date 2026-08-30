export type Difficulty = "쉬움" | "보통" | "어려움";

export type Scene = {
  id: string;
  /** 로비 카드 제목 */
  title: string;
  /** 로비 카드 장소 설명이자 프롬프트의 {place} */
  place: string;
  /** 프롬프트의 {role} */
  partner: string;
  /** 극본에 찍히는 배역명 라벨 */
  partnerLabel: string;
  /** 프롬프트의 {goal} */
  goal: string;
  difficulty: Difficulty;
  /** 무대에 올라서면 바로 보이는 여는 지문 */
  openingDirection: string;
  /** true면 상대가 먼저 말하지 않는다. 사용자가 먼저 말을 건다. */
  userOpensScene: boolean;
};

export type ScriptEntry =
  | { id: string; kind: "direction"; text: string }
  | { id: string; kind: "line"; speaker: "me" | "partner"; name: string; text: string }
  | { id: string; kind: "safety"; text: string };

export type RehearseRequest = {
  sceneId: string;
  script: ScriptEntry[];
};

export type RehearseResponse = {
  direction?: string;
  line: string;
  /** 모델이 목표 달성으로 판단해 장면을 닫았다. */
  ended: boolean;
  /** 위험 신호로 연기를 멈춘 턴. 극본이 아니라 안내로 렌더링한다. */
  safety?: boolean;
};

export type NoteRequest = {
  sceneId: string;
  script: ScriptEntry[];
};

export type NoteResponse = {
  strengths: string[];
  nextSuggestion: string;
  closing: string;
};

export const MY_LABEL = "나";

/** 상대역을 불러오지 못했을 때 무대에 띄우는 문구 */
export const PARTNER_UNAVAILABLE = "상대역을 불러오지 못했어요. 다시 보내보세요.";
