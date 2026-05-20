import type {
  VirtualEnemy,
  BattleSession,
  BattleTurn,
  DexEntry,
  CardResonance,
  DiscoveredResonance,
  PracticeScenario,
} from './dojoTypes';
import type { SkillCard } from './skillCardTypes';

/**
 * 「使ってから分かる」のための表示用ヘルパ。
 * 過去の図鑑記録 + 現在セッションの発見をマージして、まだ使ったことのない
 * カードについては null を返す（呼び出し側は「未発見」として描画）。
 */
export function getKnownResonance(
  cardId: string,
  dexEntry: DexEntry | undefined,
  sessionDiscoveries: Record<string, CardResonance>
): CardResonance | null {
  return (
    sessionDiscoveries[cardId] ??
    dexEntry?.discoveredResonance?.[cardId]?.resonance ??
    null
  );
}

// 療法タイプ → 「この手法は何か」の自然な日本語ラベル。
// narrative の理由タグ（B1）に使う。語感は「学術的すぎず、でも構造を示せる」を狙う。
const THERAPY_METHOD_LABEL: Record<string, string> = {
  CBT: '認知の再構成',
  DBT: 'マインドフルネス',
  ACT: '受容と距離',
  BehavioralActivation: '行動の活性化',
  Mixed: '統合的アプローチ',
};

/**
 * 「なぜ効いたか」を構造的に説明する短いタグ。
 * 例: 「自責 × 認知の再構成」「衝動 × マインドフルネス」「別角度の受容と距離」。
 * card と enemy の交点（感情→状況の順）を見て、なければ手法のみ。
 */
export function getMatchReason(card: SkillCard, enemy: VirtualEnemy): string {
  const method = THERAPY_METHOD_LABEL[card.therapyType] ?? '別角度の試み';
  const sharedEmotion = card.targetEmotions.find(e => enemy.triggeredEmotions.includes(e));
  if (sharedEmotion) return `${sharedEmotion} × ${method}`;
  const sharedTag = card.scenarioTags.find(t => enemy.scenarioTags.includes(t));
  if (sharedTag) return `${sharedTag} × ${method}`;
  return `別角度の${method}`;
}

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

  // 相性ごとに独立レンジ。「届きにくい」(low) は明確に削りが弱いことを体感させる。
  // 5 ターン × 全 low = 25〜50 にしかならず、決め手にはならない設計。
  if (resonance === 'strong') {
    return Math.floor(Math.random() * 9) + 26; // 26-34
  }
  if (resonance === 'steady') {
    return Math.floor(Math.random() * 9) + 18; // 18-26
  }
  return Math.floor(Math.random() * 6) + 5; // 5-10 (low)
}

/**
 * 1バトルで使えるターン上限。
 * 平均的な reduction は 12〜34（resonance / card.difficulty による）なので、
 * 5 ターンだと「相性の良いカードを 1〜2 回見つけられないと届かない」設計。
 */
export const MAX_TURNS_PER_BATTLE = 5;

