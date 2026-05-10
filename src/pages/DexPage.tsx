import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { presetEnemies } from '../data/presetEnemies';
import { getDexEntries } from '../storage/arenaStorage';
import type { DexEntry } from '../domain/arenaTypes';

interface DexDetailProps {
  enemyId: string;
  entry: DexEntry;
  onClose: () => void;
}

function DexDetail({ enemyId, entry, onClose }: DexDetailProps) {
  const enemy = presetEnemies.find(e => e.id === enemyId);
  if (!enemy) return null;

  return (
    <div className="fixed inset-0 bg-zinc-950/90 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="text-3xl mb-2">{enemy.revealedEmoji}</div>
              <h2 className="text-xl font-bold text-zinc-100">{enemy.name}</h2>
              <p className="text-zinc-400 text-sm">仲間名: {enemy.befriendedName}</p>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-300 text-xl px-2"
            >
              ✕
            </button>
          </div>

          {/* Theme */}
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">テーマ</div>
            <p className="text-zinc-300 text-sm">{enemy.theme}</p>
          </div>

          {/* Defense story */}
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">本当の姿</div>
            <p className="text-zinc-300 text-sm leading-relaxed">{enemy.defenseStory}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-zinc-800 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{entry.encounterCount}</div>
              <div className="text-xs text-zinc-500">出会い回数</div>
            </div>
            <div className="bg-zinc-800 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-zinc-100">{entry.befriendCount}</div>
              <div className="text-xs text-zinc-500">仲間にした回数</div>
            </div>
          </div>

          {/* Insights */}
          {entry.playerInsights.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">あなたの気づき</div>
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
          {entry.realWorldQuestsCompleted.length > 0 && (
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
            <p className="text-zinc-500 text-xs">出会った防衛機制の記録</p>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-3">
          {presetEnemies.map(enemy => {
            const entry = entries.find(e => e.enemyId === enemy.id);
            const encountered = (entry?.encounterCount ?? 0) > 0;
            const befriended = entry?.isBefriended ?? false;

            return (
              <button
                key={enemy.id}
                onClick={() => {
                  if (befriended && entry) {
                    setSelectedEnemyId(enemy.id);
                  }
                }}
                disabled={!befriended}
                className={`text-left bg-zinc-900 border rounded-xl p-4 transition-colors ${
                  befriended
                    ? 'border-zinc-700 hover:border-zinc-500 cursor-pointer'
                    : 'border-zinc-800 cursor-default'
                }`}
              >
                {/* Emoji */}
                <div className={`text-3xl mb-3 ${befriended ? '' : encountered ? 'opacity-40' : 'opacity-20'}`}>
                  {befriended ? enemy.revealedEmoji : enemy.silhouetteEmoji}
                </div>

                {/* Name */}
                <div className="text-sm font-medium text-zinc-200 mb-1">
                  {enemy.name}
                </div>

                {/* Info */}
                {befriended ? (
                  <div className="space-y-1">
                    <div className="text-xs text-zinc-400">{enemy.befriendedName}</div>
                    <div className="text-xs text-zinc-500">{enemy.theme}</div>
                    {entry && (
                      <div className="text-xs text-zinc-600 mt-1">
                        出会い {entry.encounterCount}回
                      </div>
                    )}
                  </div>
                ) : encountered ? (
                  <div className="space-y-1">
                    <div className="text-xs text-zinc-600">???</div>
                    <div className="text-xs text-zinc-700">まだ仲間になっていない</div>
                    {entry && (
                      <div className="text-xs text-zinc-700 mt-1">
                        出会い {entry.encounterCount}回
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="text-xs text-zinc-700">???</div>
                    <div className="text-xs text-zinc-700">まだ出会っていない</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">凡例</div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>🌱</span>
            <span>仲間になった — タップで詳細を見る</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="opacity-40">🐉</span>
            <span>出会ったが、まだ仲間ではない</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="opacity-20">🪞</span>
            <span>まだ出会っていない</span>
          </div>
        </div>
      </div>

      {/* Detail modal */}
      {selectedEnemyId && selectedEntry && (
        <DexDetail
          enemyId={selectedEnemyId}
          entry={selectedEntry}
          onClose={() => setSelectedEnemyId(null)}
        />
      )}
    </div>
  );
}
