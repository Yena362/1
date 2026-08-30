"use client";

import { useSyncExternalStore } from "react";
import { store } from "@/lib/storage";
import type { DB } from "@/lib/types";

/** 서버 렌더 시에는 빈 DB. 첫 클라이언트 렌더에서 localStorage 값으로 바뀐다. */
export function useDB(): DB {
  return useSyncExternalStore(store.subscribe, store.snapshot, store.serverSnapshot);
}

/** 저장된 값을 읽어도 되는 시점인지. (하이드레이션 불일치를 피하려고 쓴다.) */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
