import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const srcPath = fileURLToPath(new URL("./src", import.meta.url));

/** `@/` のパスエイリアスをtsconfigと揃える。 */
const alias = { "@": srcPath };

export default defineConfig({
  test: {
    projects: [
      {
        // 純粋なロジックとサーバー側の処理。DOMを必要としないため node で動かす。
        resolve: { alias },
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        // クライアントコンポーネント。
        // レイアウトや位置計算はjsdomでは再現できないため、そこはE2Eの担当とする。
        plugins: [react()],
        resolve: { alias },
        test: {
          name: "component",
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
    ],
  },
});
