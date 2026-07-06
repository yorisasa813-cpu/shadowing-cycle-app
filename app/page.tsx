"use client";

import Link from "next/link";
import { useStore } from "@/lib/useStore";
import { monthSummaryOf, todayKey, toMonthKey, todaysItems } from "@/lib/selectors";
import TodayItemCard from "@/components/TodayItemCard";

export default function HomePage() {
  const { materials, sessions, hydrated, recordSession } = useStore();

  // localStorage 読み込み前は描画を確定させない（ハイドレーション不整合を避ける）
  if (!hydrated) {
    return <p className="muted">読み込み中…</p>;
  }

  if (materials.length === 0 && sessions.length === 0) {
    return (
      <section>
        <h1>今日やる教材</h1>
        <p className="muted">
          まだ教材が登録されていません。
          <br />
          <Link href="/materials">教材管理</Link>から最初の教材を登録しましょう。
        </p>
      </section>
    );
  }

  const today = todaysItems(materials, sessions);
  const thisMonth = monthSummaryOf(sessions, toMonthKey(todayKey()));

  return (
    <section>
      <h1>今日やる教材</h1>
      {today.length === 0 ? (
        <p className="muted">今日やる教材はありません 🎉 おつかれさまでした！</p>
      ) : (
        <ul className="card-list">
          {today.map((item) => (
            <TodayItemCard
              key={item.material.id}
              item={item}
              onRecord={(reps) => recordSession(item.material.id, reps)}
            />
          ))}
        </ul>
      )}

      <h2>今月の積み上げ</h2>
      <div className="card summary-card">
        <div className="summary-item">
          <span className="summary-value">{thisMonth.practiceDayCount}</span>
          <span className="summary-label">練習した日</span>
        </div>
        <div className="summary-item">
          <span className="summary-value">{thisMonth.totalRepetitions}</span>
          <span className="summary-label">反復回数の合計</span>
        </div>
        <Link href="/history" className="summary-link">
          過去の月を見る →
        </Link>
      </div>
    </section>
  );
}
