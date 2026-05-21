import type { BattleSession, DexEntry } from '../domain/dojoTypes';
import { readList, upsertById } from './listStore';

const SESSIONS_KEY = 'coping_deck_battle_sessions';
const DEX_KEY = 'coping_deck_dex_entries';

export function getSessions(): BattleSession[] {
  return readList<BattleSession>(SESSIONS_KEY);
}

export function saveSession(session: BattleSession): void {
  upsertById(SESSIONS_KEY, session, s => s.id);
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
  return readList<DexEntry>(DEX_KEY);
}

export function getDexEntry(enemyId: string): DexEntry | undefined {
  return getDexEntries().find(e => e.enemyId === enemyId);
}

export function saveDexEntry(entry: DexEntry): void {
  upsertById(DEX_KEY, entry, e => e.enemyId);
}
