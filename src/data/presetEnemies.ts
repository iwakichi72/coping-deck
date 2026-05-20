import type { VirtualEnemy } from '../domain/dojoTypes';

export const presetEnemies: VirtualEnemy[] = [
  {
    id: 'enemy-001',
    name: '全部ダメドラゴン',
    acceptedName: '現実チェッカー',
    enemyType: 'inner-critic',
    theme: '全か無かの思考',
    defenseStory:
      'このドラゴンは、あなたがまた深く傷つかないよう、先に「全部ダメだ」と言い続けていたのかもしれない。小さな失敗が大きな痛みになる前に、諦めさせようとする防衛本能だった。',
    attackLines: [
      '1つ失敗したなら、全部ダメだった気がする',
      'どうせうまくいかない気がする、やめておきたい',
      '他の人は普通にできているのに',
      '今さら変われるわけがない',
    ],
    weakenedLines: [
      '...本当に、全部ダメだろうか',
      'うまくいかなかった部分はあるけど、全部ではないかも',
      '他の人と比べるのは、フェアじゃないかもしれない',
    ],
    breakingLines: [
      '...言いすぎたかもしれない',
      '声が、小さくなっていく',
      'もう、強くは言い切れない',
    ],
    triggeredEmotions: ['自責', '落ち込み', '不安'],
    recommendedSkillCardIds: ['preset-001', 'preset-002', 'preset-003'],
    scenarioTags: ['仕事', '失敗', '自己批判'],
    silhouetteEmoji: '🐉',
    revealedEmoji: '🔍',
  },
  {
    id: 'enemy-002',
    name: '回避の霧',
    acceptedName: '休息の精霊',
    enemyType: 'avoidance',
    theme: '回避と先延ばし',
    defenseStory:
      'この霧は、あなたが圧倒されないよう、目の前のことを見えにくくしていたのかもしれない。圧倒的な状況から守るための、心の自動シャットダウン機能だった。',
    attackLines: [
      '今日じゃなくていい、明日でいい',
      'やっても意味がない気がする',
      '考えるだけで疲れる',
      '完璧な状態になってからやろう',
    ],
    weakenedLines: [
      '...本当に、今日じゃなくていいのか',
      '5分だけなら、近づけるかもしれない',
      '少し見てみるくらい、できるかも',
    ],
    breakingLines: [
      '霧が、薄くなってきた',
      '見えないふりは、もう難しい',
      '体が、少し動きそうだ',
    ],
    triggeredEmotions: ['回避', '無気力', '焦り'],
    recommendedSkillCardIds: ['preset-012', 'preset-013', 'preset-009'],
    scenarioTags: ['行動', '先延ばし', '無気力'],
    silhouetteEmoji: '🌫️',
    revealedEmoji: '🌿',
  },
  {
    id: 'enemy-003',
    name: '衝動の波',
    acceptedName: '行動の波',
    enemyType: 'impulse',
    theme: '衝動と感情的反応',
    defenseStory:
      'この波は、溜まったエネルギーや感情をすぐに解放しようとする衝動だった。今すぐ動かないと間に合わないという切迫感は、本当は何か大切なものを守りたかったサインかもしれない。',
    attackLines: [
      '今すぐ返信しないといけない',
      'この怒りをすぐに伝えないと落ち着かない',
      '待てない、今決めないといけない',
      '後で後悔する前に今すぐやれ',
    ],
    weakenedLines: [
      '...本当に、今すぐ?',
      '90秒だけ、待ってみてもいい',
      '一呼吸入れる余地は、あるかも',
    ],
    breakingLines: [
      '波が、引いていく',
      '...急ぐ必要、なかったのかもしれない',
      '落ち着き始めている',
    ],
    triggeredEmotions: ['怒り', '焦り', '不安'],
    recommendedSkillCardIds: ['preset-005', 'preset-006', 'preset-007'],
    scenarioTags: ['怒り', '衝動', '感情調整'],
    silhouetteEmoji: '🌊',
    revealedEmoji: '⚡',
  },
  {
    id: 'enemy-004',
    name: '完璧主義の鎧',
    acceptedName: '基準の守人',
    enemyType: 'perfectionism',
    theme: '完璧主義と過剰な基準',
    defenseStory:
      'この鎧は、批判や失望から身を守るために、先に完璧な基準を課していたのかもしれない。「完璧でなければ攻撃される」という経験から学んだ防衛だった。',
    attackLines: [
      'これじゃまだ足りない',
      '中途半端なら出さない方がいい',
      'もっとやれるはず、まだ手を抜いている',
      '完璧になってから見せよう',
    ],
    weakenedLines: [
      '...60点でも、出せる気がする',
      '完璧じゃなくても、進める',
      '足りない部分は、後で直せばいい',
    ],
    breakingLines: [
      '鎧が、少し緩む',
      '...完璧じゃなくても、大丈夫かもしれない',
      '出してしまえば、何かが動く',
    ],
    triggeredEmotions: ['不安', '自責', '焦り'],
    recommendedSkillCardIds: ['preset-004', 'preset-003', 'preset-010'],
    scenarioTags: ['完璧主義', '基準', '提出'],
    silhouetteEmoji: '🛡️',
    revealedEmoji: '⚖️',
  },
  {
    id: 'enemy-005',
    name: '反芻ループ',
    acceptedName: '記憶の蔵書家',
    enemyType: 'rumination',
    theme: '反芻思考と過去の後悔',
    defenseStory:
      'このループは、同じ失敗や後悔を繰り返し再生することで、次に同じ痛みに会わないよう学ぼうとしていたのかもしれない。過去を何度も分析することは、未来を守ろうとする本能だった。',
    attackLines: [
      'あのときなぜああしてしまったのか',
      'あの言葉は余計だった、取り消せたら',
      'ずっと頭から離れない',
      '考え続ければ答えが出るはずだ',
    ],
    weakenedLines: [
      '...同じことを考えても、答えは出ない',
      'もう十分、見たかもしれない',
      '今、別のことを見てもいい',
    ],
    breakingLines: [
      'ループが、緩んでいく',
      '...ここに置いておいてもいい',
      '頭の中の音量が、下がっている',
    ],
    triggeredEmotions: ['落ち込み', '自責', '不安'],
    recommendedSkillCardIds: ['preset-010', 'preset-008', 'preset-001'],
    scenarioTags: ['反芻', '過去', '後悔'],
    silhouetteEmoji: '🔄',
    revealedEmoji: '📚',
  },
  {
    id: 'enemy-006',
    name: '比較の鏡',
    acceptedName: '成長の観察者',
    enemyType: 'comparison',
    theme: '他者比較と自己評価',
    defenseStory:
      'この鏡は、他の人と自分を比べることで、自分の位置を確認しようとしていたのかもしれない。「自分は十分か」という問いへの答えを、外の世界に探し続けていた。',
    attackLines: [
      'あの人はもうこんなに進んでいる',
      '同じ年なのに差がついてしまった',
      '自分だけ取り残されている',
      'みんな普通にできているのに',
    ],
    weakenedLines: [
      '...あの人の事情は、自分には分からない',
      '比べる対象が、違うのかもしれない',
      '1週間前の自分とは、確かに変わっている',
    ],
    breakingLines: [
      '鏡が、曇り始める',
      '...物差しは、外にあるとは限らない',
      '比べる手が、止まりかけている',
    ],
    triggeredEmotions: ['落ち込み', '孤独', '不安'],
    recommendedSkillCardIds: ['preset-011', 'preset-002', 'preset-014'],
    scenarioTags: ['比較', 'SNS', '孤独'],
    silhouetteEmoji: '🪞',
    revealedEmoji: '🌱',
  },
];

export function getEnemyById(id: string): VirtualEnemy | undefined {
  return presetEnemies.find(e => e.id === id);
}
