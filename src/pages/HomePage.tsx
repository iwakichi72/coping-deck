import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SafetyNotice } from '../components/SafetyNotice';
import { CardBadge } from '../components/CardBadge';
import { getCards } from '../storage/skillCardStorage';
import { getLogs } from '../storage/usageLogStorage';
import { getPendingQuests, updateQuestStatus } from '../storage/questStorage';
import { matchCardsForEmotion } from '../domain/emotionMatcher';
import type { SkillCard, EmotionType } from '../domain/skillCardTypes';
import type { SkillUsageLog } from '../domain/usageLogTypes';
import type { RealWorldQuest } from '../domain/questTypes';

const EMOTIONS: EmotionType[] = [
  '不安', '怒り', '落ち込み', '自責', '焦り', '回避', '孤独', '無気力',
];

export function HomePage() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<SkillCard[]>([]);
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | null>(null);
  const [pendingQuests, setPendingQuests] = useState<RealWorldQuest[]>([]);
  const [recentLog, setRecentLog] = useState<SkillUsageLog | null>(null);

  useEffect(() => {
    setCards(getCards());
    setPendingQuests(getPendingQuests());
    const logs = getLogs();
    const sorted = [...logs].sort(
      (a, b) => new Date(b.usedAt).getTime() - new Date(a.usedAt).getTime()
    );
    setRecentLog(sorted[0] ?? null);
  }, []);

  const suggestions = useMemo(
    () => (selectedEmotion ? matchCardsForEmotion(selectedEmotion, cards, 3) : []),
    [selectedEmotion, cards]
  );

  function handleQuestAction(id: string, status: 'done' | 'skipped') {
    updateQuestStatus(id, status);
    setPendingQuests(getPendingQuests());
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Coping Deck</h1>
          <p className="text-zinc-500 text-sm">困ったとき、デックから1枚引いて練習する</p>
        </div>

        <SafetyNotice />

        {/* 今どう？ */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div>
            <h2 className="text-zinc-200 font-semibold text-sm">今どう？</h2>
            <p className="text-zinc-500 text-xs mt-0.5">
              気持ちを一つタップすると、それに合うカードを提案します
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EMOTIONS.map(emotion => {
              const active = selectedEmotion === emotion;
              return (
                <button
                  key={emotion}
                  onClick={() => setSelectedEmotion(active ? null : emotion)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-zinc-200 text-zinc-900 border-zinc-200'
                      : 'bg-transparent text-zinc-400 border-zinc-700 hover:border-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  {emotion}
                </button>
              );
            })}
          </div>

          {selectedEmotion && (
            <div className="space-y-2 pt-1">
              {suggestions.length === 0 ? (
                <p className="text-zinc-500 text-xs">
                  この気持ちに直接合うカードが見つかりません。ライブラリで探してみてください。
                </p>
              ) : (
                suggestions.map(card => (
                  <button
                    key={card.id}
                    onClick={() => navigate(`/card/${card.id}/use`)}
                    className="w-full text-left bg-zinc-950/60 border border-zinc-800 hover:border-zinc-600 rounded-xl px-4 py-3 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <CardBadge therapyType={card.therapyType} />
                        <span className="text-zinc-200 text-sm font-medium truncate">
                          {card.title}
                        </span>
                      </div>
                      <span className="text-xs text-zinc-500 shrink-0">使う ›</span>
                    </div>
                    <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2">
                      {card.description}
                    </p>
                  </button>
                ))
              )}
              <button
                onClick={() => navigate('/library')}
                className="w-full text-center text-zinc-500 hover:text-zinc-300 text-xs py-2 transition-colors"
              >
                ライブラリで全部見る ›
              </button>
            </div>
          )}
        </section>

        {/* 進行中のクエスト */}
        {pendingQuests.length > 0 && (
          <section className="space-y-3">
            <div>
              <h2 className="text-zinc-200 font-semibold text-sm">進行中のクエスト</h2>
              <p className="text-zinc-500 text-xs mt-0.5">
                アリーナで受け入れたあとに持ち帰った、現実で試す小さな行動
              </p>
            </div>
            <div className="space-y-2">
              {pendingQuests.slice(0, 3).map(quest => (
                <div
                  key={quest.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 space-y-2"
                >
                  <p className="text-zinc-200 text-sm leading-relaxed">{quest.text}</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleQuestAction(quest.id, 'done')}
                      className="text-xs font-medium text-zinc-200 bg-zinc-700 hover:bg-zinc-600 rounded-lg px-3 py-1.5 transition-colors"
                    >
                      できた
                    </button>
                    <button
                      onClick={() => handleQuestAction(quest.id, 'skipped')}
                      className="text-xs font-medium text-zinc-400 border border-zinc-700 hover:border-zinc-500 rounded-lg px-3 py-1.5 transition-colors"
                    >
                      見送る
                    </button>
                  </div>
                </div>
              ))}
              {pendingQuests.length > 3 && (
                <button
                  onClick={() => navigate('/arena')}
                  className="w-full text-center text-zinc-500 hover:text-zinc-300 text-xs py-2 transition-colors"
                >
                  他 {pendingQuests.length - 3} 件をアリーナで見る ›
                </button>
              )}
            </div>
          </section>
        )}

        {/* 最近の記録 */}
        {recentLog && (
          <section className="space-y-2">
            <h2 className="text-zinc-200 font-semibold text-sm">前回の記録</h2>
            <RecentLogCard log={recentLog} cards={cards} onClick={() => navigate('/log')} />
          </section>
        )}

        {/* Quick Nav */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => navigate('/library')}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-3 text-left transition-colors"
          >
            <div className="text-lg mb-1">📚</div>
            <div className="text-zinc-200 font-medium text-xs">カード</div>
          </button>
          <button
            onClick={() => navigate('/generator')}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-3 text-left transition-colors"
          >
            <div className="text-lg mb-1">✨</div>
            <div className="text-zinc-200 font-medium text-xs">カード生成</div>
          </button>
          <button
            onClick={() => navigate('/arena')}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-3 text-left transition-colors"
          >
            <div className="text-lg mb-1">🎯</div>
            <div className="text-zinc-200 font-medium text-xs">練習</div>
          </button>
        </div>
      </div>
    </div>
  );
}

function RecentLogCard({
  log,
  cards,
  onClick,
}: {
  log: SkillUsageLog;
  cards: SkillCard[];
  onClick: () => void;
}) {
  const card = cards.find(c => c.id === log.cardId);
  const moodDelta = log.moodAfter - log.moodBefore;

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl px-4 py-3 transition-colors"
    >
      <div className="flex justify-between items-start gap-2 mb-1">
        <span className="text-zinc-200 text-sm font-medium truncate">
          {card?.title ?? '不明なカード'}
        </span>
        <span className="text-xs text-zinc-600 shrink-0">
          {new Date(log.usedAt).toLocaleDateString('ja-JP')}
        </span>
      </div>
      <div className="flex gap-3 text-xs text-zinc-500">
        <span>効果 {log.effectiveness}/5</span>
        <span>
          気分 {log.moodBefore} → {log.moodAfter}
          {moodDelta !== 0 && (
            <span className={moodDelta > 0 ? 'text-emerald-400' : 'text-zinc-500'}>
              {' '}({moodDelta > 0 ? '+' : ''}{moodDelta})
            </span>
          )}
        </span>
      </div>
    </button>
  );
}
