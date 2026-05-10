export type EnemyType =
  | 'inner-critic'
  | 'avoidance'
  | 'impulse'
  | 'perfectionism'
  | 'rumination'
  | 'comparison';

export interface VirtualEnemy {
  id: string;
  name: string;
  befriendedName: string;
  enemyType: EnemyType;
  theme: string;
  defenseStory: string;
  attackLines: string[];
  triggeredEmotions: string[];
  recommendedSkillCardIds: string[];
  scenarioTags: string[];
  silhouetteEmoji: string;
  revealedEmoji: string;
  unlocksCardIds: string[];
}

export interface PracticeScenario {
  id: string;
  title: string;
  description: string;
  enemyId: string;
  targetEmotions: string[];
  difficulty: 1 | 2 | 3;
  realWorldQuestTemplate: string;
}

export type BattlePhase =
  | 'intro'
  | 'battle'
  | 'understanding'
  | 'acceptance'
  | 'complete';

export type CardResonance = 'strong' | 'steady' | 'low';

export interface BattleTurn {
  turnNumber: number;
  attackLine: string;
  cardId: string;
  cardTitle: string;
  workInput: string;
  narrativeText: string;
  resonance: CardResonance;
  influenceReduction: number;
  influenceBefore: number;
  influenceAfter: number;
}

export interface BattleSession {
  id: string;
  scenarioId: string;
  enemyId: string;
  startedAt: string;
  completedAt?: string;
  phase: BattlePhase;
  currentInfluence: number;
  maxInfluence: number;
  turns: BattleTurn[];
  playerInsight: string;
  accepted: boolean;
  realWorldQuest: string;
}

export interface DexEntry {
  enemyId: string;
  firstEncounteredAt: string;
  lastEncounteredAt: string;
  encounterCount: number;
  befriendCount: number;
  isBefriended: boolean;
  playerInsights: string[];
  effectiveCardIds: string[];
  realWorldQuestsCompleted: string[];
}
