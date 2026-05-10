import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { SafetyNotice } from '../components/SafetyNotice';
import { CardBadge } from '../components/CardBadge';
import { getScenarioById } from '../data/presetScenarios';
import { getEnemyById } from '../data/presetEnemies';
import { getCards, getCardById } from '../storage/skillCardStorage';
import { saveSession, getDexEntry } from '../storage/arenaStorage';
import { saveDexEntry } from '../storage/arenaStorage';
import { applyCardToBattle, generateRealWorldQuest, updateDexEntry, getNextAttackLine, getCardResonance } from '../domain/arenaEngine';
import type { BattleSession, BattlePhase, CardResonance } from '../domain/arenaTypes';
import type { SkillCard } from '../domain/skillCardTypes';
import type { PracticeScenario } from '../domain/arenaTypes';
import type { VirtualEnemy } from '../domain/arenaTypes';
import { isUnlocked, unlockCards } from '../storage/unlockStorage';

// Influence bar component
function InfluenceBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-zinc-500">
        <span>影響力</span>
        <span>{current} / {max}</span>
      </div>
      <div className="w-full bg-zinc-800 rounded-full h-2">
        <div
          className="bg-zinc-400 h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

const RESONANCE_META: Record<CardResonance, { label: string; hint: string; className: string }> = {
  strong: {
    label: '相性◎',
    hint: 'この声に特に合うカード',
    className: 'bg-emerald-950/50 text-emerald-300 border-emerald-800/70',
  },
  steady: {
    label: '相性○',
    hint: '感情や状況が近いカード',
    className: 'bg-sky-950/50 text-sky-300 border-sky-800/70',
  },
  low: {
    label: '探索',
    hint: '別角度から試すカード',
    className: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  },
};

const RESONANCE_WEIGHT: Record<CardResonance, number> = {
  strong: 0,
  steady: 1,
  low: 2,
};

