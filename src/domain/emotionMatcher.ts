import type { SkillCard, EmotionType } from './skillCardTypes';

export function matchCardsForEmotion(
  emotion: EmotionType,
  cards: SkillCard[],
  limit = 3
): SkillCard[] {
  return cards
    .filter(card => card.targetEmotions.includes(emotion))
    .sort((a, b) => {
      if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
      return a.title.localeCompare(b.title, 'ja');
    })
    .slice(0, limit);
}
