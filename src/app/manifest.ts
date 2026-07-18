import type { MetadataRoute } from "next";
import { APP_COLORS } from "@/config/theme";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MauFin",
    short_name: "MauFin",
    description:
      "山の検索、登山計画の作成、登山記録の管理を行うWebアプリケーション",
    lang: "ja",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: APP_COLORS.brand,
    theme_color: APP_COLORS.brand,
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
