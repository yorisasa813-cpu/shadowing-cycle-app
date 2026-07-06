import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "シャドーイングサイクル",
  description:
    "3日サイクルのシャドーイング練習を記録し、積み上げを見返すアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <span className="logo">🎧 シャドーイング</span>
            <nav className="nav">
              <Link href="/">今日やる</Link>
              <Link href="/history">履歴</Link>
              <Link href="/materials">教材</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
