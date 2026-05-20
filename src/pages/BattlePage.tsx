import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { SafetyNotice } from '../components/SafetyNotice';
import { CardBadge } from '../components/CardBadge';
import { EnemyTcgCard } from '../components/EnemyTcgCard';
import type { TurnPip } from '../components/EnemyTcgCard';
import { getScenarioById } from '../data/presetScenarios';
import { getEnemyById } from '../data/presetEnemies';
import { getCards } from '../storage/skillCardStorage';
import { saveSession, getDexEntry, saveDexEntry } from '../storage/dojoStorage';
import { saveQuest } from '../storage/questStorage';
import {
  applyCardToBattle,
  generateRealWorldQuest,
  updateDexEntry,
  getNextAttackLine,
  getKnownResonance,
  getMatchReason,
  suggestNextScenario,
  MAX_TURNS_PER_BATTLE,
} from '../domain/dojoEngine';
import { getDexEntries } from '../storage/dojoStorage';
import { presetScenarios } from '../data/presetScenarios';
import type { BattleSession, BattlePhase, CardResonance, DexEntry } from '../domain/dojoTypes';
import type { SkillCard } from '../domain/skillCardTypes';
import type { PracticeScenario } from '../domain/dojoTypes';
import type { VirtualEnemy } from '../domain/dojoTypes';
import { QuickChips } from '../components/QuickChips';
import { INSIGHT_CHIPS, appendChip } from '../data/quickChips';

