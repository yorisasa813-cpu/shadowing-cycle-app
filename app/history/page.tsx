"use client";

import { useStore } from "@/lib/useStore";
import {
  groupSessionsByMaterial,
  materialNameOf,
  monthlySummaries,
} from "@/lib/selectors";
import HistoryRow from "@/components/HistoryRow";
import MonthCalendar from "@/components/MonthCalendar";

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
  const { materials, sessions, hydrated, updateSession, deleteSession } = useStore();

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
            <MonthCalendar month={m.month} sessions={m.sessions} />
            {groupSessionsByMaterial(m.sessions).map((g) => (
              <div key={g.materialId} className="material-group">
                <h3 className="material-group-head">
                  {materialNameOf(materials, g.materialId)}
                  <span className="material-group-stats">
                    練習{g.practiceDayCount}日 ・ 合計{g.totalRepetitions}回
                  </span>
                </h3>
                <ul className="card-list">
                  {g.sessions.map((s) => (
                    <HistoryRow
                      key={`${s.date}-${s.materialId}`}
                      session={s}
                      materialName={materialNameOf(materials, g.materialId)}
                      formattedDate={formatDay(s.date)}
                      onUpdate={(repetitions) =>
                        updateSession(s.date, s.materialId, repetitions)
                      }
                      onDelete={() => deleteSession(s.date, s.materialId)}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))
      )}
    </section>
  );
}
