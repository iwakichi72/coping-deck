import type { SkillCard, TherapyType } from '../domain/skillCardTypes';
import type { CardStats } from '../domain/stats';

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

const THERAPY_ART: Record<TherapyType, { art: string; rim: string; chip: string }> = {
  CBT: {
    art:
      'radial-gradient(120% 90% at 25% 0%, rgba(59,130,246,0.45) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(30,64,175,0.45) 0%, rgba(15,23,42,0.7) 100%)',
    rim: 'rgba(96,165,250,0.35)',
    chip: 'bg-blue-950/60 text-blue-200 border-blue-700/60',
  },
  DBT: {
    art:
      'radial-gradient(120% 90% at 25% 0%, rgba(168,85,247,0.45) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(88,28,135,0.45) 0%, rgba(15,23,42,0.7) 100%)',
    rim: 'rgba(192,132,252,0.35)',
    chip: 'bg-purple-950/60 text-purple-200 border-purple-700/60',
  },
  ACT: {
    art:
      'radial-gradient(120% 90% at 25% 0%, rgba(34,197,94,0.4) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(20,83,45,0.45) 0%, rgba(15,23,42,0.7) 100%)',
    rim: 'rgba(74,222,128,0.3)',
    chip: 'bg-emerald-950/60 text-emerald-200 border-emerald-700/60',
  },
  BehavioralActivation: {
    art:
      'radial-gradient(120% 90% at 25% 0%, rgba(249,115,22,0.4) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(124,45,18,0.45) 0%, rgba(15,23,42,0.7) 100%)',
    rim: 'rgba(251,146,60,0.3)',
    chip: 'bg-orange-950/60 text-orange-200 border-orange-700/60',
  },
  Mixed: {
    art:
      'radial-gradient(120% 90% at 25% 0%, rgba(161,161,170,0.3) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(63,63,70,0.5) 0%, rgba(15,23,42,0.7) 100%)',
    rim: 'rgba(212,212,216,0.25)',
    chip: 'bg-zinc-800/80 text-zinc-200 border-zinc-600/60',
  },
};

export function SkillCardItem({ card, stats, isFavorite, onClick, variant = 'grid' }: SkillCardItemProps) {
  const art = THERAPY_ART[card.therapyType];

  const sizeClass =
    variant === 'hand'
      ? 'w-[168px] aspect-[5/7]'
      : 'w-full aspect-[5/7]';

  return (
    <button
      onClick={onClick}
      className={`tcg ${sizeClass} relative flex flex-col text-left rounded-2xl border border-zinc-800 hover:border-zinc-600 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-500`}
      style={{ boxShadow: `inset 0 0 0 1px ${art.rim}` }}
    >
      {/* Foil sweep (hover) */}
      <span className="tcg-foil" aria-hidden />

      {/* Art band */}
      <div
        className="relative h-[38%] flex-shrink-0 overflow-hidden rounded-t-2xl"
        style={{ backgroundImage: art.art }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.5'/></svg>\")",
            backgroundSize: '120px 120px',
            opacity: 0.08,
            mixBlendMode: 'overlay',
          }}
        />
        <div className="absolute top-2 left-2">
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold border tracking-wide ${art.chip}`}
          >
            {THERAPY_LABELS[card.therapyType]}
          </span>
        </div>
        {isFavorite && (
          <span
            className="absolute top-1.5 right-2 text-amber-300 text-sm drop-shadow"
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
