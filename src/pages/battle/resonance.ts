import type { CardResonance } from '../../domain/dojoTypes';

/**
 * resonance（手応え）に関する見た目用の定数と並び順ヘルパ。
 * parts.tsx と BattlePage.tsx から共有される。
 */

export const RESONANCE_META: Record<
  CardResonance,
  { label: string; hint: string; className: string }
> = {
  strong: {
    label: '手応えあり',
    hint: 'この声によく噛み合ったカード',
    className: 'bg-emerald-950/50 text-emerald-300 border-emerald-800/70',
  },
  steady: {
    label: '通じた',
    hint: '感情や状況が近いカード',
    className: 'bg-sky-950/50 text-sky-300 border-sky-800/70',
  },
  low: {
    label: '届きにくい',
    hint: '別角度から試すカード',
    className: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  },
};

export const UNDISCOVERED_META = {
  label: '未',
  hint: 'まだ試したことのないカード',
  className: 'bg-zinc-900 text-zinc-600 border-zinc-800',
};

// Resonance ごとの「ヒットグロウ」CSS color（currentColor で keyframes に渡る）。
export const RESONANCE_GLOW_COLOR: Record<CardResonance, string> = {
  strong: 'rgba(52, 211, 153, 0.65)', // emerald-400
  steady: 'rgba(56, 189, 248, 0.55)', // sky-400
  low: 'rgba(161, 161, 170, 0.45)', // zinc-400
};

// 発見済み strong > steady > 未発見 > low の順。未発見が真ん中に来ることで
// 「探索する余地のあるカード」が自然に上に浮く。
const RESONANCE_WEIGHT_KNOWN: Record<CardResonance, number> = {
  strong: 0,
  steady: 1,
  low: 3,
};
const UNDISCOVERED_WEIGHT = 2;

export function resonanceWeight(known: CardResonance | null): number {
  return known === null ? UNDISCOVERED_WEIGHT : RESONANCE_WEIGHT_KNOWN[known];
}
