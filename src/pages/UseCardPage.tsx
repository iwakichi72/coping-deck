import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { getCardById, saveCard } from '../storage/skillCardStorage';
import { saveLog } from '../storage/usageLogStorage';
import type { SkillCard } from '../domain/skillCardTypes';
import type { SkillUsageLog } from '../domain/usageLogTypes';
import { ScoreSlider } from '../components/ScoreSlider';
import { SafetyNotice } from '../components/SafetyNotice';
import { CardBadge } from '../components/CardBadge';
import { QuickChips } from '../components/QuickChips';
import { POST_USE_CHIPS, appendChip } from '../data/quickChips';

type Step = 'before' | 'steps' | 'work' | 'after' | 'rate' | 'done';

const STEP_LABELS: Record<Step, string> = {
  before: '使用前の状態',
  steps: 'スキルステップ',
  work: 'ワーク記録',
  after: '使用後の状態',
  rate: '評価',
  done: '完了',
};

const STEPS_ORDER: Step[] = ['before', 'steps', 'work', 'after', 'rate', 'done'];

export function UseCardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [card, setCard] = useState<SkillCard | null>(null);
  const [currentStep, setCurrentStep] = useState<Step>('before');

  // Before scores
  const [moodBefore, setMoodBefore] = useState(50);
  const [anxietyBefore, setAnxietyBefore] = useState(50);
  const [avoidanceBefore, setAvoidanceBefore] = useState(50);

  // Work
  const [workText, setWorkText] = useState('');

  // After scores
  const [moodAfter, setMoodAfter] = useState(50);
  const [anxietyAfter, setAnxietyAfter] = useState(50);
  const [avoidanceAfter, setAvoidanceAfter] = useState(50);

  // Ratings
  const [effectiveness, setEffectiveness] = useState(3);
  const [ease, setEase] = useState(3);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!id) return;
    const found = getCardById(id);
    if (found) {
      setCard(found);
    }
  }, [id]);

  if (!card) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-500 mb-4">カードが見つかりません</p>
          <button
            onClick={() => navigate('/library')}
            className="text-zinc-400 hover:text-zinc-200 text-sm underline"
          >
            ライブラリに戻る
          </button>
        </div>
      </div>
    );
  }

  const stepIndex = STEPS_ORDER.indexOf(currentStep);
  const progress = ((stepIndex) / (STEPS_ORDER.length - 1)) * 100;

  const handleSaveLog = () => {
    const log: SkillUsageLog = {
      id: uuidv4(),
      cardId: card.id,
      usedAt: new Date().toISOString(),
      moodBefore,
      moodAfter,
      anxietyBefore,
      anxietyAfter,
      avoidanceBefore,
      avoidanceAfter,
      effectiveness,
      ease,
      workText,
      note,
    };
    saveLog(log);
    // Update card's updatedAt
    saveCard({ ...card, updatedAt: new Date().toISOString() });
    setCurrentStep('done');
  };

  const goNext = () => {
    const idx = STEPS_ORDER.indexOf(currentStep);
    if (idx < STEPS_ORDER.length - 1) {
      setCurrentStep(STEPS_ORDER[idx + 1]);
    }
  };

  const goPrev = () => {
    const idx = STEPS_ORDER.indexOf(currentStep);
    if (idx > 0) {
      setCurrentStep(STEPS_ORDER[idx - 1]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-6 space-y-6">
        {/* Header */}
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-zinc-500 hover:text-zinc-300 text-sm transition-colors mb-4"
          >
            ← 戻る
          </button>
          <div className="flex items-center gap-2 mb-1">
            <CardBadge therapyType={card.therapyType} />
            <span className="text-zinc-400 text-xs">{STEP_LABELS[currentStep]}</span>
          </div>
          <h1 className="text-lg font-bold text-zinc-100">{card.title}</h1>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-zinc-800 rounded-full h-1.5">
          <div
            className="bg-zinc-300 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step: Before */}
        {currentStep === 'before' && (
          <div className="space-y-6">
            <p className="text-zinc-400 text-sm">
              スキルを使う前の状態を記録してください。
            </p>
            <ScoreSlider
              label="気分"
              value={moodBefore}
              onChange={setMoodBefore}
              description="0=最悪、100=最良"
            />
            <ScoreSlider
              label="不安"
              value={anxietyBefore}
              onChange={setAnxietyBefore}
              description="0=なし、100=非常に強い"
            />
            <ScoreSlider
              label="回避衝動"
              value={avoidanceBefore}
              onChange={setAvoidanceBefore}
              description="0=なし、100=非常に強い"
            />
            <button
              onClick={goNext}
              className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
            >
              次へ
            </button>
          </div>
        )}

        {/* Step: Steps */}
        {currentStep === 'steps' && (
          <div className="space-y-6">
            <div className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4">
              <p className="text-zinc-200 text-sm italic mb-4">「{card.userPrompt}」</p>
            </div>
            <ol className="space-y-3">
              {card.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-zinc-700 text-zinc-300 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-zinc-300 text-sm leading-relaxed pt-1">{step}</span>
                </li>
              ))}
            </ol>
            <div className="flex gap-2">
              <button
                onClick={goPrev}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors"
              >
                戻る
              </button>
              <button
                onClick={goNext}
                className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
              >
                次へ
              </button>
            </div>
          </div>
        )}

        {/* Step: Work */}
        {currentStep === 'work' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-zinc-400 text-sm">スキルを実践した内容を残せます（任意）</p>
              <p className="text-zinc-600 text-xs">
                言葉にならなければ空のまま「次へ」で OK。タグを押すと挿入できます。
              </p>
            </div>
            {card.quickResponses && card.quickResponses.length > 0 && (
              <QuickChips
                chips={card.quickResponses}
                onPick={chip => setWorkText(prev => appendChip(prev, chip))}
                label="よくある反応（タップで挿入）"
              />
            )}
            <textarea
              value={workText}
              onChange={e => setWorkText(e.target.value)}
              placeholder="（書きたいことがあれば）"
              rows={6}
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 placeholder-zinc-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-zinc-500 resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={goPrev}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors"
              >
                戻る
              </button>
              <button
                onClick={goNext}
                className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
              >
                次へ
              </button>
            </div>
          </div>
        )}

        {/* Step: After */}
        {currentStep === 'after' && (
          <div className="space-y-6">
            <p className="text-zinc-400 text-sm">
              スキルを使った後の状態を記録してください。
            </p>
            <ScoreSlider
              label="気分"
              value={moodAfter}
              onChange={setMoodAfter}
              description="0=最悪、100=最良"
            />
            <ScoreSlider
              label="不安"
              value={anxietyAfter}
              onChange={setAnxietyAfter}
              description="0=なし、100=非常に強い"
            />
            <ScoreSlider
              label="回避衝動"
              value={avoidanceAfter}
              onChange={setAvoidanceAfter}
              description="0=なし、100=非常に強い"
            />
            <div className="flex gap-2">
              <button
                onClick={goPrev}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors"
              >
                戻る
              </button>
              <button
                onClick={goNext}
                className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
              >
                次へ
              </button>
            </div>
          </div>
        )}

        {/* Step: Rate */}
        {currentStep === 'rate' && (
          <div className="space-y-6">
            <p className="text-zinc-400 text-sm">スキルの評価をしてください。</p>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-zinc-300">効果</label>
                <span className="text-lg font-bold text-zinc-100">{effectiveness}/5</span>
              </div>
              <p className="text-xs text-zinc-500">このスキルはどれくらい効果がありましたか？</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(v => (
                  <button
                    key={v}
                    onClick={() => setEffectiveness(v)}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                      effectiveness === v
                        ? 'bg-zinc-200 text-zinc-900 border-zinc-200'
                        : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-zinc-300">使いやすさ</label>
                <span className="text-lg font-bold text-zinc-100">{ease}/5</span>
              </div>
              <p className="text-xs text-zinc-500">このスキルはどれくらい使いやすかったですか？</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(v => (
                  <button
                    key={v}
                    onClick={() => setEase(v)}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                      ease === v
                        ? 'bg-zinc-200 text-zinc-900 border-zinc-200'
                        : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-300">
                メモ（任意）
              </label>
              <QuickChips
                chips={POST_USE_CHIPS}
                onPick={chip => setNote(prev => appendChip(prev, chip))}
              />
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="（書きたいことがあれば）"
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 placeholder-zinc-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-zinc-500 resize-none"
              />
            </div>

            <SafetyNotice />

            <div className="flex gap-2">
              <button
                onClick={goPrev}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors"
              >
                戻る
              </button>
              <button
                onClick={handleSaveLog}
                className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
              >
                記録を保存
              </button>
            </div>
          </div>
        )}

        {/* Step: Done */}
        {currentStep === 'done' && (
          <div className="space-y-6 text-center py-8">
            <div className="text-5xl">✅</div>
            <div>
              <h2 className="text-xl font-bold text-zinc-100 mb-2">記録しました</h2>
              <p className="text-zinc-400 text-sm">
                気分: {moodBefore} → {moodAfter}
                {moodAfter > moodBefore ? ' ↑' : moodAfter < moodBefore ? ' ↓' : ' →'}
              </p>
              <p className="text-zinc-400 text-sm">
                不安: {anxietyBefore} → {anxietyAfter}
              </p>
            </div>
            <SafetyNotice />
            <div className="space-y-2">
              <button
                onClick={() => navigate('/')}
                className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold rounded-xl transition-colors"
              >
                ホームに戻る
              </button>
              <button
                onClick={() => navigate('/log')}
                className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors"
              >
                使用ログを見る
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
