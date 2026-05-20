import { useState, useEffect } from 'react';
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

// Influence bar — animates differently per resonance to telegraph "fit" haptically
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
  const [transition, setTransition] = useState('width 500ms ease-out');
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    if (reduced) {
      setTransition('width 200ms linear');
      setDisplayPct(targetPct);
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
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    if (lastResonance === 'low') {
      setTransition('width 520ms steps(3, end)');
      setDisplayPct(targetPct);
      return;
    }
    // steady or initial
    setTransition('width 600ms ease-out');
    setDisplayPct(targetPct);
  }, [targetPct, lastResonance, turnKey, reduced]);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-zinc-500">
        <span>影響力</span>
        <span>{current} / {max}</span>
      </div>
      <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
        <div
          className={`h-2 rounded-full ${highlight ? 'bg-zinc-200' : 'bg-zinc-400'}`}
          style={{ width: `${displayPct}%`, transition }}
        />
      </div>
    </div>
  );
}

// Enemy silhouette — briefly recoils on strong hits
function EnemyAvatar({
  emoji,
  lastResonance,
  turnKey,
  size = 'text-3xl',
}: {
  emoji: string;
  lastResonance?: CardResonance | null;
  turnKey?: number;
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

  return (
    <span
      className={size}
      style={{
        display: 'inline-block',
        transform: `scale(${scale})`,
        transition: 'transform 220ms ease-out',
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
}: {
  session: BattleSession;
  enemy: VirtualEnemy;
  cards: SkillCard[];
  dexEntry: DexEntry | undefined;
  sessionDiscoveries: Record<string, CardResonance>;
  onUseCard: (card: SkillCard) => void;
}) {
  const [selectedCard, setSelectedCard] = useState<SkillCard | null>(null);
  const [showNarrative, setShowNarrative] = useState(false);
  const [lastNarrative, setLastNarrative] = useState('');

  const lastTurn = session.turns[session.turns.length - 1];
  const influenceRatio = session.currentInfluence / session.maxInfluence;
  const currentAttackLine = getNextAttackLine(enemy, session.turns.length, influenceRatio);

  useEffect(() => {
    if (lastTurn) {
      setLastNarrative(lastTurn.narrativeText);
      setShowNarrative(true);
      const timer = setTimeout(() => setShowNarrative(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastTurn]);

  function handleSubmit() {
    if (!selectedCard) return;
    onUseCard(selectedCard);
    setSelectedCard(null);
  }

  const isNarrative = showNarrative && !!lastTurn;
  const speechText = isNarrative ? lastNarrative : currentAttackLine;
  const speechMeta = isNarrative ? (
    <>
      <ResonanceBadge resonance={lastTurn.resonance} />
      <span className="text-zinc-500 text-[11px]">影響力 -{lastTurn.influenceReduction}</span>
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

      {/* Card selection */}
      <div>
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
                    <button
                      onClick={handleSubmit}
                      className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-3 text-sm transition-colors"
                    >
                      このスキルを使う
                    </button>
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
    if (!session || !enemy) return;
    const turn = applyCardToBattle(session, card, enemy);
    const newInfluence = turn.influenceAfter;
    const totalTurns = session.turns.length + 1;
    const outOfTurns = totalTurns >= MAX_TURNS_PER_BATTLE;
    const newPhase: BattlePhase = newInfluence <= 0 || outOfTurns ? 'understanding' : 'battle';

    const updated: BattleSession = {
      ...session,
      currentInfluence: newInfluence,
      turns: [...session.turns, turn],
      phase: newPhase,
    };
    setSession(updated);
    setPhase(newPhase);
    // Record the discovery so the badge + sort update immediately in this session,
    // even before the dex entry is persisted at acceptance time.
    setSessionDiscoveries(prev => ({ ...prev, [card.id]: turn.resonance }));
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
