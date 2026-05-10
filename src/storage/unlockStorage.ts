const UNLOCK_KEY = 'coping_deck_unlocked_cards';
const STARTER_IDS = ['preset-001', 'preset-005', 'preset-012'];

export function getUnlockedIds(): string[] {
  try {
    const raw = localStorage.getItem(UNLOCK_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function initUnlocks(): void {
  // Only initialize if key doesn't exist yet
  if (localStorage.getItem(UNLOCK_KEY) === null) {
    localStorage.setItem(UNLOCK_KEY, JSON.stringify(STARTER_IDS));
  }
}

export function unlockCards(ids: string[]): void {
  const current = new Set(getUnlockedIds());
  for (const id of ids) current.add(id);
  localStorage.setItem(UNLOCK_KEY, JSON.stringify(Array.from(current)));
}

export function isUnlocked(cardId: string): boolean {
  // Generator cards (non-preset) are always unlocked
  if (!cardId.startsWith('preset-')) return true;
  return getUnlockedIds().includes(cardId);
}

export function getStarterIds(): string[] {
  return STARTER_IDS;
}
