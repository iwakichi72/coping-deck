import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { presetEnemies } from '../data/presetEnemies';
import { getDexEntries } from '../storage/arenaStorage';
import type { DexEntry } from '../domain/arenaTypes';

interface DexDetailProps {
  enemyId: string;
  entry: DexEntry | undefined;
  onClose: () => void;
}

function DexDetail({ enemyId, entry, onClose }: DexDetailProps) {
  const enemy = presetEnemies.find(e => e.id === enemyId);
  if (!enemy) return null;

  const encounterCount = entry?.encounterCount ?? 0;
  const acceptCount = entry?.acceptCount ?? 0;
  const isAccepted = entry?.isAccepted ?? false;

  return (
    <div className="fixed inset-0 bg-zinc-950/90 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="text-3xl mb-2">{enemy.silhouetteEmoji}</div>
              <h2 className="text-xl font-bold text-zinc-100">{enemy.name}</h2>
              <p className="text-zinc-500 text-xs mt-0.5">{enemy.theme}</p>
              {isAccepted && (
                <p className="text-zinc-400 text-sm mt-2">
                  守ろうとしていた働き: {enemy.acceptedName}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-300 text-xl px-2"
            >
              ✕
            </button>
          </div>

          {/* Defense story */}
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
              この声が守ろうとしていたもの
            </div>
            <p className="text-zinc-300 text-sm leading-relaxed">{enemy.defenseStory}</p>
            <p className="text-zinc-600 text-xs leading-relaxed mt-2">
              敵を消したり仲間にしたりするのではなく、ただそこにあると認めるための記録です。
            </p>
          </div>

          {/* Attack lines preview */}
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
              よく出る声
            </div>
            <div className="space-y-1">
              {enemy.attackLines.slice(0, 3).map((line, i) => (
                <div key={i} className="bg-zinc-800 rounded-lg px-3 py-2">
                  <p className="text-zinc-300 text-xs leading-relaxed italic">「{line}」</p>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-zinc-800 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{encounterCount}</div>
              <div className="text-xs text-zinc-500">出会った回数</div>
            </div>
            <div className="bg-zinc-800 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{acceptCount}</div>
              <div className="text-xs text-zinc-500">受け入れた回数</div>
            </div>
          </div>

          {/* Insights */}
          {entry && entry.playerInsights.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                あなたの気づき
              </div>
              <div className="space-y-2">
                {entry.playerInsights.map((insight, i) => (
                  <div key={i} className="bg-zinc-800 rounded-lg px-3 py-2">
                    <p className="text-zinc-300 text-sm leading-relaxed">"{insight}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quests completed */}
          {entry && entry.realWorldQuestsCompleted.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                完了した現実クエスト
              </div>
              <div className="space-y-1">
                {entry.realWorldQuestsCompleted.map((quest, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-zinc-400 text-xs mt-0.5">✓</span>
                    <p className="text-zinc-400 text-xs">{quest}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl py-3 text-sm font-medium transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}

export function DexPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<DexEntry[]>([]);
  const [selectedEnemyId, setSelectedEnemyId] = useState<string | null>(null);

  useEffect(() => {
    setEntries(getDexEntries());
  }, []);

  const selectedEntry = selectedEnemyId
    ? entries.find(e => e.enemyId === selectedEnemyId)
    : undefined;

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/arena')}
            className="text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            ← 戻る
          </button>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">図鑑</h1>
            <p className="text-zinc-500 text-xs">向き合ったパターンの記録</p>
          </div>
        </div>

        {/* Intro note */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
          <p className="text-zinc-400 text-xs leading-relaxed">
            ここに並ぶのは「倒す敵」でも「仲間化する相手」でもありません。
            敵のまま、ただそこにあると認めるための記録です。
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-3">
          {presetEnemies.map(enemy => {
            const entry = entries.find(e => e.enemyId === enemy.id);
            const encountered = (entry?.encounterCount ?? 0) > 0;
            const accepted = entry?.isAccepted ?? false;

            return (
              <button
                key={enemy.id}
                onClick={() => setSelectedEnemyId(enemy.id)}
                className="text-left bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-4 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-3xl">{enemy.silhouetteEmoji}</div>
                  {accepted && (
                    <span
                      className="text-[10px] font-medium text-zinc-400 bg-zinc-800 border border-zinc-700 rounded-full px-2 py-0.5"
                      aria-label="受け入れたことのあるパターン"
                    >
                      受容済
                    </span>
                  )}
                </div>

                <div className="text-sm font-medium text-zinc-200 mb-1">{enemy.name}</div>
                <div className="text-xs text-zinc-500">{enemy.theme}</div>

                {entry && (
                  <div className="text-xs text-zinc-600 mt-2">
                    出会い {entry.encounterCount}回 / 受容 {entry.acceptCount}回
                  </div>
                )}
                {!encountered && (
                  <div className="text-xs text-zinc-600 mt-2">まだ出会っていない</div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">凡例</div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="text-[10px] font-medium text-zinc-400 bg-zinc-800 border border-zinc-700 rounded-full px-2 py-0.5">受容済</span>
            <span>一度でも受け入れたことのあるパターン</span>
          </div>
          <div className="text-xs text-zinc-500">
            タップでパターンの解説、声、過去の気づきを見られます。
          </div>
        </div>
      </div>

      {/* Detail modal */}
      {selectedEnemyId && (
        <DexDetail
          enemyId={selectedEnemyId}
          entry={selectedEntry}
          onClose={() => setSelectedEnemyId(null)}
        />
      )}
    </div>
  );
}
