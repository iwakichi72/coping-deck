import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLogs, deleteLog } from '../storage/usageLogStorage';
import { getCards } from '../storage/skillCardStorage';
import { computeHomeStats } from '../domain/stats';
import type { HomeStats } from '../domain/stats';
import type { SkillUsageLog } from '../domain/usageLogTypes';
import type { SkillCard } from '../domain/skillCardTypes';
import { CardBadge } from '../components/CardBadge';
import { EmptyState } from '../components/EmptyState';

export function UsageLogPage() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<SkillUsageLog[]>([]);
  const [cards, setCards] = useState<SkillCard[]>([]);
  const [stats, setStats] = useState<HomeStats | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const allLogs = getLogs().sort(
      (a, b) => new Date(b.usedAt).getTime() - new Date(a.usedAt).getTime()
    );
    const allCards = getCards();
    setLogs(allLogs);
    setCards(allCards);
    setStats(computeHomeStats(allCards, allLogs));
  }, []);

  const handleDelete = (id: string) => {
    deleteLog(id);
    setLogs(prev => {
      const next = prev.filter(l => l.id !== id);
      setStats(computeHomeStats(cards, next));
      return next;
    });
  };

  const getCardTitle = (cardId: string): string => {
    return cards.find(c => c.id === cardId)?.title ?? '不明なカード';
  };

  const formatDate = (iso: string): string => {
    return new Date(iso).toLocaleString('ja-JP', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMoodDelta = (before: number, after: number): string => {
    const d = after - before;
    if (d > 0) return `+${d}`;
    return String(d);
  };

  const topCardDetails = (stats?.topCards ?? [])
    .map(tc => ({ stat: tc, card: cards.find(c => c.id === tc.cardId) }))
    .filter((x): x is { stat: typeof x.stat; card: SkillCard } => x.card !== undefined);

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">記録</h1>
          <p className="text-zinc-500 text-sm">カードの使用ログと、全体の振り返り</p>
        </div>

        {/* Stats */}
        {stats && stats.totalLogs > 0 && (
          <section className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
                <div className="text-xl font-bold text-zinc-100">{stats.totalCards}</div>
                <div className="text-xs text-zinc-500 mt-0.5">カード数</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
                <div className="text-xl font-bold text-zinc-100">{stats.totalLogs}</div>
                <div className="text-xs text-zinc-500 mt-0.5">使用回数</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
                <div className="text-xl font-bold text-zinc-100">
                  {stats.avgEffectiveness.toFixed(1)}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">平均効果</div>
              </div>
            </div>

            {topCardDetails.length > 0 && (
              <div>
                <h2 className="text-zinc-200 font-semibold text-sm mb-2">効果の高いカード</h2>
                <div className="space-y-2">
                  {topCardDetails.map(({ stat, card }) => (
                    <button
                      key={stat.cardId}
                      onClick={() => navigate(`/card/${card.id}`)}
                      className="w-full flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 hover:border-zinc-600 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CardBadge therapyType={card.therapyType} />
                        <span className="text-zinc-200 text-sm font-medium truncate">
                          {card.title}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs text-zinc-400">
                          効果 {stat.avgEffectiveness.toFixed(1)}
                        </div>
                        <div className="text-xs text-zinc-600">{stat.useCount}回</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Logs */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-zinc-200 font-semibold text-sm">使用ログ</h2>
            <span className="text-xs text-zinc-500">{logs.length}件</span>
          </div>

          {logs.length === 0 ? (
            <EmptyState
              title="まだログがありません"
              description="カードを使用すると、記録がここに表示されます"
              action={{ label: 'カードを見る', onClick: () => navigate('/library') }}
            />
          ) : (
            <div className="space-y-2">
              {logs.map(log => (
                <div
                  key={log.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                    className="w-full px-4 py-3 text-left hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-zinc-200 font-medium text-sm">
                          {getCardTitle(log.cardId)}
                        </p>
                        <p className="text-zinc-600 text-xs mt-0.5">{formatDate(log.usedAt)}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs text-zinc-400">
                          効果 {log.effectiveness}/5
                        </div>
                        <div className="text-xs text-zinc-500">
                          使いやすさ {log.ease}/5
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-zinc-500">
                      <span>気分: {log.moodBefore}→{log.moodAfter} ({getMoodDelta(log.moodBefore, log.moodAfter)})</span>
                      <span>不安: {log.anxietyBefore}→{log.anxietyAfter}</span>
                    </div>
                  </button>

                  {expandedId === log.id && (
                    <div className="border-t border-zinc-800 px-4 py-3 space-y-3">
                      {/* Scores comparison */}
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="bg-zinc-800 rounded-lg p-2 text-center">
                          <div className="text-zinc-500 mb-1">気分</div>
                          <div className="text-zinc-300">{log.moodBefore} → {log.moodAfter}</div>
                          <div className={`font-medium ${log.moodAfter > log.moodBefore ? 'text-green-400' : log.moodAfter < log.moodBefore ? 'text-red-400' : 'text-zinc-500'}`}>
                            {getMoodDelta(log.moodBefore, log.moodAfter)}
                          </div>
                        </div>
                        <div className="bg-zinc-800 rounded-lg p-2 text-center">
                          <div className="text-zinc-500 mb-1">不安</div>
                          <div className="text-zinc-300">{log.anxietyBefore} → {log.anxietyAfter}</div>
                          <div className={`font-medium ${log.anxietyAfter < log.anxietyBefore ? 'text-green-400' : log.anxietyAfter > log.anxietyBefore ? 'text-red-400' : 'text-zinc-500'}`}>
                            {getMoodDelta(log.anxietyBefore, log.anxietyAfter)}
                          </div>
                        </div>
                        <div className="bg-zinc-800 rounded-lg p-2 text-center">
                          <div className="text-zinc-500 mb-1">回避</div>
                          <div className="text-zinc-300">{log.avoidanceBefore} → {log.avoidanceAfter}</div>
                          <div className={`font-medium ${log.avoidanceAfter < log.avoidanceBefore ? 'text-green-400' : log.avoidanceAfter > log.avoidanceBefore ? 'text-red-400' : 'text-zinc-500'}`}>
                            {getMoodDelta(log.avoidanceBefore, log.avoidanceAfter)}
                          </div>
                        </div>
                      </div>

                      {log.workText && (
                        <div>
                          <p className="text-xs text-zinc-500 mb-1">ワーク記録</p>
                          <p className="text-zinc-400 text-sm whitespace-pre-wrap">{log.workText}</p>
                        </div>
                      )}

                      {log.note && (
                        <div>
                          <p className="text-xs text-zinc-500 mb-1">メモ</p>
                          <p className="text-zinc-400 text-sm whitespace-pre-wrap">{log.note}</p>
                        </div>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => navigate(`/card/${log.cardId}`)}
                          className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs transition-colors"
                        >
                          カードを見る
                        </button>
                        <button
                          onClick={() => handleDelete(log.id)}
                          className="py-2 px-3 text-zinc-600 hover:text-red-400 text-xs transition-colors"
                        >
                          削除
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
