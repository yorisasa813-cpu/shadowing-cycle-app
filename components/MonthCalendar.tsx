import type { Session } from "@/lib/types";
import { todayKey } from "@/lib/selectors";

type Props = {
  month: string; // "YYYY-MM"
  sessions: Session[]; // その月のセッション
};

const WEEKDAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"];

/** 月キー "YYYY-MM" とセッション一覧から、練習日ごとの合計反復回数を集計する。 */
function repsByDate(sessions: Session[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    map.set(s.date, (map.get(s.date) ?? 0) + s.repetitions);
  }
  return map;
}

/** その日の合計反復回数を、GitHubの草のような4段階の濃淡レベル（1〜4）に変換する。 */
function repsToLevel(reps: number): 1 | 2 | 3 | 4 {
  if (reps >= 10) return 4;
  if (reps >= 6) return 3;
  if (reps >= 3) return 2;
  return 1;
}

/** 月別履歴のカレンダー表示。練習した日を色付けして一目で分かるようにする。 */
export default function MonthCalendar({ month, sessions }: Props) {
  const [y, m] = month.split("-").map(Number);
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const reps = repsByDate(sessions);
  const today = todayKey();

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="calendar">
      <div className="calendar-weekdays">
        {WEEKDAY_LABELS.map((w) => (
          <span key={w} className="calendar-weekday">
            {w}
          </span>
        ))}
      </div>
      <div className="calendar-grid">
        {cells.map((day, i) => {
          if (day === null) {
            return <span key={`blank-${i}`} className="calendar-cell calendar-cell-blank" />;
          }
          const dateKey = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayReps = reps.get(dateKey);
          const practiced = dayReps !== undefined;
          const isToday = dateKey === today;
          const classNames = [
            "calendar-cell",
            practiced
              ? `calendar-cell-level${repsToLevel(dayReps)}`
              : "calendar-cell-unpracticed",
            isToday ? "calendar-cell-today" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <span
              key={dateKey}
              className={classNames}
              title={practiced ? `${dayReps}回` : undefined}
            >
              {day}
            </span>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span>少</span>
        <span className="calendar-legend-swatch calendar-cell-level1" />
        <span className="calendar-legend-swatch calendar-cell-level2" />
        <span className="calendar-legend-swatch calendar-cell-level3" />
        <span className="calendar-legend-swatch calendar-cell-level4" />
        <span>多</span>
      </div>
    </div>
  );
}
