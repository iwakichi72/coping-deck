import type { CSSProperties, ReactNode } from 'react';
import type { EnemyType, VirtualEnemy } from '../domain/dojoTypes';

/**
 * 敵 TCG カード — シナリオバトル中の sticky 表示用。
 * カード（SkillCardItem）と同じデザイン言語（ブロブ背景 + 内側リム）を使うが、
 * パレットは敵タイプごとに dark/desaturated に振って「静かに不穏」を保つ。
 */

type BlobSpec = { color: string; alpha: number; baseX: number; baseY: number; size: number };

const ENEMY_FRAME: Record<EnemyType, { rim: string; chip: string; blobs: BlobSpec[] }> = {
  'inner-critic': {
    rim: 'rgba(220, 38, 38, 0.32)',
    chip: 'bg-red-950/60 text-red-200 border-red-900/60',
    blobs: [
      { color: '#dc2626', alpha: 0.32, baseX: 28, baseY: 22, size: 70 },
      { color: '#7f1d1d', alpha: 0.42, baseX: 70, baseY: 55, size: 65 },
      { color: '#1c0a0a', alpha: 0.55, baseX: 48, baseY: 82, size: 78 },
    ],
  },
  avoidance: {
    rim: 'rgba(148, 163, 184, 0.28)',
    chip: 'bg-slate-900/70 text-slate-200 border-slate-700/60',
    blobs: [
      { color: '#94a3b8', alpha: 0.26, baseX: 30, baseY: 20, size: 72 },
      { color: '#475569', alpha: 0.38, baseX: 72, baseY: 52, size: 64 },
      { color: '#0f172a', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
    ],
  },
  impulse: {
    rim: 'rgba(234, 88, 12, 0.32)',
    chip: 'bg-orange-950/60 text-orange-200 border-orange-900/60',
    blobs: [
      { color: '#ea580c', alpha: 0.32, baseX: 28, baseY: 20, size: 70 },
      { color: '#9a3412', alpha: 0.42, baseX: 72, baseY: 54, size: 64 },
      { color: '#27150a', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
    ],
  },
  perfectionism: {
    rim: 'rgba(163, 163, 163, 0.28)',
    chip: 'bg-zinc-800/80 text-zinc-200 border-zinc-700/60',
    blobs: [
      { color: '#a3a3a3', alpha: 0.28, baseX: 28, baseY: 22, size: 70 },
      { color: '#52525b', alpha: 0.40, baseX: 70, baseY: 52, size: 64 },
      { color: '#18181b', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
    ],
  },
  rumination: {
    rim: 'rgba(124, 58, 237, 0.30)',
    chip: 'bg-violet-950/60 text-violet-200 border-violet-900/60',
    blobs: [
      { color: '#7c3aed', alpha: 0.28, baseX: 28, baseY: 22, size: 70 },
      { color: '#4c1d95', alpha: 0.40, baseX: 72, baseY: 52, size: 64 },
      { color: '#1e1b4b', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
    ],
  },
  comparison: {
    rim: 'rgba(8, 145, 178, 0.28)',
    chip: 'bg-cyan-950/60 text-cyan-200 border-cyan-900/60',
    blobs: [
      { color: '#0891b2', alpha: 0.28, baseX: 28, baseY: 20, size: 70 },
      { color: '#155e75', alpha: 0.40, baseX: 70, baseY: 52, size: 64 },
      { color: '#083344', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
    ],
  },
};

function seedFrom(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number) {
  let s = seed || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function EnemyBlobBg({ blobs, seed }: { blobs: BlobSpec[]; seed: string }) {
  const rng = makeRng(seedFrom(seed));
  const jitter = () => (rng() - 0.5) * 14;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-slate-950" aria-hidden />
      {blobs.map((b, i) => {
        const x = clamp(b.baseX + jitter(), 5, 95);
        const y = clamp(b.baseY + jitter(), 5, 95);
        const sz = b.size + (rng() - 0.5) * 10;
        const style: CSSProperties = {
          position: 'absolute',
          left: `${x - sz / 2}%`,
          top: `${y - sz / 2}%`,
          width: `${sz}%`,
          height: `${sz}%`,
          borderRadius: '50%',
          background: b.color,
          opacity: b.alpha,
          filter: 'blur(14px)',
        };
        return <div key={i} style={style} aria-hidden />;
      })}
      <div className="absolute inset-0 bg-zinc-950/25" aria-hidden />
      {/* Subtle vignette so the silhouette pops */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 40%, rgba(9,9,11,0.55) 100%)',
        }}
        aria-hidden
      />
    </div>
  );
}

interface EnemyTcgCardProps {
  enemy: VirtualEnemy;
  /** ポートレート中央に置く要素（EnemyAvatar など、アニメ込み） */
  portrait: ReactNode;
  /** influence bar など、右側情報パネルに置く要素 */
  bar: ReactNode;
  /** speech bubble に表示するテキスト（attack line もしくは narrative） */
  speech: string;
  /** narrative 表示中なら一緒に出す inline メタ（影響力 -X / 相性ラベル） */
  speechMeta?: ReactNode;
  /** 直前のヒット強度を示すラベル（narrative 中のみ表示） */
  speechVariant?: 'attack' | 'narrative';
}

export function EnemyTcgCard({
  enemy,
  portrait,
  bar,
  speech,
  speechMeta,
  speechVariant = 'attack',
}: EnemyTcgCardProps) {
  const frame = ENEMY_FRAME[enemy.enemyType];
  const isNarrative = speechVariant === 'narrative';

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950"
      style={{ boxShadow: `inset 0 0 0 1px ${frame.rim}` }}
    >
      {/* Theme chip — sits over the portrait */}
      <div className="absolute top-2 left-2 z-10">
        <span
          className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold border tracking-wide ${frame.chip}`}
        >
          {enemy.theme}
        </span>
      </div>

      <div className="flex gap-3 p-3">
        {/* Portrait — square blob art with the silhouette centered */}
        <div className="relative w-[104px] h-[104px] rounded-xl overflow-hidden flex-shrink-0">
          <EnemyBlobBg blobs={frame.blobs} seed={enemy.id} />
          <div className="absolute inset-0 flex items-center justify-center">
            {portrait}
          </div>
        </div>

        {/* Info pane */}
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-2 pt-4">
          <div className="text-zinc-100 font-semibold text-sm leading-tight truncate">
            {enemy.name}
          </div>
          {bar}
        </div>
      </div>

      {/* Speech bubble — attack line by default, swapped to narrative briefly on hit */}
      <div className="px-3 pb-3">
        <div
          className={`rounded-lg px-3 py-2 min-h-[44px] border transition-colors ${
            isNarrative
              ? 'bg-zinc-800/70 border-zinc-700'
              : 'bg-zinc-900/80 border-zinc-800'
          }`}
        >
          {isNarrative && speechMeta && (
            <div className="mb-1 flex items-center gap-2">{speechMeta}</div>
          )}
          <p
            className={`text-xs leading-relaxed ${
              isNarrative ? 'text-zinc-300' : 'text-zinc-300 italic'
            }`}
          >
            {isNarrative ? speech : `「${speech}」`}
          </p>
        </div>
      </div>
    </div>
  );
}
