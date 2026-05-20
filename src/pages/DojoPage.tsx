import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { presetScenarios } from '../data/presetScenarios';
import { presetEnemies } from '../data/presetEnemies';
import { getDexEntries } from '../storage/dojoStorage';
import { getPendingQuests, updateQuestStatus } from '../storage/questStorage';
import type { DexEntry } from '../domain/dojoTypes';
import type { RealWorldQuest } from '../domain/questTypes';

const DOJO_INTRO_SEEN_KEY = 'coping_deck_dojo_intro_seen';
const LEGACY_DOJO_INTRO_SEEN_KEY = 'coping_deck_arena_intro_seen';

function DifficultyDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3].map(i => (
        <span
          key={i}
          className={`inline-block w-1.5 h-1.5 rounded-full ${
            i <= level ? 'bg-zinc-400' : 'bg-zinc-700'
          }`}
        />
      ))}
    </div>
  );
}

function getResearchStats(entries: DexEntry[]) {
  const observed = presetEnemies.filter(enemy => {
    const entry = entries.find(item => item.enemyId === enemy.id);
    return (entry?.encounterCount ?? 0) > 0;
  }).length;
  const accepted = presetEnemies.filter(enemy => {
    const entry = entries.find(item => item.enemyId === enemy.id);
    return entry?.isAccepted ?? false;
  }).length;

  return {
    observed,
    accepted,
    unobserved: presetEnemies.length - observed,
  };
}

function DojoIntro({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              調査ガイド
            </div>
            <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
              心のパターン調査を始める
            </h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              あなたは、心の中に現れる声を観察する調査員です。声を倒すのではなく、どんな場面で現れ、どの応答が役に立つのかを記録していきます。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-zinc-800/70 border border-zinc-700 rounded-xl p-3">
              <div className="text-zinc-200 text-sm font-semibold mb-1">観察する</div>
              <p className="text-zinc-500 text-xs leading-relaxed">
                シナリオを選び、現れた声のパターンに気づく。
              </p>
            </div>
            <div className="bg-zinc-800/70 border border-zinc-700 rounded-xl p-3">
              <div className="text-zinc-200 text-sm font-semibold mb-1">応答する</div>
              <p className="text-zinc-500 text-xs leading-relaxed">
                スキルカードを使い、距離の取り方を試す。
              </p>
            </div>
            <div className="bg-zinc-800/70 border border-zinc-700 rounded-xl p-3">
              <div className="text-zinc-200 text-sm font-semibold mb-1">記録する</div>
              <p className="text-zinc-500 text-xs leading-relaxed">
                出会ったパターンを図鑑に残す。
              </p>
            </div>
            <div className="bg-zinc-800/70 border border-zinc-700 rounded-xl p-3">
              <div className="text-zinc-200 text-sm font-semibold mb-1">現実へ戻す</div>
              <p className="text-zinc-500 text-xs leading-relaxed">
                今日できる小さな一歩につなげる。
              </p>
            </div>
          </div>

          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-3">
            <p className="text-zinc-500 text-xs leading-relaxed">
              気づく → 応答を選ぶ → 図鑑に記録する → 現実の小さな一歩につなげる
            </p>
          </div>

          <button
            onClick={onStart}
            className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-4 transition-colors"
          >
            調査を始める
          </button>
        </div>
      </div>
    </div>
  );
}

