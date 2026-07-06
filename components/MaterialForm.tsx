"use client";

import { useState } from "react";

type Props = {
  onAdd: (name: string) => void;
};

/** 新規教材登録フォーム（名前のみで自由登録）。 */
export default function MaterialForm({ onAdd }: Props) {
  const [name, setName] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
  }

  return (
    <form className="material-form card" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="material-name">教材名</label>
        <input
          id="material-name"
          type="text"
          value={name}
          placeholder="例: ラジオ英会話 7/6 / 好きな洋楽"
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary">
        教材を登録
      </button>
    </form>
  );
}