function ResonanceBadge({ resonance }: { resonance: CardResonance }) {
  const meta = RESONANCE_META[resonance];
  return (
    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.className}`}>
      {meta.label}
    </span>
  );
}

// Card selection item
function CardItem({
  card,
  isSelected,
  resonance,
  onSelect,
}: {
  card: SkillCard;
  isSelected: boolean;
  resonance: CardResonance;
  onSelect: () => void;
}) {
  const resonanceMeta = RESONANCE_META[resonance];

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-xl border px-4 py-3 transition-colors ${
        isSelected
          ? 'border-zinc-500 bg-zinc-800'
          : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <CardBadge therapyType={card.therapyType} />
          <span className="text-zinc-200 text-sm font-medium">{card.title}</span>
        </div>
        <ResonanceBadge resonance={resonance} />
      </div>
      <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2">{card.description}</p>
      {isSelected && (
        <p className="text-zinc-500 text-xs mt-2">{resonanceMeta.hint}</p>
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
          <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">出現する防衛機制</div>
          <div className="text-zinc-200 font-semibold">{enemy.name}</div>
          <div className="text-zinc-500 text-xs">{enemy.theme}</div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <p className="text-zinc-500 text-xs leading-relaxed">
          スキルカードを使って、この声に向き合いましょう。目標は倒すことではなく、理解することです。どのカードを使うかは、あなた自身が選べます。
        </p>
      </div>

      <button
        onClick={onStart}
        className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-4 transition-colors"
      >
        向き合う
      </button>
    </div>
  );
}

// ---- Phase: Battle ----
function BattlePhaseView({
  session,
  enemy,
  cards,
  onUseCard,
}: {
  session: BattleSession;
  enemy: VirtualEnemy;
  cards: SkillCard[];
  onUseCard: (card: SkillCard, workInput: string) => void;
}) {
  const [selectedCard, setSelectedCard] = useState<SkillCard | null>(null);
  const [workInput, setWorkInput] = useState('');
  const [showNarrative, setShowNarrative] = useState(false);
  const [lastNarrative, setLastNarrative] = useState('');

  const currentAttackLine = getNextAttackLine(enemy, session.turns.length);
  const lastTurn = session.turns[session.turns.length - 1];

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
    onUseCard(selectedCard, workInput);
    setSelectedCard(null);
    setWorkInput('');
  }

  return (
    <div className="space-y-5">
      {/* Enemy area */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{enemy.silhouetteEmoji}</span>
          <div className="flex-1">
            <div className="text-zinc-200 font-semibold text-sm mb-2">{enemy.name}</div>
            <InfluenceBar current={session.currentInfluence} max={session.maxInfluence} />
          </div>
        </div>

        {/* Attack line */}
        <div className="bg-zinc-800 rounded-xl px-4 py-3">
          <div className="text-xs text-zinc-500 mb-1">声</div>
          <p className="text-zinc-200 text-sm leading-relaxed italic">「{currentAttackLine}」</p>
        </div>

        {/* Narrative feedback */}
        {showNarrative && (
          <div className="bg-zinc-800/60 border border-zinc-700 rounded-lg px-4 py-2 transition-opacity">
            <div className="flex items-center gap-2 mb-1">
              <ResonanceBadge resonance={lastTurn.resonance} />
              <span className="text-zinc-500 text-[11px]">影響力 -{lastTurn.influenceReduction}</span>
            </div>
            <p className="text-zinc-400 text-xs">{lastNarrative}</p>
          </div>
        )}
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
            {cards.map(card => (
              <div key={card.id}>
                <CardItem
                  card={card}
                  isSelected={selectedCard?.id === card.id}
                  resonance={getCardResonance(card, enemy)}
                  onSelect={() => {
                    if (selectedCard?.id === card.id) {
                      setSelectedCard(null);
                      setWorkInput('');
                    } else {
                      setSelectedCard(card);
                      setWorkInput('');
                    }
                  }}
                />

                {/* Worksheet — expanded when selected */}
                {selectedCard?.id === card.id && (
                  <div className="mt-2 bg-zinc-800 border border-zinc-700 rounded-xl p-4 space-y-3">
                    <p className="text-zinc-300 text-sm leading-relaxed">{card.userPrompt}</p>
                    <p className="text-zinc-500 text-xs">
                      {RESONANCE_META[getCardResonance(card, enemy)].hint}
                    </p>
                    <textarea
                      value={workInput}
                      onChange={e => setWorkInput(e.target.value)}
                      placeholder="ここに書いてみましょう（任意）"
                      rows={3}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-200 text-sm placeholder-zinc-600 resize-none focus:outline-none focus:border-zinc-500"
                    />
                    <button
                      onClick={handleSubmit}
                      className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-3 text-sm transition-colors"
                    >
                      このスキルを使う
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Turn count */}
      <div className="text-center text-xs text-zinc-600">
        ターン {session.turns.length + 1}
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
          あなたの気づきを書く（任意）
        </label>
        <textarea
          value={insight}
          onChange={e => setInsight(e.target.value)}
          placeholder="気づいたことがあれば、自由に書いてください"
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
  newlyUnlockedCards,
  onGoDex,
  onGoHome,
}: {
  session: BattleSession;
  enemy: VirtualEnemy;
  newlyUnlockedCards: SkillCard[];
  onGoDex: () => void;
  onGoHome: () => void;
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
            ? `${enemy.name} が仲間になった`
            : '今日はここまで。また向き合えるときに。'}
        </div>
        {session.accepted && (
          <div className="text-zinc-400 text-sm">仲間名: {enemy.befriendedName}</div>
        )}
      </div>

      {/* Newly unlocked cards notification */}
      {session.accepted && newlyUnlockedCards.length > 0 && (
        <div className="bg-zinc-800 rounded-xl p-4 mt-4">
          <p className="text-sm text-zinc-400 mb-2">✨ 新しいカードが解放されました</p>
          {newlyUnlockedCards.map(card => (
            <div key={card.id} className="text-zinc-200 text-sm">🃏 {card.title}</div>
          ))}
        </div>
      )}

      {/* Real world quest */}
      {session.realWorldQuest && (
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            現実クエスト
          </div>
          <p className="text-zinc-300 text-sm leading-relaxed">{session.realWorldQuest}</p>
          <p className="text-zinc-600 text-xs">できたときに、また戻ってきてください。</p>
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
          ホームへ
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

  // Only show cards that are unlocked (or non-preset generator cards)
  const availableCards = enemy
    ? allCards
      .filter(card => isUnlocked(card.id))
      .sort((a, b) => {
        const resonanceDiff =
          RESONANCE_WEIGHT[getCardResonance(a, enemy)] -
          RESONANCE_WEIGHT[getCardResonance(b, enemy)];
        if (resonanceDiff !== 0) return resonanceDiff;
        return a.difficulty - b.difficulty;
      })
    : [];

  const [session, setSession] = useState<BattleSession | null>(null);
  const [phase, setPhase] = useState<BattlePhase>('intro');
  const [newlyUnlockedCards, setNewlyUnlockedCards] = useState<SkillCard[]>([]);

  // Create session on mount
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
  }, [scenario, enemy]);

  if (!scenario || !enemy) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-500 text-sm text-center p-8">
          <p>シナリオが見つかりませんでした。</p>
          <button
            onClick={() => navigate('/arena')}
            className="mt-4 text-zinc-400 underline text-xs"
          >
            アリーナへ戻る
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

  function handleUseCard(card: SkillCard, workInput: string) {
    if (!session || !enemy) return;
    const turn = applyCardToBattle(session, card, enemy, workInput);
    const newInfluence = turn.influenceAfter;
    const newPhase: BattlePhase = newInfluence <= 0 ? 'understanding' : 'battle';

    const updated: BattleSession = {
      ...session,
      currentInfluence: newInfluence,
      turns: [...session.turns, turn],
      phase: newPhase,
    };
    setSession(updated);
    setPhase(newPhase);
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

    // Unlock cards associated with this enemy
    const toUnlock = enemy.unlocksCardIds;
    unlockCards(toUnlock);

    // Resolve the newly unlocked card objects for display
    const unlocked = toUnlock
      .map(id => getCardById(id))
      .filter((c): c is SkillCard => c !== undefined);
    setNewlyUnlockedCards(unlocked);

    // Update dex
    const existing = getDexEntry(enemy.id);
    const newEntry = updateDexEntry(existing, updated, enemy);
    saveDexEntry(newEntry);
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
            onClick={() => navigate('/arena')}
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
          <>
            <SafetyNotice />
            <BattlePhaseView
              session={session}
              enemy={enemy}
              cards={availableCards}
              onUseCard={handleUseCard}
            />
          </>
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
            newlyUnlockedCards={newlyUnlockedCards}
            onGoDex={() => navigate('/arena/dex')}
            onGoHome={() => navigate('/')}
          />
        )}
      </div>
    </div>
  );
}
