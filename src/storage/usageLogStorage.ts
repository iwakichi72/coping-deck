import type { SkillUsageLog } from '../domain/usageLogTypes';

const STORAGE_KEY = 'coping_deck_usage_logs';

export function getLogs(): SkillUsageLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SkillUsageLog[];
  } catch {
    return [];
  }
}

export function saveLogs(logs: SkillUsageLog[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export function saveLog(log: SkillUsageLog): void {
  const logs = getLogs();
  logs.push(log);
  saveLogs(logs);
}

export function deleteLog(id: string): void {
  const logs = getLogs().filter(l => l.id !== id);
  saveLogs(logs);
}
