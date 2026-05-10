import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SafetyNotice } from '../components/SafetyNotice';
import { getCards, saveCards } from '../storage/skillCardStorage';
import { getLogs } from '../storage/usageLogStorage';
import { computeHomeStats } from '../domain/stats';
import type { HomeStats } from '../domain/stats';
import type { SkillCard } from '../domain/skillCardTypes';
import { presetSkillCards } from '../data/presetSkillCards';
import { CardBadge } from '../components/CardBadge';
import { presetEnemies } from '../data/presetEnemies';
import { getDexEntries, saveDexEntry } from '../storage/arenaStorage';
import type { DexEntry } from '../domain/arenaTypes';
import { initUnlocks } from '../storage/unlockStorage';

const VERSION_KEY = 'coping_deck_version';
const CURRENT_VERSION = '2';

function runMigration(): void {
  const stored = localStorage.getItem(VERSION_KEY);
  if (stored !== CURRENT_VERSION) {
    localStorage.removeItem('coping_deck_skill_cards');
    localStorage.removeItem('coping_deck_usage_logs');
    localStorage.removeItem('coping_deck_battle_sessions');
    localStorage.removeItem('coping_deck_dex_entries');
    localStorage.removeItem('coping_deck_unlocked_cards');
    localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
  }
}

export function HomePage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<HomeStats | null>(null);
  const [cards, setCards] = useState<SkillCard[]>([]);

  useEffect(() => {
    // Version migration: clear stale data if needed
    runMigration();

    // Ensure starter cards are unlocked
    initUnlocks();

    // Seed with presets if localStorage is empty
    const existing = getCards();
    if (existing.length === 0) {
      saveCards(presetSkillCards);
      setCards(presetSkillCards);
    } else {
      setCards(existing);
    }

    // Seed empty dex entry stubs for all 6 enemies if none exist
    const existingDex = getDexEntries();
    if (existingDex.length === 0) {
      const now = new Date().toISOString();
      presetEnemies.forEach(enemy => {
        const stub: DexEntry = {
          enemyId: enemy.id,
          firstEncounteredAt: now,
          lastEncounteredAt: now,
          encounterCount: 0,
          befriendCount: 0,
          isBefriended: false,
          playerInsights: [],
          effectiveCardIds: [],
          realWorldQuestsCompleted: [],
        };
        saveDexEntry(stub);
      });
    }

    const logs = getLogs();
    const allCards = getCards();
    setStats(computeHomeStats(allCards, logs));
  }, []);

  const topCardDetails = (stats?.topCards ?? []).map(tc => ({
    stat: tc,
    card: cards.find(c => c.id === tc.cardId),
  })).filter(x => x.card !== undefined);

  const logs = getLogs();
  const recentLogs = [...logs]
    .sort((a, b) => new Date(b.usedAt).getTime() - new Date(a.usedAt).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        {/* Title */}
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold text-zinc-100 tracking-tight">🃏 Coping Deck</h1>
          <p className="text-zinc-500 text-sm">CBT・DBT・ACT・行動活性化 スキルカード</p>
        </div>

        <SafetyNotice />

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-zinc-100">{stats.totalCards}</div>
              <div className="text-xs text-zinc-500 mt-0.5">カード数</div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-zinc-100">{stats.totalLogs}</div>
              <div className="text-xs text-zinc-500 mt-0.5">使用回数</div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-zinc-100">
                {stats.totalLogs > 0 ? stats.avgEffectiveness.toFixed(1) : '-'}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">平均効果</div>
            </div>
          </div>
        )}

        {/* Top Cards */}
        {topCardDetails.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-zinc-400 mb-3">効果の高いカード</h2>
            <div className="space-y-2">
              {topCardDetails.map(({ stat, card }) => (
                card && (
                  <button
                    key={stat.cardId}
                    onClick={() => navigate(`/card/${card.id}`)}
                    className="w-full flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 hover:border-zinc-600 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <CardBadge therapyType={card.therapyType} />
                      <span className="text-zinc-200 text-sm font-medium">{card.title}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-zinc-400">
                        効果 {stat.avgEffectiveness.toFixed(1)}
                      </div>
                      <div className="text-xs text-zinc-600">{stat.useCount}回</div>
                    </div>
                  </button>
                )
              ))}
            </div>
          </div>
        )}

        {/* Recent Logs */}
        {recentLogs.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-zinc-400 mb-3">最近の記録</h2>
            <div className="space-y-2">
              {recentLogs.map(log => {
                const card = cards.find(c => c.id === log.cardId);
                return (
                  <div
                    key={log.id}
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-zinc-200 text-sm font-medium">
                        {card?.title ?? '不明なカード'}
                      </span>
                      <span className="text-xs text-zinc-600">
                        {new Date(log.usedAt).toLocaleDateString('ja-JP')}
                      </span>
                    </div>
                    <div className="flex gap-3 text-xs text-zinc-500">
                      <span>効果: {log.effectiveness}/5</span>
                      <span>気分 {log.moodBefore}→{log.moodAfter}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Nav */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/library')}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-4 text-left transition-colors"
          >
            <div className="text-xl mb-1">📚</div>
            <div className="text-zinc-200 font-semibold text-sm">ライブラリ</div>
            <div className="text-zinc-500 text-xs">カードを探す</div>
          </button>
          <button
            onClick={() => navigate('/generator')}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-4 text-left transition-colors"
          >
            <div className="text-xl mb-1">✨</div>
            <div className="text-zinc-200 font-semibold text-sm">カード生成</div>
            <div className="text-zinc-500 text-xs">新しいカードを作る</div>
          </button>
        </div>
      </div>
    </div>
  );
}
