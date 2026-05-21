export type TherapyType = 'CBT' | 'DBT' | 'ACT' | 'BehavioralActivation' | 'Mixed';

export type EmotionType = '不安' | '怒り' | '落ち込み' | '自責' | '焦り' | '回避' | '孤独' | '無気力';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export const THERAPY_TYPES: TherapyType[] = ['CBT', 'DBT', 'ACT', 'BehavioralActivation', 'Mixed'];

export const THERAPY_LABELS: Record<TherapyType, string> = {
  CBT: 'CBT',
  DBT: 'DBT',
  ACT: 'ACT',
  BehavioralActivation: '行動活性化',
  Mixed: 'Mixed',
};

export const EMOTIONS: EmotionType[] = [
  '不安', '怒り', '落ち込み', '自責', '焦り', '回避', '孤独', '無気力',
];

export const DIFFICULTIES: Difficulty[] = [1, 2, 3, 4, 5];

export interface FutureDojoHooks {
  recommendedEnemyTypes?: string[];
  usefulAgainst?: string[];
  expectedEffects?: string[];
  realWorldQuestHint?: string;
}

export interface SkillCard {
  id: string;
  title: string;
  therapyType: TherapyType;
  targetEmotions: EmotionType[];
  difficulty: Difficulty;
  scenarioTags: string[];
  description: string;
  whenToUse: string;
  steps: string[];
  userPrompt: string;
  example: string;
  caution: string;
  practiceHints: string[];
  quickResponses?: string[];
  futureDojoHooks: FutureDojoHooks;
  isPreset: boolean;
  createdAt: string;
  updatedAt: string;
}
