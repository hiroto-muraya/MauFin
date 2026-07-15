import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MauFin",
  description:
    "山の検索、登山計画の作成、登山記録の管理を行うWebアプリケーション",
  applicationName: "MauFin",
};

export const viewport: Viewport = {
  themeColor: "#00710F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
