export type Difficulty = "쉬움" | "보통" | "어려움";

export type Scene = {
  id: string;
  /** 로비 카드 제목 */
  title: string;
  /** 로비 카드 장소 설명 */
  place: string;
  /** 상대역이 누구인지 (프롬프트용 전체 설명) */
  partner: string;
  /** 극본에 찍히는 배역명 라벨 */
  partnerLabel: string;
  difficulty: Difficulty;
  /** 무대에 올라서면 바로 보이는 여는 지문 */
  openingDirection: string;
  /** true면 상대가 먼저 말하지 않는다. 사용자가 먼저 말을 건다. */
  userOpensScene: boolean;
  /** 상대역 성격. 서버 프롬프트에서만 쓴다. */
  persona: string;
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
