import type { RealWorldQuest, QuestStatus } from '../domain/questTypes';
import { readList, upsertById, writeList } from './listStore';

const STORAGE_KEY = 'coping_deck_quests';

export function getQuests(): RealWorldQuest[] {
  return readList<RealWorldQuest>(STORAGE_KEY);
}

export function saveQuest(quest: RealWorldQuest): void {
  upsertById(STORAGE_KEY, quest, q => q.id);
}

export function updateQuestStatus(
  id: string,
  status: QuestStatus,
  note?: string
): RealWorldQuest | undefined {
  const quests = getQuests();
  const idx = quests.findIndex(q => q.id === id);
  if (idx < 0) return undefined;

  const updated: RealWorldQuest = {
    ...quests[idx],
    status,
    completedAt: status === 'pending' ? undefined : new Date().toISOString(),
    note: note ?? quests[idx].note,
  };
  quests[idx] = updated;
  writeList(STORAGE_KEY, quests);
  return updated;
}

export function getPendingQuests(): RealWorldQuest[] {
  return getQuests()
    .filter(q => q.status === 'pending')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getQuestBySessionId(sessionId: string): RealWorldQuest | undefined {
  return getQuests().find(q => q.battleSessionId === sessionId);
}