export function generateNarrativeText(
  card: SkillCard,
  enemy: VirtualEnemy,
  influenceAfter: number,
  resonance: CardResonance,
  isFinalTurn: boolean = false
): string {
  if (influenceAfter <= 0) {
    return `${enemy.name} の声が静かになった。${card.title} を通して、少し距離を取れた。`;
  }

  // ターン上限に達したが influence が残っている場合 — 「届ききらなかった」を素直に伝える
  if (isFinalTurn) {
    const lines = [
      '今日はここまで届いた。完全には消えなかったけれど、距離は少し取れた。',
      'これ以上は、今日は無理にやらなくていい。残った声と、一度向き合ってみよう。',
      '時間切れ。完全じゃなくても、向き合えた分は確かにある。',
    ];
    return lines[Math.floor(Math.random() * lines.length)];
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

/**
 * 影響力の残量に応じて敵の声のトーンを 3 段階で切り替える。
 * - 66%以上: 強い声（attackLines）
 * - 33-66%: 揺らぎ（weakenedLines）
 * - 0-33%: 立ち止まり（breakingLines）
 * 旧データとの互換のため、weakened/breaking が未定義なら attackLines にフォールバック。
 */
export function getNextAttackLine(
  enemy: VirtualEnemy,
  turnNumber: number,
  influenceRatio: number = 1
): string {
  const pool =
    influenceRatio <= 0.33 && enemy.breakingLines?.length
      ? enemy.breakingLines
      : influenceRatio <= 0.66 && enemy.weakenedLines?.length
        ? enemy.weakenedLines
        : enemy.attackLines;
  return pool[turnNumber % pool.length];
}

export function generateRealWorldQuest(template: string, enemy: VirtualEnemy): string {
  return template
    .replace('{enemyName}', enemy.name)
    .replace('{acceptedName}', enemy.acceptedName);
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

  // セッション内で使われたカードの相性を per-card で記録（発見性のための共有メモ）
  const newDiscovered: Record<string, DiscoveredResonance> = {
    ...(existing?.discoveredResonance ?? {}),
  };
  for (const turn of session.turns) {
    const prior = newDiscovered[turn.cardId];
    newDiscovered[turn.cardId] = {
      resonance: turn.resonance,
      firstAt: prior?.firstAt ?? now,
      hitCount: (prior?.hitCount ?? 0) + 1,
    };
  }

  return {
    enemyId: enemy.id,
    firstEncounteredAt: existing?.firstEncounteredAt ?? now,
    lastEncounteredAt: now,
    encounterCount: (existing?.encounterCount ?? 0) + 1,
    acceptCount: (existing?.acceptCount ?? 0) + (session.accepted ? 1 : 0),
    isAccepted: existing?.isAccepted || session.accepted,
    playerInsights: newInsights,
    effectiveCardIds: newEffectiveCardIds,
    realWorldQuestsCompleted: newQuestsCompleted,
    discoveredResonance: newDiscovered,
  };
}

/**
 * 完了画面で「次の調査ケース」として控えめに1件提案する。
 * 押し付けにならないよう、未観測 → 出会いが浅い既観測の順で選び、
 * 連戦を勧める表現は呼び出し側のUIで抑える。
 */
export function suggestNextScenario(
  currentScenario: PracticeScenario,
  scenarios: PracticeScenario[],
  dexEntries: DexEntry[]
): PracticeScenario | null {
  const others = scenarios.filter(s => s.id !== currentScenario.id);
  if (others.length === 0) return null;

  const accepted = new Set(dexEntries.filter(e => e.isAccepted).map(e => e.enemyId));
  const everEncountered = new Set(
    dexEntries.filter(e => e.encounterCount > 0).map(e => e.enemyId)
  );

  const sharesEmotion = (s: PracticeScenario) =>
    s.targetEmotions.some(em => currentScenario.targetEmotions.includes(em));

  // 1. 未観測 × 感情が重なる
  const unobservedNear = others.find(s => !everEncountered.has(s.enemyId) && sharesEmotion(s));
  if (unobservedNear) return unobservedNear;

  // 2. 未観測 × 難易度が近い
  const unobservedByDifficulty = [...others]
    .filter(s => !everEncountered.has(s.enemyId))
    .sort(
      (a, b) =>
        Math.abs(a.difficulty - currentScenario.difficulty) -
        Math.abs(b.difficulty - currentScenario.difficulty)
    )[0];
  if (unobservedByDifficulty) return unobservedByDifficulty;

  // 3. 既観測だが未受容
  const encounteredButNotAccepted = others.find(s => !accepted.has(s.enemyId));
  if (encounteredButNotAccepted) return encounteredButNotAccepted;

  // 全て受容済みなら推薦を出さない（達成圧を作らない）
  return null;
}

export function applyCardToBattle(
  session: BattleSession,
  card: SkillCard,
  enemy: VirtualEnemy
): BattleTurn {
  const turnNumber = session.turns.length;
  const influenceBefore = session.currentInfluence;
  const influenceRatio = influenceBefore / session.maxInfluence;
  const attackLine = getNextAttackLine(enemy, turnNumber, influenceRatio);
  const resonance = getCardResonance(card, enemy);
  const reduction = calculateInfluenceReduction(card, enemy);
  const influenceAfter = Math.max(0, influenceBefore - reduction);
  const influenceReduction = influenceBefore - influenceAfter;
  const isFinalTurn = turnNumber + 1 >= MAX_TURNS_PER_BATTLE;
  const narrativeText = generateNarrativeText(
    card,
    enemy,
    influenceAfter,
    resonance,
    isFinalTurn
  );

  return {
    turnNumber,
    attackLine,
    cardId: card.id,
    cardTitle: card.title,
    narrativeText,
    resonance,
    influenceReduction,
    influenceBefore,
    influenceAfter,
  };
}