export function DojoPage() {
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(false);
  const [dexEntries, setDexEntries] = useState<DexEntry[]>([]);
  const [pendingQuests, setPendingQuests] = useState<RealWorldQuest[]>([]);
  const [completingQuestId, setCompletingQuestId] = useState<string | null>(null);
  const [carriedToast, setCarriedToast] = useState(false);

  useEffect(() => {
    const seen =
      localStorage.getItem(DOJO_INTRO_SEEN_KEY) === 'true' ||
      localStorage.getItem(LEGACY_DOJO_INTRO_SEEN_KEY) === 'true';
    setShowIntro(!seen);
    setDexEntries(getDexEntries());
    setPendingQuests(getPendingQuests());
  }, []);

  const researchStats = getResearchStats(dexEntries);

  function handleStartResearch() {
    localStorage.setItem(DOJO_INTRO_SEEN_KEY, 'true');
    setShowIntro(false);
  }

  function handleQuestAction(id: string, status: 'done' | 'skipped') {
    updateQuestStatus(id, status);
    if (status === 'done') {
      // Slow the visual removal so the user sees the card "sink" into the journal
      setCompletingQuestId(id);
      setCarriedToast(true);
      setTimeout(() => {
        setPendingQuests(getPendingQuests());
        setCompletingQuestId(null);
      }, 620);
      setTimeout(() => setCarriedToast(false), 2400);
    } else {
      setPendingQuests(getPendingQuests());
    }
  }

  if (showIntro) {
    return <DojoIntro onStart={handleStartResearch} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-24 relative">
      {/* Quest carried toast */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-50"
        style={{
          opacity: carriedToast ? 1 : 0,
          transform: `translate(-50%, ${carriedToast ? '0' : '-8px'})`,
          transition: 'opacity 300ms ease-out, transform 300ms ease-out',
        }}
      >
        {carriedToast && (
          <div className="bg-zinc-100 text-zinc-900 text-xs font-medium rounded-full px-4 py-2 shadow-lg">
            現実に持ち帰った — 図鑑に刻まれました
          </div>
        )}
      </div>

      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">心道場</h1>
          <p className="text-zinc-500 text-sm leading-relaxed">
            ここは、心の中に現れる声のパターンを観察し、スキルカードで応答を試す調査拠点です。
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-zinc-200 font-semibold text-sm">調査状況</h2>
              <p className="text-zinc-500 text-xs mt-0.5">図鑑に記録された心のパターン</p>
            </div>
            <button
              onClick={() => setShowIntro(true)}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 transition-colors"
            >
              調査ガイド
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-zinc-800/70 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{researchStats.observed}</div>
              <div className="text-xs text-zinc-500 mt-0.5">観測済み</div>
            </div>
            <div className="bg-zinc-800/70 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{researchStats.accepted}</div>
              <div className="text-xs text-zinc-500 mt-0.5">受容済み</div>
            </div>
            <div className="bg-zinc-800/70 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{researchStats.unobserved}</div>
              <div className="text-xs text-zinc-500 mt-0.5">未観測</div>
            </div>
          </div>

          <button
            onClick={() => navigate('/dojo/dex')}
            className="w-full flex items-center justify-between bg-zinc-950/60 border border-zinc-800 hover:border-zinc-600 rounded-xl px-4 py-3 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">📖</span>
              <div className="text-left">
                <div className="text-zinc-200 font-semibold text-sm">図鑑を見る</div>
                <div className="text-zinc-500 text-xs">向き合ったパターンの記録</div>
              </div>
            </div>
            <span className="text-zinc-600 text-lg">›</span>
          </button>
        </div>

        {/* Pending quests */}
        {pendingQuests.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div>
              <h2 className="text-zinc-200 font-semibold text-sm">進行中のクエスト</h2>
              <p className="text-zinc-500 text-xs mt-0.5">
                心道場で受け入れたあとに持ち帰った、現実で試す小さな行動
              </p>
            </div>
            <div className="space-y-2">
              {pendingQuests.map(quest => {
                const isCompleting = completingQuestId === quest.id;
                return (
                  <div
                    key={quest.id}
                    className="bg-zinc-950/60 border border-zinc-800 rounded-xl px-3 py-3 space-y-2"
                    style={{
                      transition: 'opacity 500ms ease-out, transform 500ms ease-out',
                      opacity: isCompleting ? 0 : 1,
                      transform: isCompleting ? 'translateY(6px)' : 'translateY(0)',
                    }}
                  >
                    <p className="text-zinc-200 text-sm leading-relaxed">{quest.text}</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuestAction(quest.id, 'done')}
                        disabled={isCompleting}
                        className="text-xs font-medium text-zinc-200 bg-zinc-700 hover:bg-zinc-600 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50"
                      >
                        できた
                      </button>
                      <button
                        onClick={() => handleQuestAction(quest.id, 'skipped')}
                        disabled={isCompleting}
                        className="text-xs font-medium text-zinc-400 border border-zinc-700 hover:border-zinc-500 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50"
                      >
                        見送る
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Scenario list */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-400 mb-3">調査ケースを選ぶ</h2>
          <div className="space-y-2">
            {presetScenarios.map(scenario => {
              const enemy = presetEnemies.find(e => e.id === scenario.enemyId);
              if (!enemy) return null;
              return (
                <button
                  key={scenario.id}
                  onClick={() => navigate(`/dojo/battle/${scenario.id}`)}
                  className="w-full text-left bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl px-4 py-4 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-zinc-100 font-medium text-sm">{scenario.title}</span>
                      </div>
                      <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2 mb-2">
                        {scenario.description}
                      </p>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-base">{enemy.silhouetteEmoji}</span>
                        <span className="text-zinc-500">観測対象: {enemy.name}</span>
                        <span className="text-zinc-700">強度</span>
                        <DifficultyDots level={scenario.difficulty} />
                      </div>
                    </div>
                    <span className="text-zinc-600 text-lg flex-shrink-0">›</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
