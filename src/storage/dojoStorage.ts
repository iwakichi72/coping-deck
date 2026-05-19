import type { BattleSession, DexEntry } from '../domain/dojoTypes';

const SESSIONS_KEY = 'coping_deck_battle_sessions';
const DEX_KEY = 'coping_deck_dex_entries';

export function getSessions(): BattleSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as BattleSession[];
  } catch {
    return [];
  }
}

export function saveSession(session: BattleSession): void {
  const sessions = getSessions();
  const index = sessions.findIndex(s => s.id === session.id);
  if (index >= 0) {
    sessions[index] = session;
  } else {
    sessions.push(session);
  }
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getSessionById(id: string): BattleSession | undefined {
  return getSessions().find(s => s.id === id);
}

export function getSessionsForEnemy(enemyId: string): BattleSession[] {
  return getSessions()
    .filter(s => s.enemyId === enemyId && s.completedAt !== undefined)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
}

export function getDexEntries(): DexEntry[] {
  try {
    const raw = localStorage.getItem(DEX_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as DexEntry[];
  } catch {
    return [];
  }
}

export function getDexEntry(enemyId: string): DexEntry | undefined {
  return getDexEntries().find(e => e.enemyId === enemyId);
}

export function saveDexEntry(entry: DexEntry): void {
  const entries = getDexEntries();
  const index = entries.findIndex(e => e.enemyId === entry.enemyId);
  if (index >= 0) {
    entries[index] = entry;
  } else {
    entries.push(entry);
  }
  localStorage.setItem(DEX_KEY, JSON.stringify(entries));
}
