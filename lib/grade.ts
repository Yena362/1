import type { Attempt, Question, Sheet } from "./types";

/**
 * 답 비교 규칙.
 * - 앞뒤 공백과 내부 공백은 무시한다.
 * - 양쪽이 모두 숫자로 읽히면 수로 비교한다. ("07" = "7", "0.5" = ".5")
 * - 그 밖에는 대소문자를 무시한 문자열 비교.
 */
export function isSameAnswer(a: string, b: string): boolean {
  const x = a.replace(/\s+/g, "");
  const y = b.replace(/\s+/g, "");
  if (x === "" || y === "") return false;
  const nx = Number(x);
  const ny = Number(y);
  if (x !== "" && y !== "" && Number.isFinite(nx) && Number.isFinite(ny)) return nx === ny;
  return x.toLowerCase() === y.toLowerCase();
}

export type GradeResult = {
  score: number;
  total: number;
  correctCount: number;
  wrong: number[];
  blank: number[];
  /** 인덱스별 판정. 정답 미등록 문항은 "unknown". */
  marks: Mark[];
};

export type Mark = "correct" | "wrong" | "blank" | "unknown";

export function totalPoints(questions: Question[]): number {
  return questions.reduce((sum, q) => sum + q.points, 0);
}

export function grade(sheet: Sheet, responses: string[]): GradeResult {
  const marks: Mark[] = [];
  const wrong: number[] = [];
  const blank: number[] = [];
  let score = 0;
  let correctCount = 0;

  sheet.questions.forEach((q, i) => {
    const mine = (responses[i] ?? "").trim();
    if (q.answer.trim() === "") {
      marks.push("unknown");
      return;
    }
    if (mine === "") {
      marks.push("blank");
      blank.push(i + 1);
      wrong.push(i + 1);
      return;
    }
    if (isSameAnswer(mine, q.answer)) {
      marks.push("correct");
      correctCount += 1;
      score += q.points;
    } else {
      marks.push("wrong");
      wrong.push(i + 1);
    }
  });

  return { score, total: totalPoints(sheet.questions), correctCount, wrong, blank, marks };
}

export function toAttempt(sheet: Sheet, responses: string[], id: string): Attempt {
  const r = grade(sheet, responses);
  return {
    id,
    sheetId: sheet.id,
    responses: [...responses],
    score: r.score,
    total: r.total,
    correctCount: r.correctCount,
    wrong: r.wrong,
    blank: r.blank,
    at: Date.now(),
  };
}

/**
 * "1 3 5 2 4" / "1,3,5" / "13524" / 줄바꿈 구분 — 붙여넣기를 한 번에 받는다.
 * 구분자 없이 이어 붙인 숫자열은 자릿수로 끊는다. 단, 토큰만으로 문항 수가
 * 채워지지 않고 모든 토큰이 1~9 숫자열일 때만. ("12" 가 12번인지 1,2번인지
 * 알 수 없으므로, 애매하면 끊지 않고 그대로 둔다.)
 */
export function parseBulk(text: string, count: number): string[] {
  const circled = "①②③④⑤⑥⑦⑧⑨⑩";
  const normalized = text.replace(/[①-⑩]/g, (ch) => String(circled.indexOf(ch) + 1));
  const tokens = normalized.split(/[^0-9A-Za-z.\-]+/).filter(Boolean);

  const runTogether =
    tokens.length < count && tokens.every((t) => /^[1-9]+$/.test(t) && t.length > 1);

  const out = runTogether ? tokens.flatMap((t) => t.split("")) : tokens;
  return Array.from({ length: count }, (_, i) => out[i] ?? "");
}
