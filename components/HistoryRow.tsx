"use client";

import { useState } from "react";
import type { Session } from "@/lib/types";

type Props = {
  session: Session;
  materialName: string;
  formattedDate: string;
  onUpdate: (repetitions: number) => void;
  onDelete: () => void;
};

/** 履歴画面の1行（回数の編集・削除）。 */
export default function HistoryRow({
  session,
  materialName,
  formattedDate,
  onUpdate,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [repetitions, setRepetitions] = useState(session.repetitions);

  function handleSave() {
    onUpdate(repetitions);
    setEditing(false);
  }

  function handleCancel() {
    setRepetitions(session.repetitions);
    setEditing(false);
  }

  function handleDelete() {
    if (
      window.confirm(
        `${formattedDate} の「${materialName}」の記録を削除しますか？`,
      )
    ) {
      onDelete();
    }
  }

  if (editing) {
    return (
      <li className="card history-row history-row-editing">
        <div className="history-info">
          <span className="history-date">{formattedDate}</span>
          <span className="history-name">{materialName}</span>
          <input
            type="number"
            min={1}
            value={repetitions}
            onChange={(e) => setRepetitions(Number(e.target.value))}
            className="history-reps-input"
          />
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
    <li className="card history-row">
      <div className="history-info">
        <span className="history-date">{formattedDate}</span>
        <span className="history-name">{materialName}</span>
        <span className="history-reps">{session.repetitions}回</span>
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