// 端末がサポートしていれば軽くバイブする。失敗してもサイレントに無視。
function vibrate(pattern: number | number[]): void {
  if (typeof navigator === 'undefined') return;
  if (!('vibrate' in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* noop */
  }
}

// Respect prefers-reduced-motion for all bar/silhouette animations
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

// Influence bar — animates differently per resonance to telegraph "fit" haptically.
// 主バー (zinc-400) が即座に新しい値へ走り、ゴースト (zinc-500/30) が遅れて追従することで
// 「削れた幅」を一目で視認できる。
function InfluenceBar({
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

// Enemy silhouette — briefly recoils on strong hits, and persistently fades as influence drops
function EnemyAvatar({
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

const RESONANCE_META: Record<CardResonance, { label: string; hint: string; className: string }> = {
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

const UNDISCOVERED_META = {
  label: '未',
  hint: 'まだ試したことのないカード',
  className: 'bg-zinc-900 text-zinc-600 border-zinc-800',
};

// 発見済み strong > steady > 未発見 > low の順。未発見が真ん中に来ることで
// 「探索する余地のあるカード」が自然に上に浮く。
const RESONANCE_WEIGHT_KNOWN: Record<CardResonance, number> = {
  strong: 0,
  steady: 1,
  low: 3,
};
const UNDISCOVERED_WEIGHT = 2;

function resonanceWeight(known: CardResonance | null): number {
  return known === null ? UNDISCOVERED_WEIGHT : RESONANCE_WEIGHT_KNOWN[known];
}

function ResonanceBadge({ resonance }: { resonance: CardResonance | null }) {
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

// Resonance ごとの「ヒットグロウ」CSS color（currentColor で keyframes に渡る）。
const RESONANCE_GLOW_COLOR: Record<CardResonance, string> = {
  strong: 'rgba(52, 211, 153, 0.65)', // emerald-400
  steady: 'rgba(56, 189, 248, 0.55)', // sky-400
  low: 'rgba(161, 161, 170, 0.45)', // zinc-400
};

// Card selection item
function CardItem({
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
  const meta = knownResonance === null ? UNDISCOVERED_META : RESONANCE_META[knownResonance];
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
      {isSelected && (
        <p className="text-zinc-500 text-xs mt-2">{meta.hint}</p>
      )}
    </button>
  );
}

// ---- HoldToUseButton ----
// 600ms 押し続けて発火。途中で離すとキャンセル（軽く戻る）。
// 「ちょっとした覚悟」を要する儀式感を作り、同時に誤発火を防ぐ。
// キーボード（Enter/Space）は通常クリックで即発火（アクセシビリティ）。
function HoldToUseButton({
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
        {pressing ? '押し続ける…' : children}
      </span>
    </button>
  );
}

// ---- Phase: Intro ----
function IntroPhase({
  scenario,
  enemy,
  onStart,
}: {
  scenario: PracticeScenario;
  enemy: VirtualEnemy;
  onStart: () => void;
}) {
  return (
    <div className="space-y-6">
      <SafetyNotice />

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
        <h2 className="text-lg font-semibold text-zinc-100">{scenario.title}</h2>
        <p className="text-zinc-400 text-sm leading-relaxed">{scenario.description}</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex items-center gap-4">
        <span className="text-4xl">{enemy.silhouetteEmoji}</span>
        <div>
          <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">観測対象</div>
          <div className="text-zinc-200 font-semibold">{enemy.name}</div>
          <div className="text-zinc-500 text-xs">{enemy.theme}</div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <p className="text-zinc-500 text-xs leading-relaxed">
          この声を倒すのではなく、どんな場面で現れ、どの応答が役に立つかを観察します。どのカードを使うかは、あなた自身が選べます。
        </p>
      </div>

      <button
        onClick={onStart}
        className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-4 transition-colors"
      >
        観測を始める
      </button>
    </div>
  );
}

// ---- Phase: Battle ----
function BattlePhaseView({
  session,
  enemy,
  cards,
  dexEntry,
  sessionDiscoveries,
  onUseCard,
  battleConcluded,
  onAdvance,
}: {
  session: BattleSession;
  enemy: VirtualEnemy;
  cards: SkillCard[];
  dexEntry: DexEntry | undefined;
  sessionDiscoveries: Record<string, CardResonance>;
  onUseCard: (card: SkillCard) => void;
  /** influence0 or turn-cap で true。card list を CTA に差し替え、narrative を永続表示 */
  battleConcluded: boolean;
  onAdvance: () => void;
}) {
  const [selectedCard, setSelectedCard] = useState<SkillCard | null>(null);
  const [showNarrative, setShowNarrative] = useState(false);
  const [lastNarrative, setLastNarrative] = useState('');

  const lastTurn = session.turns[session.turns.length - 1];
  const influenceRatio = session.currentInfluence / session.maxInfluence;
  const currentAttackLine = getNextAttackLine(enemy, session.turns.length, influenceRatio);

  // ナラティブは自動消去しない — 次のターン or × で閉じる。
  // 効果を読み切る前に消える問題を避ける。
  useEffect(() => {
    if (lastTurn) {
      setLastNarrative(lastTurn.narrativeText);
      setShowNarrative(true);
    }
  }, [lastTurn]);

  function handleSubmit() {
    if (!selectedCard) return;
    onUseCard(selectedCard);
    setSelectedCard(null);
  }

  const isNarrative = showNarrative && !!lastTurn;
  const speechText = isNarrative ? lastNarrative : currentAttackLine;
  // 直前に使ったカードを引いて「なぜ効いたか」を構造的に出す
  const lastUsedCard = lastTurn ? cards.find(c => c.id === lastTurn.cardId) : undefined;
  const matchReason = lastUsedCard ? getMatchReason(lastUsedCard, enemy) : null;
  const speechMeta = isNarrative ? (
    <>
      <ResonanceBadge resonance={lastTurn.resonance} />
      <span className="text-zinc-500 text-[11px]">影響力 -{lastTurn.influenceReduction}</span>
      {matchReason && (
        <span className="text-zinc-400 text-[11px] border border-zinc-700 rounded-full px-2 py-px">
          {matchReason}
        </span>
      )}
    </>
  ) : null;

  // ターンタイムライン用に、使ったカードの療法カラー + resonance を取り出す。
  // cards prop には未使用カードも含まれるので、id で引く小辞書を作る。
  const cardsById = new Map(cards.map(c => [c.id, c]));
  const turnHistory: TurnPip[] = session.turns.map(t => {
    const c = cardsById.get(t.cardId);
    return {
      therapyType: c?.therapyType ?? 'Mixed',
      resonance: t.resonance,
    };
  });

  return (
    <div className="space-y-5">
      {/* Enemy TCG card — sticks to the top of the viewport so the influence bar
          and current voice stay visible while scrolling the card list. */}
      <div className="sticky top-0 z-20 -mx-4 px-4 pt-2 pb-3 bg-zinc-950">
        <EnemyTcgCard
          enemy={enemy}
          portrait={
            <EnemyAvatar
              emoji={enemy.silhouetteEmoji}
              lastResonance={lastTurn?.resonance ?? null}
              turnKey={session.turns.length}
              influenceRatio={influenceRatio}
              size="text-5xl"
            />
          }
          bar={
            <InfluenceBar
              current={session.currentInfluence}
              max={session.maxInfluence}
              lastResonance={lastTurn?.resonance ?? null}
              turnKey={session.turns.length}
            />
          }
          speech={speechText}
          speechMeta={speechMeta}
          speechVariant={isNarrative ? 'narrative' : 'attack'}
          // バトル終了時は閉じさせない（最終ヒットの結果を必ず読ませる）
          onDismissNarrative={
            isNarrative && !battleConcluded ? () => setShowNarrative(false) : undefined
          }
          turnHistory={turnHistory}
          maxTurns={MAX_TURNS_PER_BATTLE}
          lastDamage={
            lastTurn
              ? {
                  value: lastTurn.influenceReduction,
                  resonance: lastTurn.resonance,
                  turnKey: session.turns.length,
                }
              : undefined
          }
        />
      </div>

      {/* Battle-concluded CTA — replaces the card list once influence hits 0 or
          we've used all 5 turns. Forces a deliberate beat for the user to read the
          final narrative before transitioning to the understanding phase. */}
      {battleConcluded && (
        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 space-y-3 text-center">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            {session.currentInfluence <= 0 ? '届いた' : '時間切れ'}
          </div>
          <p className="text-zinc-300 text-sm leading-relaxed">
            {session.currentInfluence <= 0
              ? `${enemy.name} の声が静かになった。最後のヒットの様子は、上の吹き出しで確認できます。`
              : '5ターン使い切った。完全には届かなかったけれど、ここまで向き合ったことは確かに残った。'}
          </p>
          <button
            type="button"
            onClick={onAdvance}
            className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-3 text-sm transition-colors"
            style={{ animation: 'halo-pulse 2.4s ease-in-out infinite' }}
          >
            次へ進む
          </button>
        </div>
      )}

      {/* Card selection — hidden once battle has concluded */}
      <div className={battleConcluded ? 'hidden' : ''}>
        <div className="text-sm font-semibold text-zinc-400 mb-3">スキルカードを選ぶ</div>

        {cards.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center">
            <p className="text-zinc-500 text-sm">カードがありません。ライブラリから追加してください。</p>
          </div>
        ) : (
          <div className="space-y-2">
            {cards.map(card => {
              const known = getKnownResonance(card.id, dexEntry, sessionDiscoveries);
              const hint = known === null ? UNDISCOVERED_META.hint : RESONANCE_META[known].hint;
              const isJustUsed = lastTurn?.cardId === card.id;
              return (
              <div key={card.id}>
                <CardItem
                  card={card}
                  isSelected={selectedCard?.id === card.id}
                  knownResonance={known}
                  glowResonance={isJustUsed ? lastTurn.resonance : null}
                  glowKey={isJustUsed ? session.turns.length : 0}
                  onSelect={() => {
                    if (selectedCard?.id === card.id) {
                      setSelectedCard(null);
                    } else {
                      setSelectedCard(card);
                    }
                  }}
                />

                {/* Worksheet — expanded when selected */}
                {selectedCard?.id === card.id && (
                  <div className="mt-2 bg-zinc-800 border border-zinc-700 rounded-xl p-4 space-y-3">
                    <p className="text-zinc-300 text-sm leading-relaxed">{card.userPrompt}</p>
                    <p className="text-zinc-500 text-xs">{hint}</p>
                    <HoldToUseButton onCommit={handleSubmit}>
                      このスキルを使う（長押し）
                    </HoldToUseButton>
                    <p className="text-center text-[10px] text-zinc-600">
                      ボタンを少し押し続けると発火します
                    </p>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

// ---- Phase: Understanding ----
function UnderstandingPhase({
  enemy,
  onContinue,
}: {
  enemy: VirtualEnemy;
  onContinue: (insight: string) => void;
}) {
  const [insight, setInsight] = useState('');

  return (
    <div className="space-y-6">
      {/* Enemy reveal */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center space-y-3">
        <div className="text-4xl">{enemy.silhouetteEmoji}</div>
        <p className="text-zinc-400 text-sm">
          <span className="text-zinc-200 font-medium">{enemy.name}</span> の声が静かになった
        </p>
        <InfluenceBar current={0} max={100} />
      </div>

      {/* Defense story */}
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5 space-y-3">
        <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
          この声の本当の姿
        </div>
        <p className="text-zinc-300 text-sm leading-relaxed">{enemy.defenseStory}</p>
      </div>

      {/* Insight input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-zinc-400">
          あなたの気づき（任意）
        </label>
        <p className="text-zinc-600 text-xs">
          言葉にならなくてもOK。タグを押すと挿入できます。
        </p>
        <QuickChips
          chips={INSIGHT_CHIPS}
          onPick={chip => setInsight(prev => appendChip(prev, chip))}
        />
        <textarea
          value={insight}
          onChange={e => setInsight(e.target.value)}
          placeholder="（書きたいことがあれば）"
          rows={3}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 text-sm placeholder-zinc-600 resize-none focus:outline-none focus:border-zinc-600"
        />
      </div>

      <button
        onClick={() => onContinue(insight)}
        className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-4 transition-colors"
      >
        次へ
      </button>
    </div>
  );
}

// ---- Phase: Acceptance ----
function AcceptancePhase({
  enemy,
  onAccept,
  onNotYet,
}: {
  enemy: VirtualEnemy;
  onAccept: () => void;
  onNotYet: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <p className="text-zinc-300 text-sm leading-relaxed">
          この声が、あなたを守ろうとしていた防衛本能だったとしたら、どう感じますか？
        </p>
        <p className="text-zinc-500 text-xs leading-relaxed">
          受け入れることは、その行動を正当化するのではありません。ただ、なぜそこにあったのかを、少し理解することです。どちらの気持ちも、今のあなたにとって正直なものです。
        </p>
      </div>

      <div className="space-y-3">
        <button
          onClick={onAccept}
          className="w-full bg-zinc-900 border border-zinc-600 hover:border-zinc-400 text-zinc-200 font-medium rounded-xl py-4 transition-colors"
        >
          受け入れる
        </button>
        <button
          onClick={onNotYet}
          className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 font-medium rounded-xl py-4 transition-colors"
        >
          まだ難しい
        </button>
      </div>

      <p className="text-center text-xs text-zinc-600">
        どちらを選んでも、あなたがここまで向き合ったことは変わりません。
      </p>

      <div className="text-center text-4xl opacity-40">{enemy.silhouetteEmoji}</div>
    </div>
  );
}

// ---- Phase: Complete ----
function CompletePhase({
  session,
  enemy,
  nextScenario,
  onGoDex,
  onGoHome,
  onGoNext,
}: {
  session: BattleSession;
  enemy: VirtualEnemy;
  nextScenario: PracticeScenario | null;
  onGoDex: () => void;
  onGoHome: () => void;
  onGoNext: (scenarioId: string) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Result message */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center space-y-3">
        <div className="text-4xl">
          {session.accepted ? enemy.revealedEmoji : enemy.silhouetteEmoji}
        </div>
        <div className="text-zinc-200 font-semibold">
          {session.accepted
            ? `${enemy.name} を受け入れた`
            : '今日はここまで。また向き合えるときに。'}
        </div>
        {session.accepted && (
          <div className="text-zinc-400 text-sm">
            守ろうとしていた働き: {enemy.acceptedName}
          </div>
        )}
      </div>

      {/* Real world quest */}
      {session.accepted && session.realWorldQuest && (
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            現実クエスト（進行中として保存しました）
          </div>
          <p className="text-zinc-300 text-sm leading-relaxed">{session.realWorldQuest}</p>
          <p className="text-zinc-600 text-xs">
            できたとき・見送ったときに、心道場の「進行中のクエスト」から記録できます。
          </p>
        </div>
      )}

      {/* Player insight recap */}
      {session.playerInsight && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-1">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            あなたの気づき
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">"{session.playerInsight}"</p>
        </div>
      )}

      {/* Next scenario suggestion — shown only after acceptance, never as pressure */}
      {session.accepted && nextScenario && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            今日もう少し向き合うなら
          </div>
          <div className="space-y-1">
            <div className="text-zinc-200 text-sm font-medium">{nextScenario.title}</div>
            <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2">
              {nextScenario.description}
            </p>
          </div>
          <button
            onClick={() => onGoNext(nextScenario.id)}
            className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded-xl py-2.5 text-sm transition-colors"
          >
            次の調査へ
          </button>
        </div>
      )}

      <div className="space-y-3">
        <button
          onClick={onGoDex}
          className="w-full bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-200 font-medium rounded-xl py-3 transition-colors"
        >
          図鑑で確認する
        </button>
        <button
          onClick={onGoHome}
          className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 font-medium rounded-xl py-3 transition-colors"
        >
          {session.accepted ? '今日はここまで' : 'ホームへ'}
        </button>
      </div>
    </div>
  );
}

// ---- Main BattlePage ----
export function BattlePage() {
  const { scenarioId } = useParams<{ scenarioId: string }>();
  const navigate = useNavigate();

  const scenario = scenarioId ? getScenarioById(scenarioId) : undefined;
  const enemy = scenario ? getEnemyById(scenario.enemyId) : undefined;
  const allCards = getCards();

  const [session, setSession] = useState<BattleSession | null>(null);
  const [phase, setPhase] = useState<BattlePhase>('intro');
  const [dexEntry, setDexEntry] = useState<DexEntry | undefined>(undefined);
  const [sessionDiscoveries, setSessionDiscoveries] = useState<Record<string, CardResonance>>({});
  // 影響力 0 / 5ターン到達でも自動遷移せず、ユーザーが narrative を読んでから「次へ」で進む
  const [battleConcluded, setBattleConcluded] = useState(false);

  // Create session on mount or when navigating to a different scenario
  useEffect(() => {
    if (!scenario || !enemy) return;
    const newSession: BattleSession = {
      id: uuidv4(),
      scenarioId: scenario.id,
      enemyId: enemy.id,
      startedAt: new Date().toISOString(),
      phase: 'intro',
      currentInfluence: 100,
      maxInfluence: 100,
      turns: [],
      playerInsight: '',
      accepted: false,
      realWorldQuest: generateRealWorldQuest(scenario.realWorldQuestTemplate, enemy),
    };
    setSession(newSession);
    setPhase('intro');
    setDexEntry(getDexEntry(enemy.id));
    setSessionDiscoveries({});
    setBattleConcluded(false);
  }, [scenario, enemy]);

  // Sort cards by known resonance — undiscovered cards land in the middle so
  // exploration doesn't get buried, and discovered-low sinks naturally to the bottom.
  const availableCards = enemy
    ? [...allCards].sort((a, b) => {
        const aKnown = getKnownResonance(a.id, dexEntry, sessionDiscoveries);
        const bKnown = getKnownResonance(b.id, dexEntry, sessionDiscoveries);
        const diff = resonanceWeight(aKnown) - resonanceWeight(bKnown);
        if (diff !== 0) return diff;
        return a.difficulty - b.difficulty;
      })
    : [];

  if (!scenario || !enemy) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-500 text-sm text-center p-8">
          <p>シナリオが見つかりませんでした。</p>
          <button
            onClick={() => navigate('/dojo')}
            className="mt-4 text-zinc-400 underline text-xs"
          >
            心道場へ戻る
          </button>
        </div>
      </div>
    );
  }

  if (!session) return null;

  function handleStart() {
    setPhase('battle');
    setSession(prev => prev ? { ...prev, phase: 'battle' } : prev);
  }

  function handleUseCard(card: SkillCard) {
    if (!session || !enemy || battleConcluded) return;
    const turn = applyCardToBattle(session, card, enemy);
    // 手応えハプティック — strong は強め、steady は中、low はサイレント
    if (turn.resonance === 'strong') vibrate([18, 40, 12]);
    else if (turn.resonance === 'steady') vibrate(14);
    const newInfluence = turn.influenceAfter;
    const totalTurns = session.turns.length + 1;
    const outOfTurns = totalTurns >= MAX_TURNS_PER_BATTLE;
    const ending = newInfluence <= 0 || outOfTurns;

    // バトルが終わるヒットでも、フェーズはここでは進めない。
    // ユーザーが narrative を読み終えて「次へ」を押したときに understanding に進む。
    const updated: BattleSession = {
      ...session,
      currentInfluence: newInfluence,
      turns: [...session.turns, turn],
      phase: 'battle',
    };
    setSession(updated);
    setSessionDiscoveries(prev => ({ ...prev, [card.id]: turn.resonance }));
    saveSession(updated);
    if (ending) {
      setBattleConcluded(true);
    }
  }

  function handleAdvanceToUnderstanding() {
    if (!session) return;
    setBattleConcluded(false);
    const updated: BattleSession = { ...session, phase: 'understanding' };
    setSession(updated);
    setPhase('understanding');
    saveSession(updated);
  }

  function handleUnderstandingContinue(insight: string) {
    if (!session) return;
    const updated: BattleSession = {
      ...session,
      playerInsight: insight,
      phase: 'acceptance',
    };
    setSession(updated);
    setPhase('acceptance');
    saveSession(updated);
  }

  function handleAccept() {
    if (!session || !enemy) return;
    const now = new Date().toISOString();
    const updated: BattleSession = {
      ...session,
      accepted: true,
      completedAt: now,
      phase: 'complete',
    };
    setSession(updated);
    setPhase('complete');
    saveSession(updated);

    // Update dex
    const existing = getDexEntry(enemy.id);
    const newEntry = updateDexEntry(existing, updated, enemy);
    saveDexEntry(newEntry);

    // Real World Quest を進行中として保存
    if (updated.realWorldQuest) {
      saveQuest({
        id: uuidv4(),
        text: updated.realWorldQuest,
        enemyId: enemy.id,
        scenarioId: scenario!.id,
        battleSessionId: updated.id,
        createdAt: now,
        status: 'pending',
      });
    }
  }

  function handleNotYet() {
    if (!session || !enemy) return;
    const now = new Date().toISOString();
    const updated: BattleSession = {
      ...session,
      accepted: false,
      completedAt: now,
      phase: 'complete',
    };
    setSession(updated);
    setPhase('complete');
    saveSession(updated);

    // Update dex even on "not yet"
    const existing = getDexEntry(enemy.id);
    const newEntry = updateDexEntry(existing, updated, enemy);
    saveDexEntry(newEntry);
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-6 space-y-5">
        {/* Top bar */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dojo')}
            className="text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
          >
            ← 戻る
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-semibold text-zinc-200 truncate">{scenario.title}</h1>
          </div>
        </div>

        {/* Phase content */}
        {phase === 'intro' && (
          <IntroPhase scenario={scenario} enemy={enemy} onStart={handleStart} />
        )}

        {phase === 'battle' && (
          <BattlePhaseView
            session={session}
            enemy={enemy}
            cards={availableCards}
            dexEntry={dexEntry}
            sessionDiscoveries={sessionDiscoveries}
            onUseCard={handleUseCard}
            battleConcluded={battleConcluded}
            onAdvance={handleAdvanceToUnderstanding}
          />
        )}

        {phase === 'understanding' && (
          <UnderstandingPhase
            enemy={enemy}
            onContinue={handleUnderstandingContinue}
          />
        )}

        {phase === 'acceptance' && (
          <AcceptancePhase
            enemy={enemy}
            onAccept={handleAccept}
            onNotYet={handleNotYet}
          />
        )}

        {phase === 'complete' && (
          <CompletePhase
            session={session}
            enemy={enemy}
            nextScenario={
              session.accepted
                ? suggestNextScenario(scenario, presetScenarios, getDexEntries())
                : null
            }
            onGoDex={() => navigate('/dojo/dex')}
            onGoHome={() => navigate('/')}
            onGoNext={id => navigate(`/dojo/battle/${id}`)}
          />
        )}
      </div>
    </div>
  );
}
