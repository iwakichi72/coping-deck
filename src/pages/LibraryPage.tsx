import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCards } from '../storage/skillCardStorage';
import { getLogs } from '../storage/usageLogStorage';
import type { SkillCard, TherapyType, EmotionType } from '../domain/skillCardTypes';
import type { CardStats } from '../domain/stats';
import { computeHomeStats } from '../domain/stats';
import { SkillCardItem } from '../components/SkillCardItem';
import { EmptyState } from '../components/EmptyState';
import { isUnlocked } from '../storage/unlockStorage';
import { presetEnemies } from '../data/presetEnemies';

const THERAPY_TYPES: TherapyType[] = ['CBT', 'DBT', 'ACT', 'BehavioralActivation', 'Mixed'];
const THERAPY_LABELS: Record<TherapyType, string> = {
  CBT: 'CBT',
  DBT: 'DBT',
  ACT: 'ACT',
  BehavioralActivation: '行動活性化',
  Mixed: 'Mixed',
};
const EMOTIONS: EmotionType[] = ['不安', '怒り', '落ち込み', '自責', '焦り', '回避', '孤独', '無気力'];
const DIFFICULTIES = [1, 2, 3, 4, 5] as const;

// Build a reverse map: cardId → enemy name that unlocks it
function buildUnlockHintMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const enemy of presetEnemies) {
    for (const cardId of enemy.unlocksCardIds) {
      // Only set the first enemy that unlocks a card (in case of duplicates)
      if (!map.has(cardId)) {
        map.set(cardId, enemy.name);
      }
    }
  }
  return map;
}

export function LibraryPage() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<SkillCard[]>([]);
  const [statsMap, setStatsMap] = useState<Map<string, CardStats>>(new Map());
  const [filterTherapy, setFilterTherapy] = useState<TherapyType | 'all'>('all');
  const [filterEmotion, setFilterEmotion] = useState<EmotionType | 'all'>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<number | 'all'>('all');

  const unlockHintMap = buildUnlockHintMap();

  useEffect(() => {
    const allCards = getCards();
    const logs = getLogs();
    setCards(allCards);
    const homeStats = computeHomeStats(allCards, logs);
    const map = new Map<string, CardStats>();
    homeStats.topCards.forEach(s => map.set(s.cardId, s));
    setStatsMap(map);
  }, []);

  const filtered = cards.filter(card => {
    if (filterTherapy !== 'all' && card.therapyType !== filterTherapy) return false;
    if (filterEmotion !== 'all' && !card.targetEmotions.includes(filterEmotion)) return false;
    if (filterDifficulty !== 'all' && card.difficulty !== filterDifficulty) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-100">ライブラリ</h1>
          <span className="text-sm text-zinc-500">{filtered.length}件</span>
        </div>

        {/* Unlock legend */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
          <p className="text-xs text-zinc-500">
            🔒 ロックされたカードはアリーナで敵を仲間にすると解放されます
          </p>
        </div>

        {/* Filters */}
        <div className="space-y-3">
          {/* Therapy Type Filter */}
          <div>
            <p className="text-xs text-zinc-500 mb-1.5">アプローチ</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setFilterTherapy('all')}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filterTherapy === 'all'
                    ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                    : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                すべて
              </button>
              {THERAPY_TYPES.map(t => (
                <button
                  key={t}
                  onClick={() => setFilterTherapy(t)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    filterTherapy === t
                      ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                      : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  {THERAPY_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          {/* Emotion Filter */}
          <div>
            <p className="text-xs text-zinc-500 mb-1.5">感情</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setFilterEmotion('all')}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filterEmotion === 'all'
                    ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                    : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                すべて
              </button>
              {EMOTIONS.map(e => (
                <button
                  key={e}
                  onClick={() => setFilterEmotion(e)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    filterEmotion === e
                      ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                      : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div>
            <p className="text-xs text-zinc-500 mb-1.5">難易度</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setFilterDifficulty('all')}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filterDifficulty === 'all'
                    ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                    : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                すべて
              </button>
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  onClick={() => setFilterDifficulty(d)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    filterDifficulty === d
                      ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                      : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  Lv.{d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card List */}
        {filtered.length === 0 ? (
          <EmptyState
            title="カードが見つかりません"
            description="フィルターを変更してみてください"
            action={{ label: 'フィルターをリセット', onClick: () => { setFilterTherapy('all'); setFilterEmotion('all'); setFilterDifficulty('all'); } }}
          />
        ) : (
          <div className="space-y-2">
            {filtered.map(card => {
              const locked = !isUnlocked(card.id);
              const unlockHint = unlockHintMap.get(card.id);

              if (locked) {
                return (
                  <div key={card.id} className="opacity-50">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-300 text-sm font-medium">{card.title}</span>
                        <span className="text-base">🔒</span>
                      </div>
                      <p className="text-zinc-500 text-xs leading-relaxed mt-1 line-clamp-2">
                        {card.description}
                      </p>
                      {unlockHint && (
                        <p className="text-zinc-600 text-xs mt-2">
                          {unlockHint}を仲間にすると解放
                        </p>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <SkillCardItem
                  key={card.id}
                  card={card}
                  stats={statsMap.get(card.id)}
                  onClick={() => navigate(`/card/${card.id}`)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
