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
  /** 影響力 66-100% のとき出る声。一番強気。 */
  attackLines: string[];
  /** 影響力 33-66% のとき出る声。揺らぎが入る。 */
  weakenedLines: string[];
  /** 影響力 0-33% のとき出る声。立ち止まり・小ささ。 */
  breakingLines: string[];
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
