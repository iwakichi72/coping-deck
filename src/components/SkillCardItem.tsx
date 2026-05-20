import type { SkillCard, TherapyType } from '../domain/skillCardTypes';
import type { CardStats } from '../domain/stats';
import { CardArt } from './CardArt';

interface SkillCardItemProps {
  card: SkillCard;
  stats?: CardStats;
  isFavorite?: boolean;
  onClick: () => void;
  variant?: 'grid' | 'hand';
}

const THERAPY_LABELS: Record<TherapyType, string> = {
  CBT: 'CBT',
  DBT: 'DBT',
  ACT: 'ACT',
  BehavioralActivation: '行動活性化',
  Mixed: 'Mixed',
};

const THERAPY_FRAME: Record<TherapyType, { rim: string; chip: string }> = {
  CBT: { rim: 'rgba(96,165,250,0.35)', chip: 'bg-blue-950/60 text-blue-200 border-blue-700/60' },
  DBT: { rim: 'rgba(192,132,252,0.35)', chip: 'bg-purple-950/60 text-purple-200 border-purple-700/60' },
  ACT: { rim: 'rgba(74,222,128,0.3)', chip: 'bg-emerald-950/60 text-emerald-200 border-emerald-700/60' },
  BehavioralActivation: { rim: 'rgba(251,146,60,0.3)', chip: 'bg-orange-950/60 text-orange-200 border-orange-700/60' },
  Mixed: { rim: 'rgba(212,212,216,0.25)', chip: 'bg-zinc-800/80 text-zinc-200 border-zinc-600/60' },
};

export function SkillCardItem({ card, stats, isFavorite, onClick, variant = 'grid' }: SkillCardItemProps) {
  const frame = THERAPY_FRAME[card.therapyType];

  const sizeClass =
    variant === 'hand'
      ? 'w-[168px] aspect-[5/7]'
      : 'w-full aspect-[5/7]';

  return (
    <button
      onClick={onClick}
      className={`tcg ${sizeClass} relative flex flex-col text-left rounded-2xl border border-zinc-800 hover:border-zinc-600 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-500`}
      style={{ boxShadow: `inset 0 0 0 1px ${frame.rim}` }}
    >
      {/* Foil sweep (hover) */}
      <span className="tcg-foil" aria-hidden />

      {/* Art band */}
      <div className="relative h-[42%] flex-shrink-0 overflow-hidden rounded-t-2xl">
        <CardArt card={card} motifOpacity={0.6} />
        <div className="absolute top-2 left-2 z-[1]">
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold border tracking-wide ${frame.chip}`}
          >
            {THERAPY_LABELS[card.therapyType]}
          </span>
        </div>
        {isFavorite && (
          <span
            className="absolute top-1.5 right-2 z-[1] text-amber-300 text-sm drop-shadow"
            aria-label="お気に入り"
          >
            ★
          </span>
        )}
      </div>

      {/* Title */}
      <div className="px-3 pt-2.5">
        <h3 className="text-zinc-100 text-[13px] font-semibold leading-snug line-clamp-2">
          {card.title}
        </h3>
      </div>

      {/* Description */}
      <div className="px-3 pt-1.5 flex-1 min-h-0">
        <p className="text-zinc-500 text-[11px] leading-relaxed line-clamp-3">
          {card.description}
        </p>
      </div>

      {/* Footer */}
      <div className="px-3 pb-2.5 pt-1.5 space-y-1.5">
        <div className="flex flex-wrap gap-1 min-h-[16px]">
          {card.targetEmotions.slice(0, 3).map(emotion => (
            <span
              key={emotion}
              className="px-1.5 py-0 bg-zinc-900/80 border border-zinc-800 text-zinc-400 rounded text-[10px] leading-4"
            >
              {emotion}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between text-[10px] text-zinc-600">
          <DifficultyPips n={card.difficulty} />
          {stats ? (
            <span className="text-zinc-500">×{stats.useCount}</span>
          ) : card.isPreset ? (
            <span className="text-zinc-700 tracking-wider">PRESET</span>
          ) : (
            <span />
          )}
        </div>
      </div>
    </button>
  );
}

function DifficultyPips({ n }: { n: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`難易度 ${n}/5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className={`w-1.5 h-1.5 rotate-45 ${
            i <= n ? 'bg-zinc-300' : 'bg-zinc-700'
          }`}
        />
      ))}
    </span>
  );
}
