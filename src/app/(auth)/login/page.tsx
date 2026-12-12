import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/LoginForm";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { isSignUpEnabled } from "@/config/features";
import { APP_ROUTES } from "@/config/navigation";
import { toLoginNotice } from "@/lib/auth/messages";

export const metadata: Metadata = {
  title: "ログイン | MauFin",
  description: "MauFinにログインして登山計画と登山記録を管理します",
};

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { status } = await searchParams;
  const notice = toLoginNotice(typeof status === "string" ? status : undefined);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-content-inverse">ログイン</h1>
        <p className="text-sm text-content-inverse/80">
          登録済みのログインIDとパスワードを入力してください。
        </p>
      </header>

      {notice ? <AppAlert tone={notice.tone}>{notice.message}</AppAlert> : null}

      <LoginForm />

      {isSignUpEnabled() ? (
        <p className="text-sm text-content-inverse/80">
          アカウントをお持ちでない場合は{" "}
          <AppLink
            href={APP_ROUTES.signUp}
            icon="userAdd"
            className="font-bold text-content-inverse underline underline-offset-4 data-[hovered]:text-content-inverse/80"
          >
            新規登録
          </AppLink>
        </p>
      ) : null}
    </div>
  );
}
