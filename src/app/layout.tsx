import type { Metadata, Viewport } from "next";
import { AppHeader } from "@/components/layouts/AppHeader";
import { MountainAccent } from "@/components/layouts/MountainAccent";
import { AriaRouterProvider } from "@/components/providers/AriaRouterProvider";
import { PageTransition } from "@/components/transitions/PageTransition";
import { APP_COLORS, APP_THEME_STYLE } from "@/config/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "MauFin",
  description:
    "山の検索、登山計画の作成、登山記録の管理を行うWebアプリケーション",
  applicationName: "MauFin",
};

export const viewport: Viewport = {
  themeColor: APP_COLORS.brand,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="min-h-full bg-brand" style={APP_THEME_STYLE}>
      {/*
        背景色は html だけが持つ。body や各画面の main が塗ると、本文の後ろに敷く
        山のあしらい（MountainAccent）が隠れてしまう。
      */}
      <body className="min-h-full">
        <AriaRouterProvider>
          <AppHeader />
          <MountainAccent />
          <PageTransition>{children}</PageTransition>
        </AriaRouterProvider>
      </body>
    </html>
  );
}
