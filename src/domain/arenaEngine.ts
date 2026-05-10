import type { VirtualEnemy, BattleSession, BattleTurn, DexEntry } from './arenaTypes';
import type { SkillCard } from './skillCardTypes';

export function calculateInfluenceReduction(card: SkillCard, enemy: VirtualEnemy): number {
  const isRecommended = enemy.recommendedSkillCardIds.includes(card.id);
  const base = Math.floor(Math.random() * 15) + 10; // 10-25
  return isRecommended ? base + 10 : base;
}

export function generateNarrativeText(
  _card: SkillCard,
  _enemy: VirtualEnemy,
  influenceAfter: number
): string {
  if (influenceAfter <= 0) {
    return '声が完全に静まった。何かが変わった気がする。';
  }
  if (influenceAfter <= 20) {
    const lines = [
      '影響力がほとんど消えていく。もう少しだ。',
      '声が遠くなっている。かすかに聞こえるだけになった。',
      'スキルが深く通じた。終わりが近い。',
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (influenceAfter <= 50) {
    const lines = [
      'スキルが通じた。声が少し遠くなった。',
      '手応えを感じた。影響力が弱まりつつある。',
      '少し息ができるようになった気がする。',
      'その言葉の力が薄れてきた。',
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  const lines = [
    'スキルを使った。少し変化があった。',
    '効果がある。続けよう。',
    '声がわずかに小さくなった。',
    '一歩進んだ感覚がある。',
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

export function getNextAttackLine(enemy: VirtualEnemy, turnNumber: number): string {
  return enemy.attackLines[turnNumber % enemy.attackLines.length];
}

export function generateRealWorldQuest(template: string, enemy: VirtualEnemy): string {
  return template
    .replace('{enemyName}', enemy.name)
    .replace('{befriendedName}', enemy.befriendedName);
}

export function updateDexEntry(
  existing: DexEntry | undefined,
  session: BattleSession,
  enemy: VirtualEnemy
): DexEntry {
  const now = new Date().toISOString();

  const usedCardIds = session.turns.map(t => t.cardId);
  const newEffectiveCardIds = existing
    ? Array.from(new Set([...existing.effectiveCardIds, ...usedCardIds]))
    : Array.from(new Set(usedCardIds));

  const newInsights: string[] = existing ? [...existing.playerInsights] : [];
  if (session.playerInsight.trim()) {
    newInsights.push(session.playerInsight.trim());
  }

  const newQuestsCompleted: string[] = existing
    ? [...existing.realWorldQuestsCompleted]
    : [];
  if (session.accepted && session.realWorldQuest) {
    newQuestsCompleted.push(session.realWorldQuest);
  }

  return {
    enemyId: enemy.id,
    firstEncounteredAt: existing?.firstEncounteredAt ?? now,
    lastEncounteredAt: now,
    encounterCount: (existing?.encounterCount ?? 0) + 1,
    befriendCount: (existing?.befriendCount ?? 0) + (session.accepted ? 1 : 0),
    isBefriended: existing?.isBefriended || session.accepted,
    playerInsights: newInsights,
    effectiveCardIds: newEffectiveCardIds,
    realWorldQuestsCompleted: newQuestsCompleted,
  };
}

export function applyCardToBattle(
  session: BattleSession,
  card: SkillCard,
  enemy: VirtualEnemy,
  workInput: string
): BattleTurn {
  const turnNumber = session.turns.length;
  const attackLine = getNextAttackLine(enemy, turnNumber);
  const reduction = calculateInfluenceReduction(card, enemy);
  const influenceBefore = session.currentInfluence;
  const influenceAfter = Math.max(0, influenceBefore - reduction);
  const narrativeText = generateNarrativeText(card, enemy, influenceAfter);

  return {
    turnNumber,
    attackLine,
    cardId: card.id,
    cardTitle: card.title,
    workInput,
    narrativeText,
    influenceBefore,
    influenceAfter,
  };
}
