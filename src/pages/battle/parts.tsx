import { useEffect, useRef, useState } from 'react';
import { CardBadge } from '../../components/CardBadge';
import type { CardResonance } from '../../domain/dojoTypes';
import type { SkillCard } from '../../domain/skillCardTypes';
import { useReducedMotion, vibrate } from './motion';
import {
  RESONANCE_GLOW_COLOR,
  RESONANCE_META,
  UNDISCOVERED_META,
} from './resonance';

/**
 * バトル画面でしか使わない UI 部品の置き場。
 * 5 つの phase コンポーネントから共有される primitives を集約する。
 * resonance に関する定数とソートヘルパは ./resonance.ts に切り出している。
 */

// ---- ResonanceBadge ----

export function ResonanceBadge({ resonance }: { resonance: CardResonance | null }) {
  const meta = resonance === null ? UNDISCOVERED_META : RESONANCE_META[resonance];
  return (
    <span
      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.className}`}
      aria-label={resonance === null ? '未発見のカード' : meta.label}
    >
      {meta.label}
    </span>
  );
}

// ---- InfluenceBar ----
// 主バー (zinc-400) が即座に新しい値へ走り、ゴースト (zinc-500/30) が遅れて追従することで
// 「削れた幅」を一目で視認できる。

export function InfluenceBar({
  current,
  max,
  lastResonance,
  turnKey,
}: {
  current: number;
  max: number;
  lastResonance?: CardResonance | null;
  turnKey?: number;
}) {
  const targetPct = Math.max(0, Math.min(100, (current / max) * 100));
  const reduced = useReducedMotion();
  const [displayPct, setDisplayPct] = useState(targetPct);
  const [ghostPct, setGhostPct] = useState(targetPct);
  const [transition, setTransition] = useState('width 500ms ease-out');
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    if (reduced) {
      setTransition('width 200ms linear');
      setDisplayPct(targetPct);
      setGhostPct(targetPct);
      return;
    }
    if (lastResonance === 'strong') {
      const overshoot = Math.max(0, targetPct - 4);
      setTransition('width 280ms cubic-bezier(0.34, 1.3, 0.64, 1)');
      setDisplayPct(overshoot);
      setHighlight(true);
      const t1 = setTimeout(() => {
        setTransition('width 320ms ease-out');
        setDisplayPct(targetPct);
      }, 280);
      const t2 = setTimeout(() => setHighlight(false), 720);
      // ghost が遅れて追従
      const tGhost = setTimeout(() => setGhostPct(targetPct), 520);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(tGhost);
      };
    }
    if (lastResonance === 'low') {
      setTransition('width 520ms steps(3, end)');
      setDisplayPct(targetPct);
      const tGhost = setTimeout(() => setGhostPct(targetPct), 700);
      return () => clearTimeout(tGhost);
    }
    // steady or initial
    setTransition('width 600ms ease-out');
    setDisplayPct(targetPct);
    const tGhost = setTimeout(() => setGhostPct(targetPct), 700);
    return () => clearTimeout(tGhost);
  }, [targetPct, lastResonance, turnKey, reduced]);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-zinc-500">
        <span>影響力</span>
        <span>{current} / {max}</span>
      </div>
      <div className="relative w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
        {/* Ghost — 旧値からゆっくり追いつく。削れた幅を視認させる */}
        <div
          className="absolute inset-y-0 left-0 h-2 rounded-full bg-zinc-500/40"
          style={{
            width: `${ghostPct}%`,
            transition: 'width 600ms ease-out 200ms',
          }}
          aria-hidden
        />
        {/* Main — resonance に応じてアニメーション */}
        <div
          className={`relative h-2 rounded-full ${highlight ? 'bg-zinc-200' : 'bg-zinc-400'}`}
          style={{ width: `${displayPct}%`, transition }}
        />
      </div>
    </div>
  );
}

// ---- EnemyAvatar ----
// 影響力比率に応じて opacity と saturate を線形補間し、声が薄れていく感を出す。
// strong ヒットでは軽く recoil する。

export function EnemyAvatar({
  emoji,
  lastResonance,
  turnKey,
  influenceRatio = 1,
  size = 'text-3xl',
}: {
  emoji: string;
  lastResonance?: CardResonance | null;
  turnKey?: number;
  /** 影響力比率 (0.0〜1.0)。低いほど "存在感が薄れる" を opacity で表現 */
  influenceRatio?: number;
  size?: string;
}) {
  const reduced = useReducedMotion();
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (reduced || lastResonance !== 'strong') return;
    setScale(0.92);
    const t = setTimeout(() => setScale(1), 220);
    return () => clearTimeout(t);
  }, [lastResonance, turnKey, reduced]);

  // 100% → 1.0、0% → 0.45 で線形補間。完全に消さず、声が確実に残る範囲に。
  const opacity = 0.45 + 0.55 * Math.max(0, Math.min(1, influenceRatio));

  return (
    <span
      className={size}
      style={{
        display: 'inline-block',
        transform: `scale(${scale})`,
        opacity,
        filter: `saturate(${0.6 + 0.4 * influenceRatio})`,
        transition: 'transform 220ms ease-out, opacity 700ms ease-out, filter 700ms ease-out',
        transformOrigin: 'center',
      }}
    >
      {emoji}
    </span>
  );
}

// ---- CardItem ----
// バトル中のスキルカード選択リスト用。直前に使われたときは resonance に応じたグロウを発する。

export function CardItem({
  card,
  isSelected,
  knownResonance,
  glowResonance,
  glowKey,
  onSelect,
}: {
  card: SkillCard;
  isSelected: boolean;
  knownResonance: CardResonance | null;
  /** このカードが直前に使われたときの resonance（B5 グロウ） */
  glowResonance?: CardResonance | null;
  /** グロウを再トリガするためのキー（同じカード連発でも再生） */
  glowKey?: number;
  onSelect: () => void;
}) {
  const glowColor = glowResonance ? RESONANCE_GLOW_COLOR[glowResonance] : undefined;

  return (
    <button
      key={glowKey}
      onClick={onSelect}
      className={`w-full text-left rounded-xl border px-4 py-3 transition-colors ${
        isSelected
          ? 'border-zinc-500 bg-zinc-800'
          : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
      }`}
      style={
        glowColor
          ? {
              color: glowColor,
              animation: 'dojoCardGlow 1100ms ease-out forwards',
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <CardBadge therapyType={card.therapyType} />
          <span className="text-zinc-200 text-sm font-medium">{card.title}</span>
        </div>
        <ResonanceBadge resonance={knownResonance} />
      </div>
      <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2">{card.description}</p>
    </button>
  );
}

// ---- HoldToUseButton ----
// 600ms 押し続けて発火。途中で離すとキャンセル（軽く戻る）。
// 「ちょっとした覚悟」を要する儀式感を作り、同時に誤発火を防ぐ。
// キーボード（Enter/Space）は通常クリックで即発火（アクセシビリティ）。

export function HoldToUseButton({
  onCommit,
  children,
}: {
  onCommit: () => void;
  children: React.ReactNode;
}) {
  const HOLD_MS = 600;
  const [pressing, setPressing] = useState(false);
  const timerRef = useRef<number | null>(null);
  const reduced = useReducedMotion();

  function startHold() {
    if (pressing) return;
    setPressing(true);
    vibrate(5);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPressing(false);
      onCommit();
    }, reduced ? 100 : HOLD_MS);
  }

  function cancelHold() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPressing(false);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          vibrate(5);
          onCommit();
        }
      }}
      className="relative w-full overflow-hidden rounded-xl bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold py-3 text-sm transition-colors select-none touch-none"
      aria-label="このスキルを使う（長押し）"
    >
      {/* fill progress — pressing で 0 → 100% に滑らかに伸び、離すと素早く戻る */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-emerald-300/50"
        style={{
          width: pressing ? '100%' : '0%',
          transition: pressing
            ? `width ${reduced ? 100 : HOLD_MS}ms linear`
            : 'width 140ms ease-out',
        }}
      />
      <span className="relative z-10">
        {pressing ? '実行中…' : children}
      </span>
    </button>
  );
}
