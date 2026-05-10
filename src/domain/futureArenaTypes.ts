// Future Practice Arena types - NOT implemented in MVP
// These types are reserved for the future Practice Arena feature
// See docs/future-practice-arena.md for design details

export type EnemyType =
  | 'inner-critic'
  | 'avoidance-pull'
  | 'catastrophizer'
  | 'freeze-response'
  | 'emotional-flood'
  | 'rumination-loop';

export interface VirtualEnemy {
  id: string;
  name: string;
  enemyType: EnemyType;
  theme: string;
  level: 1 | 2 | 3;
  attackLines: string[];
  triggeredEmotions: string[];
  recommendedSkillCardIds: string[];
  scenarioTags: string[];
}

export type ScenarioType = 'workplace' | 'social' | 'family' | 'solo' | 'daily-routine';

export interface PracticeScenario {
  id: string;
  title: string;
  description: string;
  scenarioType: ScenarioType;
  enemyId: string;
  availableSkillCardIds: string[];
  targetEmotions: string[];
  difficulty: 1 | 2 | 3;
  realWorldQuestTemplate: string;
}

export interface RealWorldQuest {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  sourceScenarioId: string;
  sourceSkillCardId: string;
  completedAt?: string;
}
