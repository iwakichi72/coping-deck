// 自由記述を埋めるための定型チップ。タップで textarea に挿入され、自由記述と併存する。

// カード使用後のメモ欄（UseCardPage rate step）
export const POST_USE_CHIPS: string[] = [
  '思ったよりよかった',
  '途中で止まりそうになった',
  '次もまた使う',
  '他のカードも試したい',
  '今はそこまで',
];

// 心道場の気づき欄（BattlePage understanding phase）
export const INSIGHT_CHIPS: string[] = [
  '声に名前がついた',
  'いつもこの場面で出てくると分かった',
  'ただの自動反応だった',
  '自分を守ろうとしていたのかもしれない',
  'まだよく分からない',
];

// textarea に追記するヘルパー。空なら置換、非空なら改行して追加。
// 同じチップが行として既に含まれていれば何もしない（dedup）。
export function appendChip(current: string, chip: string): string {
  const lines = current.split('\n').map(line => line.trim());
  if (lines.includes(chip)) return current;
  if (!current.trim()) return chip;
  if (current.endsWith('\n')) return `${current}${chip}`;
  return `${current}\n${chip}`;
}
