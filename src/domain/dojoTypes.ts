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
  acceptedName: string;
  enemyType: EnemyType;
  theme: string;
  defenseStory: string;
  attackLines: string[];
  triggeredEmotions: string[];
  recommendedSkillCardIds: string[];
  scenarioTags: string[];
  silhouetteEmoji: string;
  revealedEmoji: string;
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

export interface DiscoveredResonance {
  resonance: CardResonance;
  firstAt: string;
  hitCount: number;
}

export interface DexEntry {
  enemyId: string;
  firstEncounteredAt: string;
  lastEncounteredAt: string;
  encounterCount: number;
  acceptCount: number;
  isAccepted: boolean;
  playerInsights: string[];
  effectiveCardIds: string[];
  realWorldQuestsCompleted: string[];
  /** 「使ってから分かる」を実装するための per-card 発見記録（v10+） */
  discoveredResonance?: Record<string, DiscoveredResonance>;
}
