import type { SkillCard } from './skillCardTypes';
import type { SkillUsageLog } from './usageLogTypes';

export interface CardStats {
  cardId: string;
  useCount: number;
  avgEffectiveness: number;
}

export interface HomeStats {
  totalCards: number;
  totalLogs: number;
  avgEffectiveness: number;
  topCards: CardStats[];
  recentLogs: SkillUsageLog[];
}

export function computeHomeStats(cards: SkillCard[], logs: SkillUsageLog[]): HomeStats {
  // Compute per-card stats
  const statsMap = new Map<string, { count: number; totalEff: number }>();

  for (const log of logs) {
    const existing = statsMap.get(log.cardId) ?? { count: 0, totalEff: 0 };
    statsMap.set(log.cardId, {
      count: existing.count + 1,
      totalEff: existing.totalEff + log.effectiveness,
    });
  }

  const cardStats: CardStats[] = Array.from(statsMap.entries()).map(([cardId, s]) => ({
    cardId,
    useCount: s.count,
    avgEffectiveness: s.count > 0 ? s.totalEff / s.count : 0,
  }));

  const topCards = [...cardStats]
    .sort((a, b) => b.avgEffectiveness - a.avgEffectiveness || b.useCount - a.useCount)
    .slice(0, 3);

  const totalEffSum = logs.reduce((sum, l) => sum + l.effectiveness, 0);
  const avgEffectiveness = logs.length > 0 ? totalEffSum / logs.length : 0;

  const recentLogs = [...logs]
    .sort((a, b) => new Date(b.usedAt).getTime() - new Date(a.usedAt).getTime())
    .slice(0, 3);

  return {
    totalCards: cards.length,
    totalLogs: logs.length,
    avgEffectiveness,
    topCards,
    recentLogs,
  };
}
