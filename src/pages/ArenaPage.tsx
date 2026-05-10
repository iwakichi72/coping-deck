import { useNavigate } from 'react-router-dom';
import { presetScenarios } from '../data/presetScenarios';
import { presetEnemies } from '../data/presetEnemies';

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

export function ArenaPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8 space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">練習アリーナ</h1>
          <p className="text-zinc-500 text-sm leading-relaxed">
            認知の歪みを「敵」として可視化し、スキルカードで向き合う練習の場所。倒すのではなく、理解して仲間にすることが目標です。
          </p>
        </div>

        {/* Dex button */}
        <button
          onClick={() => navigate('/arena/dex')}
          className="w-full flex items-center justify-between bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl px-4 py-3 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">📖</span>
            <div className="text-left">
              <div className="text-zinc-200 font-semibold text-sm">図鑑を見る</div>
              <div className="text-zinc-500 text-xs">出会った防衛機制の記録</div>
            </div>
          </div>
          <span className="text-zinc-600 text-lg">›</span>
        </button>

        {/* Scenario list */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-400 mb-3">シナリオを選ぶ</h2>
          <div className="space-y-2">
            {presetScenarios.map(scenario => {
              const enemy = presetEnemies.find(e => e.id === scenario.enemyId);
              if (!enemy) return null;
              return (
                <button
                  key={scenario.id}
                  onClick={() => navigate(`/arena/battle/${scenario.id}`)}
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
                      <div className="flex items-center gap-3">
                        <span className="text-base">{enemy.silhouetteEmoji}</span>
                        <span className="text-zinc-500 text-xs">{enemy.name}</span>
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
