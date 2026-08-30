export type QuestionType = "choice" | "short";

/** 답지의 한 문항. 번호는 1부터, 배열 인덱스는 0부터. */
export type Question = {
  type: QuestionType;
  /** 정답. 객관식은 "1"~"5", 주관식은 임의의 짧은 문자열. 빈 문자열이면 미등록. */
  answer: string;
  points: number;
};

export type Sheet = {
  id: string;
  title: string;
  /** 객관식 보기 개수. 3~5. */
  choiceCount: number;
  questions: Question[];
  createdAt: number;
  updatedAt: number;
};

/** 한 번의 채점 기록. */
export type Attempt = {
  id: string;
  sheetId: string;
  /** 인덱스 = 문항 인덱스. 빈 문자열은 미입력. */
  responses: string[];
  score: number;
  total: number;
  correctCount: number;
  /** 틀린 문항 번호(1-based) */
  wrong: number[];
  /** 답을 넣지 않은 문항 번호(1-based) */
  blank: number[];
  at: number;
};

export type DB = {
  version: 1;
  sheets: Sheet[];
  attempts: Attempt[];
};
