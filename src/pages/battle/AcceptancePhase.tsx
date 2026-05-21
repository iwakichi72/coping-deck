import type { VirtualEnemy } from '../../domain/dojoTypes';

export function AcceptancePhase({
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
