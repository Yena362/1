/** 짧은 로컬 식별자. 서버가 없으므로 충돌 위험만 없으면 된다. */
export function newId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${Date.now().toString(36)}${rand}`;
}
