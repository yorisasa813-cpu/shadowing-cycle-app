"use client";

import { useStore } from "@/lib/useStore";
import MaterialForm from "@/components/MaterialForm";
import MaterialListItem from "@/components/MaterialListItem";

export default function MaterialsPage() {
  const {
    materials,
    sessions,
    hydrated,
    addMaterial,
    updateMaterial,
    deleteMaterial,
  } = useStore();

  return (
    <section>
      <h1>教材管理</h1>

      <MaterialForm onAdd={addMaterial} />

      <h2>登録済み教材</h2>
      {!hydrated ? (
        <p className="muted">読み込み中…</p>
      ) : materials.length === 0 ? (
        <p className="muted">まだ教材がありません。上のフォームから登録してください。</p>
      ) : (
        <ul className="card-list">
          {materials.map((material) => (
            <MaterialListItem
              key={material.id}
              material={material}
              sessions={sessions}
              onUpdate={(name) => updateMaterial(material.id, name)}
              onDelete={() => deleteMaterial(material.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
