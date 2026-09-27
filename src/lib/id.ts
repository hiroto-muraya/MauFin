/**
 * URLに埋め込まれたIDを数値へ正規化する。
 *
 * `Number` は "0x10" や " 1 " や "1e3" も受け付けてしまい、URLと問い合わせる行が
 * 一致しなくなる。IDはbigintの連番なので、10進の整数表記だけを通す。
 */
export function parseSerialId(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
