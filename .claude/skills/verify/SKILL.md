---
name: verify
description: このアプリ（Next.js + localStorage、クライアントのみ）の起動と動作検証の手順
---

# 検証手順

## 起動
- `npm run dev` → http://localhost:3000 （バックグラウンド起動推奨）
- 本番確認は `npm run build`（Vercel デプロイの必須条件）

## 駆動方法
- クライアントサイド + localStorage のため curl では検証不可。ブラウザ自動化が必要。
- Playwright はブラウザダウンロード不要の `playwright-core` + `channel: "msedge"` で起動できる（Edge は `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`）。
- モバイルファースト前提: viewport は 390x844 で確認する。

## 検証すべきフロー
1. /materials で教材登録 → / の「今日やる」に「1日目」バッジで出る
2. ステッパーで回数を選び「記録する」→ リストから消え、今月サマリーが増える
3. /history に月別で記録が出る
4. 復習候補ロジック: localStorage キー `shadowing-cycle-v1` に日付を操作した
   `{ materials, sessions }` を注入して確認（3練習日でサイクル完了、完了日+7/+21日で復習候補）

## 注意
- 日付キーはローカルタイムの "YYYY-MM-DD"。テストデータ生成もローカルタイムで。
- 教材削除ダイアログは window.confirm（Playwright では dialog ハンドラで accept）。
