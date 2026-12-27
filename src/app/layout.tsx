import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "旅の予定表メーカー",
  description: "1泊2日の旅の時間の流れを立てる予定表",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
