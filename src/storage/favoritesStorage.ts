import { readList, writeList } from './listStore';

const STORAGE_KEY = 'coping_deck_favorites';

export function getFavoriteIds(): string[] {
  return readList<string>(STORAGE_KEY);
}

export function isFavorite(cardId: string): boolean {
  return getFavoriteIds().includes(cardId);
}

export function toggleFavorite(cardId: string): boolean {
  const current = getFavoriteIds();
  const idx = current.indexOf(cardId);
  if (idx >= 0) {
    current.splice(idx, 1);
    writeList(STORAGE_KEY, current);
    return false;
  }
  current.push(cardId);
  writeList(STORAGE_KEY, current);
  return true;
}

// カード削除時など、外部からお気に入りエントリを除去するヘルパー
export function removeFavorite(cardId: string): void {
  const current = getFavoriteIds().filter(id => id !== cardId);
  writeList(STORAGE_KEY, current);
}
