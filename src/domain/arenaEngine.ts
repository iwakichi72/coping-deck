import type { VirtualEnemy, BattleSession, BattleTurn, DexEntry, CardResonance } from './arenaTypes';
import type { SkillCard } from './skillCardTypes';

export function getCardResonance(card: SkillCard, enemy: VirtualEnemy): CardResonance {
  if (enemy.recommendedSkillCardIds.includes(card.id)) {
    return 'strong';
  }

  const sharesEmotion = card.targetEmotions.some(emotion =>
    enemy.triggeredEmotions.includes(emotion)
  );
  const sharesScenarioTag = card.scenarioTags.some(tag =>
    enemy.scenarioTags.includes(tag)
  );

  return sharesEmotion || sharesScenarioTag ? 'steady' : 'low';
}

export function calculateInfluenceReduction(card: SkillCard, enemy: VirtualEnemy): number {
  const resonance = getCardResonance(card, enemy);
  const base = Math.floor(Math.random() * 9) + 12; // 12-20

  if (resonance === 'strong') return base + 14;
  if (resonance === 'steady') return base + 6;
  return base;
}

export function generateNarrativeText(
  card: SkillCard,
  enemy: VirtualEnemy,
  influenceAfter: number,
  resonance: CardResonance
): string {
  if (influenceAfter <= 0) {
    return `${enemy.name} の声が静かになった。${card.title} を通して、少し距離を取れた。`;
  }

  if (resonance === 'strong') {
    const lines = [
      `${card.title} がこの声によく噛み合った。影響力が大きくゆるんだ。`,
      `このパターンには ${card.title} が通じやすい。声の輪郭が少し見えてきた。`,
      `${enemy.name} の言い分に、別の見方を差し込めた。`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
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

  if (resonance === 'low') {
    const lines = [
      '少し変化はあった。別の角度のカードも試せそうだ。',
      'このカードだけでは、まだ声の芯には届きにくいかもしれない。',
      '探りながら進んでいる。次は感情や状況に近いカードを選んでもよさそうだ。',
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  const lines = [
    'スキルが少し通じた。声との距離ができつつある。',
    '手応えがある。次の声にも応答してみよう。',
    '声が少し小さくなった。選び方は悪くない。',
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
  const resonance = getCardResonance(card, enemy);
  const reduction = calculateInfluenceReduction(card, enemy);
  const influenceBefore = session.currentInfluence;
  const influenceAfter = Math.max(0, influenceBefore - reduction);
  const influenceReduction = influenceBefore - influenceAfter;
  const narrativeText = generateNarrativeText(card, enemy, influenceAfter, resonance);

  return {
    turnNumber,
    attackLine,
    cardId: card.id,
    cardTitle: card.title,
    workInput,
    narrativeText,
    resonance,
    influenceReduction,
    influenceBefore,
    influenceAfter,
  };
}
