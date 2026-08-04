import type { Material, Session } from "./types";

/** 基本サイクルの練習日数。 */
export const CYCLE_DAYS = 3;

/**
 * サイクル完了日から数えた復習候補の間隔（日）。固定間隔。
 * 復習1: +1日 / 復習2: +8日（1週間後） / 復習3: +22日（2週間後） / 復習4: +52日（1か月後）。
 */
export const REVIEW_OFFSETS = [1, 8, 22, 52] as const;

/** 今日のローカル日付キー "YYYY-MM-DD"。 */
export function todayKey(): string {
  return toDateKey(new Date());
}

/** Date を「YYYY-MM-DD」（ローカルタイム）に変換する。 */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** 日付キーに n 日足した日付キーを返す。 */
export function addDays(dateKey: string, n: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return toDateKey(new Date(y, m - 1, d + n));
}

/** 日付キー "YYYY-MM-DD" → 月キー "YYYY-MM"。 */
export function toMonthKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

/** 教材の練習日（重複なし・昇順）。日が空いてもカウントは進む（中断は失敗にならない）。 */
export function practiceDays(sessions: Session[], materialId: string): string[] {
  const days = new Set(
    sessions.filter((s) => s.materialId === materialId).map((s) => s.date),
  );
  return [...days].sort();
}

/**
 * 教材の現在状態。すべてセッション記録から導出する（保存しない）。
 * - unstarted: 未着手
 * - cycle: 3日サイクル進行中
 * - review: 復習候補（完了日+各オフセットを経過し、その復習をまだしていない）
 * - waiting: サイクル完了、次の復習日まで待ち
 * - graduated: 全復習完了
 */
export type MaterialStatus =
  | { kind: "unstarted" }
  | { kind: "cycle"; daysDone: number; practicedToday: boolean }
  | { kind: "review"; reviewNumber: number; dueDate: string }
  | { kind: "waiting"; nextReviewNumber: number; nextDueDate: string }
  | { kind: "graduated" };

export function statusOf(
  materialId: string,
  sessions: Session[],
  today: string = todayKey(),
): MaterialStatus {
  const days = practiceDays(sessions, materialId);

  if (days.length === 0) return { kind: "unstarted" };

  if (days.length < CYCLE_DAYS) {
    return {
      kind: "cycle",
      daysDone: days.length,
      practicedToday: days.includes(today),
    };
  }

  // サイクル完了日 = 3つ目の練習日。以降の練習日は復習として扱う。
  const completedOn = days[CYCLE_DAYS - 1];
  const reviewDays = days.slice(CYCLE_DAYS);

  for (let i = 0; i < REVIEW_OFFSETS.length; i++) {
    const due = addDays(completedOn, REVIEW_OFFSETS[i]);
    const done = reviewDays.some((d) => d >= due);
    if (!done) {
      const reviewNumber = i + 1;
      return today >= due
        ? { kind: "review", reviewNumber, dueDate: due }
        : { kind: "waiting", nextReviewNumber: reviewNumber, nextDueDate: due };
    }
  }
  return { kind: "graduated" };
}

export type TodayItem = {
  material: Material;
  status: MaterialStatus;
};

/**
 * 今日やる教材一覧:
 * 1. 復習候補（期日が来ている）
 * 2. サイクル進行中で今日まだ練習していない教材
 * 3. 未着手の教材
 * の順に並べる。今日すでに練習した教材・待機中・卒業済みは含めない。
 */
export function todaysItems(
  materials: Material[],
  sessions: Session[],
  today: string = todayKey(),
): TodayItem[] {
  const reviews: TodayItem[] = [];
  const cycles: TodayItem[] = [];
  const unstarted: TodayItem[] = [];

  for (const material of materials) {
    const status = statusOf(material.id, sessions, today);
    if (status.kind === "review") {
      reviews.push({ material, status });
    } else if (status.kind === "cycle" && !status.practicedToday) {
      cycles.push({ material, status });
    } else if (status.kind === "unstarted") {
      unstarted.push({ material, status });
    }
  }
  return [...reviews, ...cycles, ...unstarted];
}

/** 状態の表示ラベル。 */
export function statusLabel(status: MaterialStatus): string {
  switch (status.kind) {
    case "unstarted":
      return "1日目";
    case "cycle":
      return status.practicedToday
        ? `${status.daysDone}日目 完了`
        : `${status.daysDone + 1}日目`;
    case "review":
      return `復習${status.reviewNumber}回目（${
        REVIEW_OFFSETS[status.reviewNumber - 1]
      }日後）`;
    case "waiting":
      return `次の復習: ${status.nextDueDate}`;
    case "graduated":
      return "復習まで完了";
  }
}

/** 教材名の参照。教材が削除されていても過去の記録は表示できるようにする。 */
export function materialNameOf(materials: Material[], id: string): string {
  return materials.find((m) => m.id === id)?.name ?? "（削除された教材）";
}

export type MonthSummary = {
  month: string; // "YYYY-MM"
  practiceDayCount: number; // 練習した日数
  totalRepetitions: number; // 反復回数の合計
  sessions: Session[]; // 日付降順
};

/** 月ごとの積み上げサマリー（新しい月が先頭）。 */
export function monthlySummaries(sessions: Session[]): MonthSummary[] {
  const byMonth = new Map<string, Session[]>();
  for (const s of sessions) {
    const month = toMonthKey(s.date);
    const list = byMonth.get(month);
    if (list) {
      list.push(s);
    } else {
      byMonth.set(month, [s]);
    }
  }
  return [...byMonth.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([month, monthSessions]) => ({
      month,
      practiceDayCount: new Set(monthSessions.map((s) => s.date)).size,
      totalRepetitions: monthSessions.reduce((sum, s) => sum + s.repetitions, 0),
      sessions: [...monthSessions].sort((a, b) => (a.date < b.date ? 1 : -1)),
    }));
}

/** 指定した月のサマリー（記録が無ければ空のサマリー）。ホームの「今月の積み上げ」用。 */
export function monthSummaryOf(sessions: Session[], month: string): MonthSummary {
  return (
    monthlySummaries(sessions).find((m) => m.month === month) ?? {
      month,
      practiceDayCount: 0,
      totalRepetitions: 0,
      sessions: [],
    }
  );
}

export type MaterialMonthGroup = {
  materialId: string;
  practiceDayCount: number; // 練習した日数
  totalRepetitions: number; // 反復回数の合計
  sessions: Session[]; // 日付降順
};

/** セッションを教材ごとにまとめる。教材内は日付降順、グループは最終練習日の新しい順。履歴の見やすさ用。 */
export function groupSessionsByMaterial(sessions: Session[]): MaterialMonthGroup[] {
  const byMaterial = new Map<string, Session[]>();
  for (const s of sessions) {
    const list = byMaterial.get(s.materialId);
    if (list) {
      list.push(s);
    } else {
      byMaterial.set(s.materialId, [s]);
    }
  }
  return [...byMaterial.entries()]
    .map(([materialId, list]) => ({
      materialId,
      practiceDayCount: new Set(list.map((s) => s.date)).size,
      totalRepetitions: list.reduce((sum, s) => sum + s.repetitions, 0),
      sessions: [...list].sort((a, b) => (a.date < b.date ? 1 : -1)),
    }))
    .sort((a, b) => (a.sessions[0].date < b.sessions[0].date ? 1 : -1));
}
