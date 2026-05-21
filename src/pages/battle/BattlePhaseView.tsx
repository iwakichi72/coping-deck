import { useEffect, useState } from 'react';
import { EnemyTcgCard } from '../../components/EnemyTcgCard';
import type { TurnPip } from '../../components/EnemyTcgCard';
import {
  MAX_TURNS_PER_BATTLE,
  getKnownResonance,
  getMatchReason,
  getNextAttackLine,
} from '../../domain/dojoEngine';
import type {
  BattleSession,
  CardResonance,
  DexEntry,
  VirtualEnemy,
} from '../../domain/dojoTypes';
import type { SkillCard } from '../../domain/skillCardTypes';
import {
  CardItem,
  EnemyAvatar,
  HoldToUseButton,
  InfluenceBar,
  ResonanceBadge,
} from './parts';

export function BattlePhaseView({
  session,
  enemy,
  cards,
  dexEntry,
  sessionDiscoveries,
  onUseCard,
  battleConcluded,
  onAdvance,
}: {
  session: BattleSession;
  enemy: VirtualEnemy;
  cards: SkillCard[];
  dexEntry: DexEntry | undefined;
  sessionDiscoveries: Record<string, CardResonance>;
  onUseCard: (card: SkillCard) => void;
  /** influence0 or turn-cap で true。card list を CTA に差し替え、narrative を永続表示 */
  battleConcluded: boolean;
  onAdvance: () => void;
}) {
  const [selectedCard, setSelectedCard] = useState<SkillCard | null>(null);
  const [showNarrative, setShowNarrative] = useState(false);
  const [lastNarrative, setLastNarrative] = useState('');

  const lastTurn = session.turns[session.turns.length - 1];
  const influenceRatio = session.currentInfluence / session.maxInfluence;
  const currentAttackLine = getNextAttackLine(enemy, session.turns.length, influenceRatio);

  // ナラティブは自動消去しない — 次のターン or × で閉じる。
  // 効果を読み切る前に消える問題を避ける。
  useEffect(() => {
    if (lastTurn) {
      setLastNarrative(lastTurn.narrativeText);
      setShowNarrative(true);
    }
  }, [lastTurn]);

  function handleSubmit() {
    if (!selectedCard) return;
    onUseCard(selectedCard);
    setSelectedCard(null);
  }

  const isNarrative = showNarrative && !!lastTurn;
  const speechText = isNarrative ? lastNarrative : currentAttackLine;
  // 直前に使ったカードを引いて「なぜ効いたか」を構造的に出す
  const lastUsedCard = lastTurn ? cards.find(c => c.id === lastTurn.cardId) : undefined;
  const matchReason = lastUsedCard ? getMatchReason(lastUsedCard, enemy) : null;
  const speechMeta = isNarrative ? (
    <>
      <ResonanceBadge resonance={lastTurn.resonance} />
      <span className="text-zinc-500 text-[11px]">影響力 -{lastTurn.influenceReduction}</span>
      {matchReason && (
        <span className="text-zinc-400 text-[11px] border border-zinc-700 rounded-full px-2 py-px">
          {matchReason}
        </span>
      )}
    </>
  ) : null;

  // ターンタイムライン用に、使ったカードの療法カラー + resonance を取り出す。
  // cards prop には未使用カードも含まれるので、id で引く小辞書を作る。
  const cardsById = new Map(cards.map(c => [c.id, c]));
  const turnHistory: TurnPip[] = session.turns.map(t => {
    const c = cardsById.get(t.cardId);
    return {
      therapyType: c?.therapyType ?? 'Mixed',
      resonance: t.resonance,
    };
  });

  return (
    <div className="space-y-5">
      {/* Enemy TCG card — sticks to the top of the viewport so the influence bar
          and current voice stay visible while scrolling the card list. */}
      <div className="sticky top-0 z-20 -mx-4 px-4 pt-2 pb-3 bg-zinc-950">
        <EnemyTcgCard
          enemy={enemy}
          portrait={
            <EnemyAvatar
              emoji={enemy.silhouetteEmoji}
              lastResonance={lastTurn?.resonance ?? null}
              turnKey={session.turns.length}
              influenceRatio={influenceRatio}
              size="text-5xl"
            />
          }
          bar={
            <InfluenceBar
              current={session.currentInfluence}
              max={session.maxInfluence}
              lastResonance={lastTurn?.resonance ?? null}
              turnKey={session.turns.length}
            />
          }
          speech={speechText}
          speechMeta={speechMeta}
          speechVariant={isNarrative ? 'narrative' : 'attack'}
          // バトル終了時は閉じさせない（最終ヒットの結果を必ず読ませる）
          onDismissNarrative={
            isNarrative && !battleConcluded ? () => setShowNarrative(false) : undefined
          }
          turnHistory={turnHistory}
          maxTurns={MAX_TURNS_PER_BATTLE}
          lastDamage={
            lastTurn
              ? {
                  value: lastTurn.influenceReduction,
                  resonance: lastTurn.resonance,
                  turnKey: session.turns.length,
                }
              : undefined
          }
        />
      </div>

      {/* Battle-concluded CTA — replaces the card list once influence hits 0 or
          we've used all 5 turns. Forces a deliberate beat for the user to read the
          final narrative before transitioning to the understanding phase. */}
      {battleConcluded && (
        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 space-y-3 text-center">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            {session.currentInfluence <= 0 ? '届いた' : '時間切れ'}
          </div>
          <p className="text-zinc-300 text-sm leading-relaxed">
            {session.currentInfluence <= 0
              ? `${enemy.name} の声が静かになった。最後のヒットの様子は、上の吹き出しで確認できます。`
              : '5ターン使い切った。完全には届かなかったけれど、ここまで向き合ったことは確かに残った。'}
          </p>
          <button
            type="button"
            onClick={onAdvance}
            className="w-full bg-zinc-200 hover:bg-zinc-100 text-zinc-900 font-semibold rounded-xl py-3 text-sm transition-colors"
            style={{ animation: 'halo-pulse 2.4s ease-in-out infinite' }}
          >
            次へ進む
          </button>
        </div>
      )}

      {/* Card selection — hidden once battle has concluded */}
      <div className={battleConcluded ? 'hidden' : ''}>
        <div className="text-sm font-semibold text-zinc-400 mb-3">スキルカードを選ぶ</div>

        {cards.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center">
            <p className="text-zinc-500 text-sm">カードがありません。ライブラリから追加してください。</p>
          </div>
        ) : (
          <div className="space-y-2">
            {cards.map(card => {
              const known = getKnownResonance(card.id, dexEntry, sessionDiscoveries);
              const isJustUsed = lastTurn?.cardId === card.id;
              return (
              <div key={card.id}>
                <CardItem
                  card={card}
                  isSelected={selectedCard?.id === card.id}
                  knownResonance={known}
                  glowResonance={isJustUsed ? lastTurn.resonance : null}
                  glowKey={isJustUsed ? session.turns.length : 0}
                  onSelect={() => {
                    if (selectedCard?.id === card.id) {
                      setSelectedCard(null);
                    } else {
                      setSelectedCard(card);
                    }
                  }}
                />

                {/* Worksheet — expanded when selected */}
                {selectedCard?.id === card.id && (
                  <div className="mt-2 bg-zinc-800 border border-zinc-700 rounded-xl p-4 space-y-3">
                    <p className="text-zinc-300 text-sm leading-relaxed">{card.userPrompt}</p>
                    <HoldToUseButton onCommit={handleSubmit}>
                      このスキルを使う
                    </HoldToUseButton>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
