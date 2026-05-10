export interface ScoreSet {
  mood: number;
  anxiety: number;
  avoidance: number;
}

export interface SkillUsageLog {
  id: string;
  cardId: string;
  usedAt: string;
  moodBefore: number;
  moodAfter: number;
  anxietyBefore: number;
  anxietyAfter: number;
  avoidanceBefore: number;
  avoidanceAfter: number;
  effectiveness: number;
  ease: number;
  workText: string;
  note: string;
  optionalScenarioTag?: string;
}
