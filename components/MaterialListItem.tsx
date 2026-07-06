"use client";

import { useState } from "react";
import type { Material, Session } from "@/lib/types";
import { practiceDays, statusLabel, statusOf } from "@/lib/selectors";

type Props = {
  material: Material;
  sessions: Session[];
  onUpdate: (name: string) => void;
  onDelete: () => void;
};

/** 教材管理画面の1行（状態表示・名前の編集・削除）。 */
export default function MaterialListItem({
  material,
  sessions,
  onUpdate,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(material.name);

  const status = statusOf(material.id, sessions);
  const days = practiceDays(sessions, material.id);
  const lastDay = days.length > 0 ? days[days.length - 1] : null;

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onUpdate(trimmed);
    setEditing(false);
  }

  function handleCancel() {
    setName(material.name);
    setEditing(false);
  }

  function handleDelete() {
    if (
      window.confirm(
        `「${material.name}」を削除しますか？過去の練習記録は履歴に残ります。`,
      )
    ) {
      onDelete();
    }
  }

  if (editing) {
    return (
      <li className="card">
        <div className="card-main">
          <div className="field">
            <label>教材名</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <div className="card-actions">
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            保存
          </button>
          <button type="button" className="btn" onClick={handleCancel}>
            キャンセル
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="card">
      <div className="card-main">
        <h3 className="card-title">
          {material.name}
          {status.kind === "graduated" && (
            <span className="badge badge-done">{statusLabel(status)}</span>
          )}
        </h3>
        <p className="card-meta">
          {status.kind === "unstarted"
            ? "まだ練習していません"
            : `練習${days.length}日 ・ 最終練習: ${lastDay}` +
              (status.kind === "graduated" ? "" : ` ・ ${statusLabel(status)}`)}
        </p>
      </div>
      <div className="card-actions">
        <button type="button" className="btn" onClick={() => setEditing(true)}>
          編集
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>
          削除
        </button>
      </div>
    </li>
  );
}
