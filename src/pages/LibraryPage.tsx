import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCards } from '../storage/skillCardStorage';
import { getLogs } from '../storage/usageLogStorage';
import { getFavoriteIds } from '../storage/favoritesStorage';
import type { SkillCard, TherapyType, EmotionType } from '../domain/skillCardTypes';
import type { CardStats } from '../domain/stats';
import { computeCardStatsMap } from '../domain/stats';
import { SkillCardItem } from '../components/SkillCardItem';
import { EmptyState } from '../components/EmptyState';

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

type SortBy = 'title' | 'difficulty' | 'effectiveness' | 'usage';
const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'title', label: 'タイトル' },
  { value: 'difficulty', label: '難易度' },
  { value: 'effectiveness', label: '効果' },
  { value: 'usage', label: '使った回数' },
];

export function LibraryPage() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<SkillCard[]>([]);
  const [statsMap, setStatsMap] = useState<Map<string, CardStats>>(new Map());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [filterTherapy, setFilterTherapy] = useState<TherapyType | 'all'>('all');
  const [filterEmotion, setFilterEmotion] = useState<EmotionType | 'all'>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortBy>('title');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount =
    (filterTherapy !== 'all' ? 1 : 0) +
    (filterEmotion !== 'all' ? 1 : 0) +
    (filterDifficulty !== 'all' ? 1 : 0);

  useEffect(() => {
    const allCards = getCards();
    const logs = getLogs();
    setCards(allCards);
    setStatsMap(computeCardStatsMap(logs));
    setFavoriteIds(new Set(getFavoriteIds()));
  }, []);

  function compareBy(a: SkillCard, b: SkillCard): number {
    switch (sortBy) {
      case 'difficulty':
        return a.difficulty - b.difficulty;
      case 'effectiveness': {
        const eA = statsMap.get(a.id)?.avgEffectiveness ?? -1;
        const eB = statsMap.get(b.id)?.avgEffectiveness ?? -1;
        return eB - eA;
      }
      case 'usage': {
        const uA = statsMap.get(a.id)?.useCount ?? 0;
        const uB = statsMap.get(b.id)?.useCount ?? 0;
        return uB - uA;
      }
      case 'title':
      default:
        return a.title.localeCompare(b.title, 'ja');
    }
  }

  const query = searchQuery.trim().toLowerCase();

  function matchesQuery(card: SkillCard): boolean {
    if (!query) return true;
    const haystacks: string[] = [
      card.title,
      card.description,
      card.whenToUse,
      ...card.scenarioTags,
      ...card.targetEmotions,
    ];
    return haystacks.some(text => text.toLowerCase().includes(query));
  }

  const filtered = cards
    .filter(card => {
      if (!matchesQuery(card)) return false;
      if (filterTherapy !== 'all' && card.therapyType !== filterTherapy) return false;
      if (filterEmotion !== 'all' && !card.targetEmotions.includes(filterEmotion)) return false;
      if (filterDifficulty !== 'all' && card.difficulty !== filterDifficulty) return false;
      return true;
    })
    .sort((a, b) => {
      const favA = favoriteIds.has(a.id) ? 0 : 1;
      const favB = favoriteIds.has(b.id) ? 0 : 1;
      if (favA !== favB) return favA - favB;
      const sortDiff = compareBy(a, b);
      if (sortDiff !== 0) return sortDiff;
      return a.title.localeCompare(b.title, 'ja');
    });

  return (
    <div className="min-h-screen pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">カード</h1>
            <p className="text-zinc-500 text-xs mt-0.5">{filtered.length}件</p>
          </div>
          <button
            onClick={() => navigate('/generator')}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 transition-colors"
          >
            + 新しく作る
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="検索（タイトル・説明・場面・タグ・感情）"
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="検索をクリア"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 text-sm"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort */}
        <div>
          <p className="text-xs text-zinc-500 mb-1.5">並び順</p>
          <div className="flex flex-wrap gap-1.5">
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  sortBy === opt.value
                    ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
                    : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters toggle */}
        <button
          onClick={() => setShowFilters(prev => !prev)}
          className="w-full flex items-center justify-between rounded-lg border border-zinc-800 hover:border-zinc-600 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 transition-colors"
          aria-expanded={showFilters}
        >
          <span className="flex items-center gap-2">
            <span>詳細フィルタ</span>
            {activeFilterCount > 0 && (
              <span className="text-[10px] font-medium text-zinc-200 bg-zinc-700 rounded-full px-2 py-0.5">
                {activeFilterCount}
              </span>
            )}
          </span>
          <span className="text-zinc-500 text-xs">{showFilters ? '閉じる ▴' : '開く ▾'}</span>
        </button>

        {/* Filters */}
        {showFilters && (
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
        )}

        {/* Card List */}
        {filtered.length === 0 ? (
          <EmptyState
            title="カードが見つかりません"
            description="検索やフィルターを変更してみてください"
            action={{
              label: '条件をリセット',
              onClick: () => {
                setFilterTherapy('all');
                setFilterEmotion('all');
                setFilterDifficulty('all');
                setSearchQuery('');
              },
            }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((card, i) => (
              <div
                key={card.id}
                className="fade-rise"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <SkillCardItem
                  card={card}
                  stats={statsMap.get(card.id)}
                  isFavorite={favoriteIds.has(card.id)}
                  onClick={() => navigate(`/card/${card.id}`)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
