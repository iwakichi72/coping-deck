import type { SkillCard, TherapyType } from '../domain/skillCardTypes';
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

const HERO_ART: Record<TherapyType, { art: string; rim: string }> = {
  CBT: {
    art:
      'radial-gradient(120% 70% at 25% 0%, rgba(59,130,246,0.5) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(30,64,175,0.5) 0%, rgba(15,23,42,0.85) 100%)',
    rim: 'rgba(96,165,250,0.4)',
  },
  DBT: {
    art:
      'radial-gradient(120% 70% at 25% 0%, rgba(168,85,247,0.5) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(88,28,135,0.5) 0%, rgba(15,23,42,0.85) 100%)',
    rim: 'rgba(192,132,252,0.4)',
  },
  ACT: {
    art:
      'radial-gradient(120% 70% at 25% 0%, rgba(34,197,94,0.45) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(20,83,45,0.5) 0%, rgba(15,23,42,0.85) 100%)',
    rim: 'rgba(74,222,128,0.35)',
  },
  BehavioralActivation: {
    art:
      'radial-gradient(120% 70% at 25% 0%, rgba(249,115,22,0.45) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(124,45,18,0.5) 0%, rgba(15,23,42,0.85) 100%)',
    rim: 'rgba(251,146,60,0.35)',
  },
  Mixed: {
    art:
      'radial-gradient(120% 70% at 25% 0%, rgba(161,161,170,0.35) 0%, transparent 65%),' +
      'linear-gradient(160deg, rgba(63,63,70,0.55) 0%, rgba(15,23,42,0.85) 100%)',
    rim: 'rgba(212,212,216,0.3)',
  },
};

function HeroCard({ card }: { card: SkillCard }) {
  const art = HERO_ART[card.therapyType];
  return (
    <div
      className="tcg relative w-full max-w-[280px] mx-auto aspect-[5/7] rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden"
      style={{ boxShadow: `inset 0 0 0 1px ${art.rim}` }}
    >
      <span className="tcg-foil" aria-hidden />
      {/* Art band */}
      <div
        className="relative h-[42%] overflow-hidden rounded-t-2xl"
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
        <div className="absolute top-2.5 left-2.5">
          <CardBadge therapyType={card.therapyType} />
        </div>
      </div>
      {/* Body */}
      <div className="px-4 pt-3 pb-3 flex flex-col h-[58%]">
        <h2 className="text-zinc-100 text-base font-bold leading-snug">{card.title}</h2>
        <p className="text-zinc-400 text-xs leading-relaxed mt-2 line-clamp-4 flex-1">
          {card.description}
        </p>
        <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-2 pt-2 border-t border-zinc-800/80">
          <span className="flex items-center gap-0.5" aria-label={`難易度 ${card.difficulty}/5`}>
            {[1, 2, 3, 4, 5].map(i => (
              <span
                key={i}
                className={`w-1.5 h-1.5 rotate-45 ${
                  i <= card.difficulty ? 'bg-zinc-300' : 'bg-zinc-700'
                }`}
              />
            ))}
          </span>
          {card.isPreset && <span className="tracking-wider text-zinc-600">PRESET</span>}
        </div>
      </div>
    </div>
  );
}

export function SkillCardDetail({ card }: SkillCardDetailProps) {
  return (
    <div className="space-y-6">
      {/* Hero card */}
      <div className="fade-rise fade-rise-1 pt-2">
        <HeroCard card={card} />
      </div>

      {/* Header text */}
      <div className="space-y-2 fade-rise fade-rise-2">
        <div className="flex flex-wrap items-center gap-2">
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
