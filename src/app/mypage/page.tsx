import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MyPageLists } from "@/components/mypage/MyPageLists";
import { AppButton } from "@/components/ui/AppButton";
import { DEFAULT_MYPAGE_TAB, isMyPageTab } from "@/config/mypage";
import { APP_ROUTES, MYPAGE_TAB_PARAM } from "@/config/navigation";
import { signOutAction } from "@/lib/auth/actions";
import { getAuthenticatedUser } from "@/lib/auth/session";
import {
  readSearchParam,
  type SearchParamsInput,
} from "@/lib/mountains/criteria";

export const metadata: Metadata = {
  title: "マイページ | MauFin",
  description:
    "登山候補・登山計画・登山記録の一覧と、アカウント情報を確認します",
};

type MyPageProps = {
  /** 開く一覧。登録を終えた画面から、登録したものが並ぶ一覧へ直接案内するために使う。 */
  searchParams: Promise<SearchParamsInput>;
};

export default async function MyPage({ searchParams }: MyPageProps) {
  const [user, params] = await Promise.all([
    getAuthenticatedUser(),
    searchParams,
  ]);

  // 未ログインは proxy.ts で退避させているが、
  // matcher の変更で保護が外れても情報が漏れないようここでも確認する。
  if (user === null) {
    redirect(APP_ROUTES.login);
  }

  const tab = readSearchParam(params, MYPAGE_TAB_PARAM);

  return (
    <main className="min-h-dvh w-full px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <h1 className="text-2xl font-bold">マイページ</h1>

        {/* 知らない値で開かれても空の画面にしないよう、既定の一覧へ寄せる。 */}
        <MyPageLists initialTab={isMyPageTab(tab) ? tab : DEFAULT_MYPAGE_TAB} />

        <section
          className="flex flex-col gap-4 border-ui border-content-inverse/20 bg-surface-inverse/65 p-6"
          aria-labelledby="account-heading"
        >
          <h2 id="account-heading" className="text-lg font-bold">
            アカウント情報
          </h2>

          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex flex-col gap-0.5">
              <dt className="text-content-inverse/70">ユーザID</dt>
              <dd className="font-medium">{user.userName ?? "未設定"}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-content-inverse/70">メールアドレス</dt>
              <dd className="font-medium break-all">
                {user.email ?? "未設定"}
              </dd>
            </div>
          </dl>

          <form action={signOutAction} className="mt-2">
            <AppButton type="submit" variant="secondary" icon="logout">
              ログアウト
            </AppButton>
          </form>
        </section>
      </div>
    </main>
  );
}
