import type { PracticeScenario } from '../domain/arenaTypes';

export const presetScenarios: PracticeScenario[] = [
  {
    id: 'scenario-001',
    title: '仕事で指摘された夜',
    description:
      '今日、職場でフィードバックを受けた。頭では「改善のためのアドバイスだ」とわかっている。でも家に帰ると、あの言葉がグルグルと頭を回り始める。「自分はダメだ」という声が大きくなってくる。',
    enemyId: 'enemy-001',
    targetEmotions: ['自責', '落ち込み', '不安'],
    difficulty: 2,
    realWorldQuestTemplate: '今日、小さくうまくいったことを1つだけメモに書く',
  },
  {
    id: 'scenario-002',
    title: '締め切りを前に動けない',
    description:
      '明日が締め切りなのに、何も手につかない。やらなければと思うほど、体が重くなる。画面を開いても何も書けず、時間だけが過ぎていく。',
    enemyId: 'enemy-002',
    targetEmotions: ['回避', '焦り', '無気力'],
    difficulty: 2,
    realWorldQuestTemplate: '今日、5分だけ{enemyName}に会いにいく（避けていたことに少しだけ近づく）',
  },
  {
    id: 'scenario-003',
    title: 'メッセージへの衝動的な返信',
    description:
      '受け取ったメッセージに、カッとなった。すぐに返信したい衝動がある。でも送ったら後悔するかもしれないとも思っている。この感情をどうすればいいかわからない。',
    enemyId: 'enemy-003',
    targetEmotions: ['怒り', '焦り'],
    difficulty: 2,
    realWorldQuestTemplate: '次に衝動を感じたとき、90秒だけ待ってみる',
  },
  {
    id: 'scenario-004',
    title: '提出前の終わらない見直し',
    description:
      '作業はほぼ終わっている。でも提出できない。「まだ足りない部分があるかもしれない」という感覚が消えない。何度も見直しているのに、満足できない。',
    enemyId: 'enemy-004',
    targetEmotions: ['不安', '焦り', '自責'],
    difficulty: 2,
    realWorldQuestTemplate: '今日の作業を「完璧」ではなく「60点で十分」と決めて取り組む',
  },
  {
    id: 'scenario-005',
    title: 'あのときの言葉が頭から離れない',
    description:
      '先週誰かに言ってしまった言葉が、ずっと頭の中で再生されている。「なぜあんなことを言ったんだろう」「取り消せたら」という思いが繰り返す。',
    enemyId: 'enemy-005',
    targetEmotions: ['落ち込み', '自責'],
    difficulty: 2,
    realWorldQuestTemplate: '今日、頭の中のループを紙に書き出して「ここに置いておく」と言う',
  },
  {
    id: 'scenario-006',
    title: 'SNSで誰かの近況を見た後',
    description:
      '何気なくSNSを見ていたら、知り合いの近況が目に入った。うまくいっているように見える投稿。自分と比べてしまって、少し気持ちが沈んでいる。',
    enemyId: 'enemy-006',
    targetEmotions: ['落ち込み', '孤独'],
    difficulty: 1,
    realWorldQuestTemplate: '今日、他の人ではなく「1週間前の自分」と比べて、変化を1つ見つける',
  },
  {
    id: 'scenario-007',
    title: 'うまくいかない日が続いている',
    description:
      '最近、何をやってもうまくいかない。小さなミスが重なって、「自分には無理なんじゃないか」という気持ちが強くなっている。頑張っているのに、報われない気がする。',
    enemyId: 'enemy-001',
    targetEmotions: ['自責', '落ち込み', '無気力'],
    difficulty: 3,
    realWorldQuestTemplate: '今日、小さくうまくいったことを1つだけメモに書く',
  },
  {
    id: 'scenario-008',
    title: 'やらなければと思うほど動けない',
    description:
      'やるべきことはわかっている。でも体が動かない。「やらなければ」という焦りと、「でも動けない」という現実の間で、どんどん自分を責めてしまっている。',
    enemyId: 'enemy-002',
    targetEmotions: ['回避', '焦り', '自責'],
    difficulty: 3,
    realWorldQuestTemplate: '今日、5分だけ{enemyName}に会いにいく（避けていたことに少しだけ近づく）',
  },
];

export function getScenarioById(id: string): PracticeScenario | undefined {
  return presetScenarios.find(s => s.id === id);
}
