/**
 * localStorage 配列の読み書きを束ねるヘルパ。
 * 6 つのストレージモジュールで重複していた try/JSON.parse → write を共通化。
 */
export function readList<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

export function writeList<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

/**
 * id で upsert（既存なら置き換え、無ければ末尾に追加）。
 */
export function upsertById<T>(
  key: string,
  item: T,
  idOf: (item: T) => string,
): void {
  const items = readList<T>(key);
  const idx = items.findIndex(existing => idOf(existing) === idOf(item));
  if (idx >= 0) {
    items[idx] = item;
  } else {
    items.push(item);
  }
  writeList(key, items);
}
