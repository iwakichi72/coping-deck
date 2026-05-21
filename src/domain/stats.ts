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

export function computeCardStatsMap(logs: SkillUsageLog[]): Map<string, CardStats> {
  const aggregates = new Map<string, { count: number; totalEff: number }>();
  for (const log of logs) {
    const existing = aggregates.get(log.cardId) ?? { count: 0, totalEff: 0 };
    aggregates.set(log.cardId, {
      count: existing.count + 1,
      totalEff: existing.totalEff + log.effectiveness,
    });
  }
  const map = new Map<string, CardStats>();
  for (const [cardId, agg] of aggregates) {
    map.set(cardId, {
      cardId,
      useCount: agg.count,
      avgEffectiveness: agg.count > 0 ? agg.totalEff / agg.count : 0,
    });
  }
  return map;
}

export function computeHomeStats(cards: SkillCard[], logs: SkillUsageLog[]): HomeStats {
  const cardStats = Array.from(computeCardStatsMap(logs).values());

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
