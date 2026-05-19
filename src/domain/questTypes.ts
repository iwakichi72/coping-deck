export type QuestStatus = 'pending' | 'done' | 'skipped';

export interface RealWorldQuest {
  id: string;
  text: string;
  enemyId: string;
  scenarioId: string;
  battleSessionId: string;
  createdAt: string;
  status: QuestStatus;
  completedAt?: string;
  note?: string;
}
