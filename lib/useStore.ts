"use client";

import { useEffect, useState } from "react";
import type { Material, Session, Store } from "./types";
import { load, save } from "./storage";
import { todayKey } from "./selectors";

function newId(): string {
  // crypto.randomUUID は対応ブラウザでのみ利用。念のためフォールバック。
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * 教材とセッション記録の状態管理フック。localStorage を単一の真実の源とする。
 * - マウント時に読み込み（SSR との不整合を避けるため hydrated フラグを持つ）
 * - 変更系操作は state 更新と localStorage 保存を同時に行う
 */
export function useStore() {
  const [store, setStore] = useState<Store>({ materials: [], sessions: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setStore(load());
    setHydrated(true);
  }, []);

  function update(next: Store) {
    setStore(next);
    save(next);
  }

  function addMaterial(name: string) {
    const material: Material = { id: newId(), name: name.trim() };
    update({ ...store, materials: [...store.materials, material] });
  }

  function updateMaterial(materialId: string, name: string) {
    update({
      ...store,
      materials: store.materials.map((m) =>
        m.id === materialId ? { ...m, name: name.trim() } : m,
      ),
    });
  }

  /** 教材を削除する。過去のセッション記録は積み上げとして残す。 */
  function deleteMaterial(materialId: string) {
    update({
      ...store,
      materials: store.materials.filter((m) => m.id !== materialId),
    });
  }

  /** 今日の練習を記録する。同じ日に同じ教材の記録があれば回数を加算する。 */
  function recordSession(materialId: string, repetitions: number) {
    const reps = Math.max(1, Math.floor(repetitions) || 1);
    const date = todayKey();
    const existing = store.sessions.find(
      (s) => s.materialId === materialId && s.date === date,
    );
    const sessions: Session[] = existing
      ? store.sessions.map((s) =>
          s === existing ? { ...s, repetitions: s.repetitions + reps } : s,
        )
      : [...store.sessions, { date, materialId, repetitions: reps }];
    update({ ...store, sessions });
  }

  /** セッションの回数を更新する。 */
  function updateSession(date: string, materialId: string, repetitions: number) {
    const reps = Math.max(1, Math.floor(repetitions) || 1);
    update({
      ...store,
      sessions: store.sessions.map((s) =>
        s.date === date && s.materialId === materialId
          ? { ...s, repetitions: reps }
          : s,
      ),
    });
  }

  /** セッションを削除する。 */
  function deleteSession(date: string, materialId: string) {
    update({
      ...store,
      sessions: store.sessions.filter(
        (s) => !(s.date === date && s.materialId === materialId),
      ),
    });
  }

  return {
    materials: store.materials,
    sessions: store.sessions,
    hydrated,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    recordSession,
    updateSession,
    deleteSession,
  };
}
