import { useState } from 'react';
import { QuickChips } from '../../components/QuickChips';
import { INSIGHT_CHIPS, appendChip } from '../../data/quickChips';
import type { VirtualEnemy } from '../../domain/dojoTypes';
import { InfluenceBar } from './parts';

export function UnderstandingPhase({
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
