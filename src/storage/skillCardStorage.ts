import type { SkillCard } from '../domain/skillCardTypes';
import { removeFavorite } from './favoritesStorage';
import { readList, upsertById, writeList } from './listStore';

const STORAGE_KEY = 'coping_deck_skill_cards';

export function getCards(): SkillCard[] {
  return readList<SkillCard>(STORAGE_KEY);
}

export function saveCards(cards: SkillCard[]): void {
  writeList(STORAGE_KEY, cards);
}

export function saveCard(card: SkillCard): void {
  upsertById(STORAGE_KEY, card, c => c.id);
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
