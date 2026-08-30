import type { Scene } from "./types";

/**
 * partner / place / goal 은 시스템 프롬프트의 {role} / {place} / {goal} 슬롯에 그대로 들어간다.
 * 장면마다 상대의 결이 달라지도록, 배역 설명에 짧은 성격 한 마디만 붙인다.
 */
export const SCENES: Scene[] = [
  {
    id: "convenience-store",
    title: "편의점에서 계산하기",
    place: "새벽 두 시, 집 앞 편의점 계산대",
    partner: "편의점 야간 아르바이트생. 무심하지만 무례하지 않고, 먼저 잡담을 걸지 않는다.",
    partnerLabel: "알바생",
    goal: "봉투가 필요한지와 결제 방법을 직접 말하고 계산을 마친다.",
    difficulty: "쉬움",
    openingDirection: "자동문이 열린다. 계산대에 물건을 내려놓는다.",
    userOpensScene: false,
  },
  {
    id: "neighbor",
    title: "이웃과 마주쳤을 때",
    place: "엘리베이터 앞, 같은 층 복도",
    partner: "같은 층에 사는 40대 이웃. 사적인 질문은 하지 않고 날씨 정도의 이야기만 건넨다.",
    partnerLabel: "이웃",
    goal: "먼저 인사를 건네고, 짧은 인사를 주고받은 뒤 자연스럽게 헤어진다.",
    difficulty: "쉬움",
    openingDirection: "현관을 나서는데, 엘리베이터 앞에 이웃이 서 있다.",
    userOpensScene: false,
  },
  {
    id: "clinic-call",
    title: "전화로 병원 예약하기",
    place: "동네 내과, 통화 중",
    partner: "내과 접수 직원. 필요한 것을 한 번에 하나씩만 묻고, 대답이 늦어도 다시 한 번 물어봐 준다.",
    partnerLabel: "접수 직원",
    goal: "어디가 불편한지 말하고, 원하는 날짜로 진료를 예약한다.",
    difficulty: "보통",
    openingDirection: "신호음이 두 번 울리고, 전화가 연결된다.",
    userOpensScene: false,
  },
  {
    id: "cafe-interview",
    title: "아르바이트 면접",
    place: "오후의 동네 카페, 창가 자리",
    partner: "동네 카페 점장. 압박 질문이나 공백기 추궁 없이 실무적인 것만 묻는다.",
    partnerLabel: "점장",
    goal: "가능한 요일과 시간을 말하고, 궁금한 점을 하나 물어본다.",
    difficulty: "어려움",
    openingDirection: "점장이 맞은편에 앉는다. 이력서를 한 번 훑어본다.",
    userOpensScene: false,
  },
  {
    id: "old-friend",
    title: "오랜만에 친구에게 연락하기",
    place: "메시지 대신, 오랜만에 건 전화",
    partner: "3년 만에 연락하는 고등학교 친구. 반가워하되 과장하지 않고, 그동안 연락이 없던 이유를 추궁하지 않는다.",
    partnerLabel: "친구",
    goal: "오랜만에 연락한 이유를 말하고, 서로의 안부를 주고받는다.",
    difficulty: "어려움",
    openingDirection: "연락처를 한참 들여다보다가, 통화 버튼을 누른다. 친구가 받는다.",
    userOpensScene: true,
  },
];

export function getScene(id: string): Scene | undefined {
  return SCENES.find((scene) => scene.id === id);
}
