import type { SkillCard } from '../domain/skillCardTypes';
import { CardBadge } from './CardBadge';

interface SkillCardDetailProps {
  card: SkillCard;
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: '易しい (★☆☆☆☆)',
  2: 'やや易しい (★★☆☆☆)',
  3: '普通 (★★★☆☆)',
  4: 'やや難しい (★★★★☆)',
  5: '難しい (★★★★★)',
};

export function SkillCardDetail({ card }: SkillCardDetailProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardBadge therapyType={card.therapyType} />
          <span className="text-xs text-zinc-500">
            {DIFFICULTY_LABELS[card.difficulty] ?? ''}
          </span>
        </div>
        <h1 className="text-xl font-bold text-zinc-100">{card.title}</h1>
        <p className="text-zinc-400 text-sm leading-relaxed">{card.description}</p>
      </div>

      {/* Emotions */}
      <div>
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
          対象の感情
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {card.targetEmotions.map(emotion => (
            <span
              key={emotion}
              className="px-2 py-1 bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-lg text-xs"
            >
              {emotion}
            </span>
          ))}
        </div>
      </div>

      {/* When to use */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
          こんなときに使う
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">{card.whenToUse}</p>
      </div>

      {/* User prompt */}
      <div className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4">
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
          問いかけ
        </h2>
        <p className="text-zinc-200 text-sm leading-relaxed italic">「{card.userPrompt}」</p>
      </div>

      {/* Steps */}
      <div>
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
          ステップ
        </h2>
        <ol className="space-y-2">
          {card.steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-700 text-zinc-300 text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-zinc-300 text-sm leading-relaxed pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Example */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
          使用例
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">{card.example}</p>
      </div>

      {/* Practice Hints */}
      {card.practiceHints.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
            練習のコツ
          </h2>
          <ul className="space-y-1">
            {card.practiceHints.map((hint, i) => (
              <li key={i} className="flex gap-2 text-sm text-zinc-400">
                <span className="text-zinc-600">•</span>
                {hint}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Caution */}
      <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4">
        <h2 className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-2">
          注意点
        </h2>
        <p className="text-amber-200/70 text-sm leading-relaxed">{card.caution}</p>
      </div>

      {/* Scenario Tags */}
      {card.scenarioTags.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
            シナリオタグ
          </h2>
          <div className="flex flex-wrap gap-1">
            {card.scenarioTags.map(tag => (
              <span
                key={tag}
                className="px-1.5 py-0.5 bg-zinc-800 text-zinc-500 rounded text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
