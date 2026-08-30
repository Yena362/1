import type { Attempt, DB, Sheet } from "./types";

const KEY = "temo-grader/v1";

const EMPTY: DB = { version: 1, sheets: [], attempts: [] };

/**
 * 브라우저 localStorage 하나만 쓴다. 서버도 계정도 없다.
 * 스냅샷은 모듈에 캐시해 두고 쓰기가 있을 때만 새 객체로 바꾼다.
 * (useSyncExternalStore 는 같은 상태에서 같은 참조를 요구한다.)
 */
let cache: DB | null = null;
const listeners = new Set<() => void>();

function read(): DB {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? sanitize(JSON.parse(raw)) : EMPTY;
  } catch {
    // 손상된 값이 남아 있어도 앱은 열려야 한다.
    cache = EMPTY;
  }
  return cache;
}

function sanitize(value: unknown): DB {
  const v = value as Partial<DB> | null;
  if (!v || typeof v !== "object") return EMPTY;
  return {
    version: 1,
    sheets: Array.isArray(v.sheets) ? (v.sheets as Sheet[]) : [],
    attempts: Array.isArray(v.attempts) ? (v.attempts as Attempt[]) : [],
  };
}

function write(next: DB) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장 실패(용량·시크릿 모드)해도 화면의 상태는 유지한다.
  }
  listeners.forEach((fn) => fn());
}

export const store = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  snapshot(): DB {
    return read();
  },
  serverSnapshot(): DB {
    return EMPTY;
  },
};

export function getSheet(db: DB, id: string): Sheet | undefined {
  return db.sheets.find((s) => s.id === id);
}

export function attemptsOf(db: DB, sheetId: string): Attempt[] {
  return db.attempts.filter((a) => a.sheetId === sheetId).sort((a, b) => b.at - a.at);
}

export function saveSheet(sheet: Sheet) {
  const db = read();
  const exists = db.sheets.some((s) => s.id === sheet.id);
  write({
    ...db,
    sheets: exists ? db.sheets.map((s) => (s.id === sheet.id ? sheet : s)) : [sheet, ...db.sheets],
  });
}

export function removeSheet(id: string) {
  const db = read();
  write({
    ...db,
    sheets: db.sheets.filter((s) => s.id !== id),
    attempts: db.attempts.filter((a) => a.sheetId !== id),
  });
}

export function saveAttempt(attempt: Attempt) {
  const db = read();
  write({ ...db, attempts: [attempt, ...db.attempts] });
}

export function removeAttempt(id: string) {
  const db = read();
  write({ ...db, attempts: db.attempts.filter((a) => a.id !== id) });
}
