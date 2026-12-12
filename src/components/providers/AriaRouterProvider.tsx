"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { RouterProvider } from "react-aria-components";
import { pageTransitionType } from "@/config/transitions";

type AppRouterPushOptions = NonNullable<
  Parameters<ReturnType<typeof useRouter>["push"]>[1]
>;

declare module "react-aria-components" {
  interface RouterConfig {
    routerOptions: AppRouterPushOptions;
  }
}

type AriaRouterProviderProps = {
  children: ReactNode;
};

/** リンク先のパス部分。検索条件やハッシュは画面の階層に関係しない。 */
function toPathname(href: string): string {
  return new URL(href, window.location.origin).pathname;
}

/**
 * react-aria のリンクをNext.jsのクライアント遷移へつなぐ。
 * 遷移のたびに、画面の階層から決めた種類を付け、進む・戻るの向きでアニメーションさせる。
 */
export function AriaRouterProvider({ children }: AriaRouterProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <RouterProvider
      navigate={(href, routerOptions) =>
        router.push(href, {
          ...routerOptions,
          transitionTypes: routerOptions?.transitionTypes ?? [
            pageTransitionType(pathname, toPathname(href)),
          ],
        })
      }
    >
      {children}
    </RouterProvider>
  );
}
