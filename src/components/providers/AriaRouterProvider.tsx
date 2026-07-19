"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { RouterProvider } from "react-aria-components";

type AriaRouterProviderProps = {
  children: ReactNode;
};

export function AriaRouterProvider({ children }: AriaRouterProviderProps) {
  const router = useRouter();

  return (
    <RouterProvider navigate={(href) => router.push(href)}>
      {children}
    </RouterProvider>
  );
}
