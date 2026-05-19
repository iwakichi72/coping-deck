import type { RealWorldQuest, QuestStatus } from '../domain/questTypes';

const STORAGE_KEY = 'coping_deck_quests';

export function getQuests(): RealWorldQuest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RealWorldQuest[];
  } catch {
    return [];
  }
}

function saveAll(quests: RealWorldQuest[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quests));
}

export function saveQuest(quest: RealWorldQuest): void {
  const quests = getQuests();
  const idx = quests.findIndex(q => q.id === quest.id);
  if (idx >= 0) {
    quests[idx] = quest;
  } else {
    quests.push(quest);
  }
  saveAll(quests);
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
  saveAll(quests);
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
