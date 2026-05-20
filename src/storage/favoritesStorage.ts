const STORAGE_KEY = 'coping_deck_favorites';

export function getFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

function saveAll(ids: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function isFavorite(cardId: string): boolean {
  return getFavoriteIds().includes(cardId);
}

export function toggleFavorite(cardId: string): boolean {
  const current = getFavoriteIds();
  const idx = current.indexOf(cardId);
  if (idx >= 0) {
    current.splice(idx, 1);
    saveAll(current);
    return false;
  }
  current.push(cardId);
  saveAll(current);
  return true;
}

// カード削除時など、外部からお気に入りエントリを除去するヘルパー
export function removeFavorite(cardId: string): void {
  const current = getFavoriteIds().filter(id => id !== cardId);
  saveAll(current);
}
