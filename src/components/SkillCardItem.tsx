import type { SkillCard } from '../domain/skillCardTypes';
import type { CardStats } from '../domain/stats';
import { CardBadge } from './CardBadge';

interface SkillCardItemProps {
  card: SkillCard;
  stats?: CardStats;
  isFavorite?: boolean;
  onClick: () => void;
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: '★☆☆☆☆',
  2: '★★☆☆☆',
  3: '★★★☆☆',
  4: '★★★★☆',
  5: '★★★★★',
};

export function SkillCardItem({ card, stats, isFavorite, onClick }: SkillCardItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-4 transition-all hover:bg-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-zinc-500"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-zinc-100 font-semibold text-sm leading-snug flex items-center gap-1.5">
          {isFavorite && <span className="text-amber-300" aria-label="お気に入り">★</span>}
          {card.title}
        </h3>
        <CardBadge therapyType={card.therapyType} />
      </div>
      <p className="text-zinc-400 text-xs line-clamp-2 mb-3">{card.description}</p>
      <div className="flex flex-wrap gap-1 mb-3">
        {card.targetEmotions.map(emotion => (
          <span
            key={emotion}
            className="px-1.5 py-0.5 bg-zinc-800 text-zinc-400 rounded text-xs"
          >
            {emotion}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-zinc-600">
        <span>{DIFFICULTY_LABELS[card.difficulty] ?? '★☆☆☆☆'}</span>
        {stats ? (
          <span className="text-zinc-500">
            {stats.useCount}回使用 / 平均効果{stats.avgEffectiveness.toFixed(1)}
          </span>
        ) : (
          card.isPreset && <span className="text-zinc-600">プリセット</span>
        )}
      </div>
    </button>
  );
}
