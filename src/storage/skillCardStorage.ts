import type { SkillCard } from '../domain/skillCardTypes';
import { removeFavorite } from './favoritesStorage';

const STORAGE_KEY = 'coping_deck_skill_cards';

export function getCards(): SkillCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SkillCard[];
  } catch {
    return [];
  }
}

export function saveCards(cards: SkillCard[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export function saveCard(card: SkillCard): void {
  const cards = getCards();
  const index = cards.findIndex(c => c.id === card.id);
  if (index >= 0) {
    cards[index] = card;
  } else {
    cards.push(card);
  }
  saveCards(cards);
}

export function deleteCard(id: string): void {
  const cards = getCards().filter(c => c.id !== id);
  saveCards(cards);
  // 関連するお気に入り登録も掃除（orphan 防止）
  removeFavorite(id);
}

export function getCardById(id: string): SkillCard | undefined {
  return getCards().find(c => c.id === id);
}
