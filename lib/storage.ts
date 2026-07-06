import type { Store } from "./types";

const STORAGE_KEY = "shadowing-cycle-v1";

const EMPTY: Store = { materials: [], sessions: [] };

/**
 * localStorage からストア全体を読み込む。
 * SSR（window が無い）や壊れたデータの場合は空ストアを返す。
 */
export function load(): Store {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !Array.isArray(parsed.materials) ||
      !Array.isArray(parsed.sessions)
    ) {
      return EMPTY;
    }
    return parsed as Store;
  } catch {
    return EMPTY;
  }
}

/**
 * ストア全体を localStorage に保存する。SSR では何もしない。
 */
export function save(store: Store): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 容量超過などは握りつぶす（このアプリでは実質起きない）
  }
}
