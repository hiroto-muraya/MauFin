/** 文字の入力欄の値を読む。未送信やファイルの場合は空文字に寄せる。 */
export function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** 空文字をnullへ寄せる。APIは未入力をnullで受け取る。 */
export function toNullable(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}
