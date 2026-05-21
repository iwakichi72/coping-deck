import type {
  BattleSession,
  PracticeScenario,
  VirtualEnemy,
} from '../../domain/dojoTypes';

export function CompletePhase({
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
