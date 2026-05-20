import type { CSSProperties } from 'react';
import type { SkillCard, TherapyType } from '../domain/skillCardTypes';
import { Motifs } from './cardMotifs';
import { pickMotif } from '../domain/motifPicker';

/**
 * カード上部の art band 用。
 * - 療法カラーのぼかしブロブを 3 つ重ねた背景
 * - 中央にモチーフ線画をオーバーレイ
 * - card.id をシードに位置をわずかにずらして個体差を出す
 */

type BlobSpec = { color: string; alpha: number; baseX: number; baseY: number; size: number };

const THERAPY_BLOBS: Record<TherapyType, BlobSpec[]> = {
  CBT: [
    { color: '#60a5fa', alpha: 0.50, baseX: 25, baseY: 18, size: 70 },
    { color: '#3b82f6', alpha: 0.42, baseX: 70, baseY: 55, size: 65 },
    { color: '#1e3a8a', alpha: 0.55, baseX: 45, baseY: 80, size: 75 },
  ],
  DBT: [
    { color: '#c084fc', alpha: 0.48, baseX: 30, baseY: 22, size: 68 },
    { color: '#a855f7', alpha: 0.40, baseX: 72, baseY: 50, size: 62 },
    { color: '#581c87', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
  ],
  ACT: [
    { color: '#4ade80', alpha: 0.42, baseX: 28, baseY: 20, size: 70 },
    { color: '#22c55e', alpha: 0.36, baseX: 70, baseY: 52, size: 60 },
    { color: '#14532d', alpha: 0.55, baseX: 48, baseY: 80, size: 78 },
  ],
  BehavioralActivation: [
    { color: '#fb923c', alpha: 0.45, baseX: 28, baseY: 20, size: 68 },
    { color: '#f97316', alpha: 0.38, baseX: 72, baseY: 54, size: 62 },
    { color: '#7c2d12', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
  ],
  Mixed: [
    { color: '#a1a1aa', alpha: 0.32, baseX: 30, baseY: 22, size: 70 },
    { color: '#71717a', alpha: 0.30, baseX: 70, baseY: 52, size: 62 },
    { color: '#3f3f46', alpha: 0.55, baseX: 50, baseY: 82, size: 78 },
  ],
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

interface CardArtProps {
  card: SkillCard;
  className?: string;
  /** モチーフ表示エリアの透明度。デフォルト 0.55 */
  motifOpacity?: number;
}

export function CardArt({ card, className, motifOpacity = 0.55 }: CardArtProps) {
  const blobs = THERAPY_BLOBS[card.therapyType];
  const rng = makeRng(seedFrom(card.id));
  const jitter = () => (rng() - 0.5) * 18; // ±9%

  const Motif = Motifs[pickMotif(card)];

  return (
    <div className={`relative w-full h-full overflow-hidden ${className ?? ''}`}>
      {/* 深い下地 */}
      <div className="absolute inset-0 bg-slate-950" />

      {/* Blurred blobs — CSS filter で軽量に */}
      {blobs.map((b, i) => {
        const x = clamp(b.baseX + jitter(), 5, 95);
        const y = clamp(b.baseY + jitter(), 5, 95);
        const sz = b.size + (rng() - 0.5) * 12;
        const style: CSSProperties = {
          position: 'absolute',
          left: `${x - sz / 2}%`,
          top: `${y - sz / 2}%`,
          width: `${sz}%`,
          height: `${sz}%`,
          borderRadius: '50%',
          background: b.color,
          opacity: b.alpha,
          filter: 'blur(18px)',
        };
        return <div key={i} style={style} aria-hidden />;
      })}

      {/* 薄い暗幕で彩度を落として「静か」を保つ */}
      <div className="absolute inset-0 bg-zinc-950/15" aria-hidden />

      {/* グレイン */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.5'/></svg>\")",
          backgroundSize: '120px 120px',
          opacity: 0.07,
          mixBlendMode: 'overlay',
        }}
        aria-hidden
      />

      {/* モチーフ */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 w-full h-full text-zinc-100"
        style={{ opacity: motifOpacity }}
        aria-hidden
      >
        <Motif />
      </svg>
    </div>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
