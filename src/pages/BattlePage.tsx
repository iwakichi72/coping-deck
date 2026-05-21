import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { presetScenarios, getScenarioById } from '../data/presetScenarios';
import { getEnemyById } from '../data/presetEnemies';
import {
  applyCardToBattle,
  generateRealWorldQuest,
  getKnownResonance,
  suggestNextScenario,
  updateDexEntry,
  MAX_TURNS_PER_BATTLE,
} from '../domain/dojoEngine';
import type {
  BattlePhase,
  BattleSession,
  CardResonance,
  DexEntry,
} from '../domain/dojoTypes';
import type { SkillCard } from '../domain/skillCardTypes';
import { getCards } from '../storage/skillCardStorage';
import {
  getDexEntries,
  getDexEntry,
  saveDexEntry,
  saveSession,
} from '../storage/dojoStorage';
import { saveQuest } from '../storage/questStorage';
import { AcceptancePhase } from './battle/AcceptancePhase';
import { BattlePhaseView } from './battle/BattlePhaseView';
import { CompletePhase } from './battle/CompletePhase';
import { IntroPhase } from './battle/IntroPhase';
import { UnderstandingPhase } from './battle/UnderstandingPhase';
import { resonanceWeight } from './battle/resonance';
import { vibrate } from './battle/motion';

/**
 * 5 つの phase を順番に進めるオーケストレータ。
 * 各 phase の UI は ./battle/ 配下に分かれており、ここでは
 * session state と遷移ハンドラだけを持つ。
 */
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
