import { SafetyNotice } from '../../components/SafetyNotice';
import type { PracticeScenario, VirtualEnemy } from '../../domain/dojoTypes';

export function IntroPhase({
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
