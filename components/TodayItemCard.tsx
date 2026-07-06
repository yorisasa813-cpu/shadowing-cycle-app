"use client";

import { useState } from "react";
import type { TodayItem } from "@/lib/selectors";
import { statusLabel } from "@/lib/selectors";

type Props = {
  item: TodayItem;
  onRecord: (repetitions: number) => void;
};

const DEFAULT_REPS = 3;

/** 今日やる教材の1行。反復回数をステッパーで入力して記録する。 */
export default function TodayItemCard({ item, onRecord }: Props) {
  const [reps, setReps] = useState(DEFAULT_REPS);
  const { material, status } = item;
  const isReview = status.kind === "review";

  return (
    <li className="card">
      <div className="card-main">
        <h3 className="card-title">
          {material.name}
          <span className={isReview ? "badge badge-review" : "badge badge-cycle"}>
            {statusLabel(status)}
          </span>
        </h3>
      </div>
      <div className="record-control">
        <div className="stepper" aria-label="反復回数">
          <button
            type="button"
            className="btn stepper-btn"
            onClick={() => setReps((r) => Math.max(1, r - 1))}
            aria-label="回数を減らす"
          >
            −
          </button>
          <span className="stepper-value">{reps}回</span>
          <button
            type="button"
            className="btn stepper-btn"
            onClick={() => setReps((r) => r + 1)}
            aria-label="回数を増やす"
          >
            ＋
          </button>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            onRecord(reps);
            setReps(DEFAULT_REPS);
          }}
        >
          記録する
        </button>
      </div>
    </li>
  );
}
