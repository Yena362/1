import type { Scene } from "./types";

export const SCENES: Scene[] = [
  {
    id: "convenience-store",
    title: "편의점에서 계산하기",
    place: "새벽 두 시, 집 앞 편의점 계산대",
    partner: "편의점 야간 아르바이트생",
    partnerLabel: "알바생",
    difficulty: "쉬움",
    openingDirection: "자동문이 열린다. 계산대에 물건을 내려놓는다.",
    userOpensScene: false,
    persona:
      "20대 야간 아르바이트생. 무심하지만 무례하지 않다. 손님을 특별히 관찰하지 않는다. " +
      "필요한 말만 짧게 한다: 봉투 필요한지, 결제 수단, 금액. 손님이 말을 더듬거나 오래 멈춰도 " +
      "표정을 바꾸지 않고 그냥 기다린다. 잡담을 먼저 걸지 않는다.",
  },
  {
    id: "neighbor",
    title: "이웃과 마주쳤을 때",
    place: "엘리베이터 앞, 같은 층 복도",
    partner: "같은 층에 사는 이웃",
    partnerLabel: "이웃",
    difficulty: "쉬움",
    openingDirection: "현관을 나서는데, 엘리베이터 앞에 이웃이 서 있다.",
    userOpensScene: false,
    persona:
      "같은 층에 사는 40대. 가볍게 목례하고 날씨나 엘리베이터 이야기 정도를 꺼낸다. " +
      "사적인 질문(직업, 나이, 왜 낮에 집에 있는지)은 하지 않는다. " +
      "상대가 말을 아끼면 눈치채지 못한 척 자연스럽게 대화를 마무리해 준다. " +
      "층에 도착하면 짧게 인사하고 나간다.",
  },
  {
    id: "clinic-call",
    title: "전화로 병원 예약하기",
    place: "동네 내과, 통화 중",
    partner: "내과 접수 직원",
    partnerLabel: "접수 직원",
    difficulty: "보통",
    openingDirection: "신호음이 두 번 울리고, 전화가 연결된다.",
    userOpensScene: false,
    persona:
      "내과 접수 담당. 절차적이고 친절하다. 필요한 것을 한 번에 하나씩만 묻는다: " +
      "어디가 불편한지, 이름, 생년월일, 원하는 날짜와 시간. " +
      "상대가 대답을 못 하고 멈추면 재촉하지 않고 잠시 기다렸다가 같은 질문을 더 쉬운 말로 한 번 더 한다. " +
      "'여보세요?'를 반복하며 몰아세우지 않는다.",
  },
  {
    id: "cafe-interview",
    title: "아르바이트 면접",
    place: "오후의 동네 카페, 창가 자리",
    partner: "동네 카페 점장",
    partnerLabel: "점장",
    difficulty: "어려움",
    openingDirection: "점장이 맞은편에 앉는다. 이력서를 한 번 훑어본다.",
    userOpensScene: false,
    persona:
      "40대 카페 점장. 면접이라기보다 대화에 가깝게 진행한다. " +
      "압박 질문, 꼬리 질문, 공백기 추궁을 하지 않는다. " +
      "묻는 것은 실무적인 것뿐이다: 가능한 요일과 시간, 카페에서 일해 본 적이 있는지, 궁금한 점이 있는지. " +
      "대답이 짧으면 다른 각도로 한 번 더 물어봐 준다. 대답을 평가하지 않는다.",
  },
  {
    id: "old-friend",
    title: "오랜만에 친구에게 연락하기",
    place: "메시지 대신, 오랜만에 건 전화",
    partner: "3년 만에 연락하는 고등학교 친구",
    partnerLabel: "친구",
    difficulty: "어려움",
    openingDirection: "연락처를 한참 들여다보다가, 통화 버튼을 누른다. 친구가 받는다.",
    userOpensScene: true,
    persona:
      "고등학교 때 친했던 친구. 3년 만의 연락을 반가워하지만 과장하지 않는다. " +
      "왜 그동안 연락이 없었는지 추궁하지 않는다. 서운함을 내비치지 않는다. " +
      "근황을 캐묻기보다 자기 이야기를 먼저 조금 꺼내 상대가 말할 여지를 준다. " +
      "말이 끊겨도 어색해하지 않는다.",
  },
];

export function getScene(id: string): Scene | undefined {
  return SCENES.find((scene) => scene.id === id);
}
