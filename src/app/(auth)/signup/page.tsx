import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/forms/SignUpForm";
import { AppLink } from "@/components/ui/AppLink";
import { isSignUpEnabled } from "@/config/features";
import { APP_ROUTES } from "@/config/navigation";

export const metadata: Metadata = {
  title: "新規登録 | MauFin",
  description: "MauFinのアカウントを新規に作成します",
};

// 環境変数をリクエスト時に評価するため、ビルド時の静的化を避ける。
export const dynamic = "force-dynamic";

export default function SignUpPage() {
  if (!isSignUpEnabled()) {
    redirect(APP_ROUTES.login);
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-content-inverse">新規登録</h1>
        <p className="text-sm text-content-inverse/80">
          登録後、ログイン画面から改めてログインしてください。
        </p>
      </header>

      <SignUpForm />

      <p className="text-sm text-content-inverse/80">
        既にアカウントをお持ちの場合は{" "}
        <AppLink
          href={APP_ROUTES.login}
          icon="login"
          className="font-bold text-content-inverse underline underline-offset-4 data-[hovered]:text-content-inverse/80"
        >
          ログイン
        </AppLink>
      </p>
    </div>
  );
}
