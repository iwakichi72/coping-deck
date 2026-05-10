import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TherapyType, EmotionType, Difficulty } from '../domain/skillCardTypes';
import type { SkillCard } from '../domain/skillCardTypes';
import { generateSkillCards } from '../domain/skillCardGenerator';
import { saveCard } from '../storage/skillCardStorage';
import { SkillCardDetail } from '../components/SkillCardDetail';
import { SafetyNotice } from '../components/SafetyNotice';

const THERAPY_OPTIONS: { value: TherapyType; label: string }[] = [
  { value: 'CBT', label: 'CBT（認知行動療法）' },
  { value: 'DBT', label: 'DBT（弁証法的行動療法）' },
  { value: 'ACT', label: 'ACT（アクセプタンス＆コミットメント）' },
  { value: 'BehavioralActivation', label: '行動活性化' },
  { value: 'Mixed', label: 'ミックス（自動選択）' },
];

const EMOTIONS: EmotionType[] = ['不安', '怒り', '落ち込み', '自責', '焦り', '回避', '孤独', '無気力'];

export function GeneratorPage() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState('');
  const [selectedEmotions, setSelectedEmotions] = useState<EmotionType[]>([]);
  const [therapyType, setTherapyType] = useState<TherapyType>('Mixed');
  const [difficulty, setDifficulty] = useState<Difficulty>(2);
  const [count, setCount] = useState<number>(1);
  const [generated, setGenerated] = useState<SkillCard[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleEmotion = (e: EmotionType) => {
    setSelectedEmotions(prev =>
      prev.includes(e) ? prev.filter(x => x !== e) : [...prev, e]
    );
  };

  const handleGenerate = () => {
    const cards = generateSkillCards({
      theme,
      targetEmotions: selectedEmotions,
      therapyType,
      difficulty,
      count,
    });
    setGenerated(cards);
    setSavedIds(new Set());
    setExpandedId(null);
  };

  const handleSave = (card: SkillCard) => {
    saveCard(card);
    setSavedIds(prev => new Set([...prev, card.id]));
  };

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        <h1 className="text-xl font-bold text-zinc-100">カード生成</h1>

        <SafetyNotice />

        {/* Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-5">
          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              テーマ・状況
            </label>
            <input
              type="text"
              value={theme}
              onChange={e => setTheme(e.target.value)}
              placeholder="例：職場でのミス、人間関係、将来への不安"
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 placeholder-zinc-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Target Emotions */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              対象の感情（複数選択可）
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map(e => (
                <button
                  key={e}
                  onClick={() => toggleEmotion(e)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selectedEmotions.includes(e)
                      ? 'bg-zinc-200 text-zinc-900 border-zinc-200'
                      : 'bg-transparent text-zinc-400 border-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Therapy Type */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              アプローチ
            </label>
            <select
              value={therapyType}
              onChange={e => setTherapyType(e.target.value as TherapyType)}
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-500"
            >
              {THERAPY_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              難易度
            </label>
            <select
              value={difficulty}
              onChange={e => setDifficulty(Number(e.target.value) as Difficulty)}
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-500"
            >
              <option value={1}>1 - 易しい</option>
              <option value={2}>2 - やや易しい</option>
              <option value={3}>3 - 普通</option>
              <option value={4}>4 - やや難しい</option>
              <option value={5}>5 - 難しい</option>
            </select>
          </div>

          {/* Count */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              生成枚数
            </label>
            <select
              value={count}
              onChange={e => setCount(Number(e.target.value))}
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-500"
            >
              <option value={1}>1枚</option>
              <option value={2}>2枚</option>
              <option value={3}>3枚</option>
            </select>
          </div>

          <button
            onClick={handleGenerate}
            className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
          >
            生成する
          </button>
        </div>

        {/* Generated Cards */}
        {generated.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-400">生成されたカード</h2>
            {generated.map(card => (
              <div
                key={card.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setExpandedId(expandedId === card.id ? null : card.id)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-zinc-800/50 transition-colors"
                >
                  <span className="text-zinc-200 font-medium text-sm">{card.title}</span>
                  <span className="text-zinc-500 text-xs">{expandedId === card.id ? '▲' : '▼'}</span>
                </button>

                {expandedId === card.id && (
                  <div className="px-4 pb-4 border-t border-zinc-800">
                    <div className="pt-4">
                      <SkillCardDetail card={card} />
                    </div>
                  </div>
                )}

                <div className="px-4 pb-4 flex gap-2">
                  {savedIds.has(card.id) ? (
                    <button
                      onClick={() => navigate(`/card/${card.id}`)}
                      className="flex-1 py-2 bg-green-900/40 border border-green-700 text-green-300 rounded-lg text-sm font-medium"
                    >
                      保存済み - 詳細を見る
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSave(card)}
                      className="flex-1 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-200 rounded-lg text-sm font-medium transition-colors"
                    >
                      ライブラリに保存
                    </button>
                  )}
                  <button
                    onClick={() => {
                      handleSave(card);
                      navigate(`/card/${card.id}/use`);
                    }}
                    className="flex-1 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 rounded-lg text-sm font-semibold transition-colors"
                  >
                    今すぐ使う
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
