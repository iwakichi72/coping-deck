import type { SkillUsageLog } from '../domain/usageLogTypes';
import { readList, writeList } from './listStore';

const STORAGE_KEY = 'coping_deck_usage_logs';

export function getLogs(): SkillUsageLog[] {
  return readList<SkillUsageLog>(STORAGE_KEY);
}

export function saveLogs(logs: SkillUsageLog[]): void {
  writeList(STORAGE_KEY, logs);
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
