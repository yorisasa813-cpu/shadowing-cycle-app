"use client";

import { useStore } from "@/lib/useStore";
import { materialNameOf, monthlySummaries } from "@/lib/selectors";

/** 月キー "YYYY-MM" → "YYYY年M月"。 */
function formatMonth(month: string): string {
  const [y, m] = month.split("-");
  return `${y}年${Number(m)}月`;
}

/** 日付キー "YYYY-MM-DD" → "M/D"。 */
function formatDay(dateKey: string): string {
  const [, m, d] = dateKey.split("-");
  return `${Number(m)}/${Number(d)}`;
}

export default function HistoryPage() {
  const { materials, sessions, hydrated } = useStore();

  if (!hydrated) {
    return <p className="muted">読み込み中…</p>;
  }

  const months = monthlySummaries(sessions);

  return (
    <section>
      <h1>月別履歴</h1>
      {months.length === 0 ? (
        <p className="muted">まだ練習記録がありません。</p>
      ) : (
        months.map((m) => (
          <div key={m.month} className="month-block">
            <h2>
              {formatMonth(m.month)}
              <span className="month-stats">
                練習{m.practiceDayCount}日 ・ 合計{m.totalRepetitions}回
              </span>
            </h2>
            <ul className="card-list">
              {m.sessions.map((s) => (
                <li key={`${s.date}-${s.materialId}`} className="card history-row">
                  <span className="history-date">{formatDay(s.date)}</span>
                  <span className="history-name">
                    {materialNameOf(materials, s.materialId)}
                  </span>
                  <span className="history-reps">{s.repetitions}回</span>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
