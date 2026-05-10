import { v4 as uuidv4 } from 'uuid';
import type { SkillCard, TherapyType, EmotionType, Difficulty } from './skillCardTypes';

export interface GeneratorInput {
  theme: string;
  targetEmotions: EmotionType[];
  therapyType: TherapyType;
  difficulty: Difficulty;
  count: number;
}

interface CardTemplate {
  titleVariants: string[];
  descriptionTemplate: string;
  whenToUseTemplate: string;
  stepsVariants: string[][];
  userPromptVariants: string[];
  exampleTemplate: string;
  caution: string;
  practiceHints: string[];
  scenarioTags: string[];
}

const CBT_TEMPLATES: CardTemplate[] = [
  {
    titleVariants: [
      '証拠を探す',
      '証拠の整理',
      '思い込みを確認する',
      '認知の点検',
      '根拠チェック',
    ],
    descriptionTemplate:
      '「{theme}」に関する思い込みに対して、実際の証拠を確認することで、より現実的な見方を探すスキル',
    whenToUseTemplate: '{theme}に関する{emotion}が強く、思考が一方向に固まっているとき',
    stepsVariants: [
      [
        '今の思い込みを一文で書き出す',
        'その考えを支持する証拠を書く',
        'その考えに反する証拠を書く',
        '両方の証拠を見て、より現実的な見方を書く',
      ],
      [
        '自分が信じていることを一文で書く',
        'なぜそう思うのか、具体的な根拠を書く',
        '別の見方が可能な証拠を探す',
        '証拠全体を踏まえた、バランスのある見方を書く',
      ],
    ],
    userPromptVariants: [
      '今、{theme}についてどんな思い込みがありますか？',
      '{theme}に関して「絶対こうだ」と感じていることは何ですか？',
    ],
    exampleTemplate:
      '「{theme}でうまくいかなかった→すべてダメだという思い込み→うまくいった部分もあると気づく」',
    caution: '証拠を集める際、自己批判を強めないよう注意する',
    practiceHints: ['紙に書くと思考が整理されやすい', '感情が落ち着いているときに練習する'],
    scenarioTags: ['認知再構成', '証拠確認', '思考'],
  },
  {
    titleVariants: [
      '別の解釈を探す',
      '視点を変える',
      '解釈の幅を広げる',
      '思考の柔軟化',
      '多角的視点',
    ],
    descriptionTemplate:
      '「{theme}」に関する状況を多角的に捉え直し、別の解釈の可能性を見つけるスキル',
    whenToUseTemplate: '{theme}に関して{emotion}を感じ、解釈が一方向に固まっているとき',
    stepsVariants: [
      [
        '今の解釈を書く',
        '別の5つの解釈の可能性を書く',
        '各解釈の可能性（%）を考える',
        '最も現実的な解釈を選ぶ',
      ],
      [
        '起きた出来事を事実のみで書く',
        '自分の解釈を書く',
        '他の人はどう解釈するか考える',
        '最もバランスのとれた解釈をまとめる',
      ],
    ],
    userPromptVariants: [
      '{theme}について、別の見方はできますか？',
      'もし別の人がこの状況を見たら、どう解釈するでしょうか？',
    ],
    exampleTemplate:
      '「{theme}で批判された→自分が悪い（解釈）→相手の状況や基準の違いかもしれない（別の解釈）」',
    caution: '無理に前向きな解釈を探さなくていい。可能性を広げることが目的',
    practiceHints: ['5つ以上の解釈を書くと柔軟になりやすい', '信頼できる人の視点を借りる'],
    scenarioTags: ['解釈', '視点転換', '認知'],
  },
  {
    titleVariants: [
      '友人への言葉',
      '友人に伝えるなら',
      'セルフコンパッション',
      '自分への優しさ',
      '思いやりの視点',
    ],
    descriptionTemplate:
      '「{theme}」で自己批判が強まるとき、友人に対する言葉を自分にも向けるスキル',
    whenToUseTemplate: '{theme}について{emotion}が続き、自分を責める言葉が止まらないとき',
    stepsVariants: [
      [
        '今自分を責めている状況を書く',
        '同じ状況の大切な友人を思い浮かべる',
        'その友人への言葉を書く',
        'その言葉を自分にも向けてみる',
      ],
    ],
    userPromptVariants: [
      '{theme}で困っている友人に、あなたはどんな言葉をかけますか？',
      '大切な人が同じ状況にいたら、どう声をかけますか？',
    ],
    exampleTemplate:
      '「{theme}でミスした→友人なら『失敗から学べばいい』と言う→自分にも同じ言葉を向ける」',
    caution: '自分への優しさを強制しない。気づきを促すだけで十分',
    practiceHints: ['書いた言葉を声に出すと実感しやすい', '繰り返し練習することで自然になる'],
    scenarioTags: ['自己批判', 'セルフコンパッション', '思いやり'],
  },
  {
    titleVariants: [
      '事実と解釈を分ける',
      '解釈の点検',
      '出来事の客観化',
      '事実確認',
      '状況の整理',
    ],
    descriptionTemplate:
      '「{theme}」に関する出来事と自分の解釈を分けて整理し、客観的な視点を取り戻すスキル',
    whenToUseTemplate: '{theme}での{emotion}が強く、事実と感情が混在しているとき',
    stepsVariants: [
      [
        '起きた出来事を事実のみで書く（誰でも同意できる内容）',
        '自分の解釈・判断を別欄に書く',
        '事実と解釈を見比べる',
        '別の解釈の可能性を1つ考える',
      ],
    ],
    userPromptVariants: [
      '{theme}について、事実だけで説明するとどうなりますか？',
      '今の状況を、感情抜きで一文で書けますか？',
    ],
    exampleTemplate:
      '「{theme}で無視された（事実）→嫌われている（解釈）→忙しかっただけかもしれない（別の解釈）」',
    caution: '解釈が悪いわけではない。気づくことが目的',
    practiceHints: ['スマホのメモアプリでもできる', '強い感情のときほど効果的'],
    scenarioTags: ['客観視', '事実確認', '感情整理'],
  },
  {
    titleVariants: [
      'グレーゾーンを探す',
      '0か100かをゆるめる',
      '中間点を見つける',
      '柔軟な評価',
      '部分的成功を認める',
    ],
    descriptionTemplate:
      '「{theme}」に関する二分法的思考を崩し、中間的な見方を見つけるスキル',
    whenToUseTemplate:
      '{theme}について「完璧か失敗か」という思考が続き、{emotion}が強いとき',
    stepsVariants: [
      [
        '今の0か100かの判断を書く',
        '50%だとしたらどんな状態かを想像する',
        '部分的にうまくいったことを1つ書く',
        '現実の評価を0〜100の数字で試す',
      ],
    ],
    userPromptVariants: [
      '{theme}の状況を0〜100%で表すと何%ですか？',
      '完璧ではないが、うまくいった部分はありますか？',
    ],
    exampleTemplate:
      '「{theme}でうまくいかなかった→失敗（0%）→一部はできた→実は60%くらいかも」',
    caution: '無理に前向きにしようとしない。現実的な評価が目的',
    practiceHints: ['数字を使うと具体的になりやすい', '過去の似た場面を参考にする'],
    scenarioTags: ['完璧主義', '二分法的思考', '評価'],
  },
];

const DBT_TEMPLATES: CardTemplate[] = [
  {
    titleVariants: [
      '一時停止する',
      '感情の波を待つ',
      '90秒の間を置く',
      '衝動を留める',
      '行動前に立ち止まる',
    ],
    descriptionTemplate:
      '「{theme}」での強い衝動が生まれたとき、90秒間行動を止めて感情の波が過ぎるのを待つスキル',
    whenToUseTemplate: '{theme}で{emotion}が高まり、すぐに行動したい衝動があるとき',
    stepsVariants: [
      [
        '「今は90秒待つ」と自分に言う',
        'タイマーを90秒セットする',
        '深呼吸する（吸う4秒・止める2秒・吐く6秒）',
        '90秒後、まだ行動したいか確認する',
      ],
    ],
    userPromptVariants: [
      '{theme}について、今すぐ行動しないといけない感覚はありますか？',
      '90秒だけ立ち止まれますか？',
    ],
    exampleTemplate:
      '「{theme}で強い衝動→90秒タイマー→タイマー後に少し落ち着いた判断ができた」',
    caution: '危機的な緊急事態（火事など）には使わない',
    practiceHints: ['スマホのタイマーを使う', '深呼吸と組み合わせると効果的'],
    scenarioTags: ['衝動制御', '感情調節', '一時停止'],
  },
  {
    titleVariants: [
      '場所を変える',
      '物理的距離を取る',
      '冷却タイム',
      'リセットアクション',
      '感情温度を下げる',
    ],
    descriptionTemplate:
      '「{theme}」で感情が高ぶったとき、身体を使って物理的に感情の強度を下げるスキル',
    whenToUseTemplate: '{theme}での{emotion}が強く、身体が緊張しているとき',
    stepsVariants: [
      [
        '冷たい水で手や顔を洗う、または冷たい飲み物を持つ',
        'ゆっくり深呼吸を3回する',
        '2分間だけ別の場所・別の行動に移る',
        '感情が少し落ち着いたか確認する',
      ],
    ],
    userPromptVariants: [
      '{theme}で感情が高まっているとき、身体の状態はどうですか？',
      '今すぐ2分間、場所を変えられますか？',
    ],
    exampleTemplate:
      '「{theme}で感情が爆発しそう→冷水で顔を洗う→2分後に少し落ち着いた」',
    caution: '逃げではなく、感情に対処するための意図的な行動',
    practiceHints: ['冷たい水が特に効果的', '場所を変えることで気持ちも変わる'],
    scenarioTags: ['身体感覚', '感情調節', '冷却'],
  },
  {
    titleVariants: [
      '今できることに集中する',
      'コントロールできることに戻る',
      '現在に錨を下ろす',
      '今ここに戻る',
      'グラウンディング',
    ],
    descriptionTemplate:
      '「{theme}」に関する未来の不安や過去の後悔から離れ、今できることだけに注意を戻すスキル',
    whenToUseTemplate: '{theme}について{emotion}が続き、先行きや過去に囚われているとき',
    stepsVariants: [
      [
        '「今、自分がコントロールできることは何か？」と問う',
        'コントロールできないことをリストに書く',
        'コントロールできることを1つ選ぶ',
        'その1つだけに15分集中する',
      ],
    ],
    userPromptVariants: [
      '{theme}について、今コントロールできることは何ですか？',
      '今この瞬間できる最小限のことは何ですか？',
    ],
    exampleTemplate:
      '「{theme}で不安になる→今できること1つを選ぶ→15分集中→少し前進した」',
    caution: 'コントロールできないことを責めない',
    practiceHints: ['15分タイマーが有効', '何もなければ呼吸に集中する'],
    scenarioTags: ['グラウンディング', '今ここ', 'コントロール'],
  },
  {
    titleVariants: [
      '下書きに留める',
      '送る前に保存する',
      '一時保留にする',
      '見直し時間を置く',
      'クールダウン保存',
    ],
    descriptionTemplate:
      '「{theme}」で感情的になったとき、行動の前に下書きとして保存し、後で見直すスキル',
    whenToUseTemplate: '{theme}で{emotion}が高まり、すぐに返信や行動をしたいとき',
    stepsVariants: [
      [
        '思いを下書きとして書き出す（送信しない）',
        '「30分後に見直す」とメモする',
        '一度離れる',
        '30分後に読み返し、修正か送信か判断する',
      ],
    ],
    userPromptVariants: [
      '{theme}について言いたいことを、下書きとして書いてみましょう',
      '送信前に少し時間を置けますか？',
    ],
    exampleTemplate:
      '「{theme}での怒り→下書き保存→翌朝読み返し→落ち着いた表現に修正できた」',
    caution: '下書きは自分のためのもの。見せる義務はない',
    practiceHints: ['30分〜1日置くと効果的', 'メモアプリを活用する'],
    scenarioTags: ['衝動制御', 'コミュニケーション', '保留'],
  },
  {
    titleVariants: [
      'ゆっくり呼吸する',
      '呼吸を整える',
      '深呼吸のリズム',
      '呼吸でリセット',
      '呼吸グラウンディング',
    ],
    descriptionTemplate:
      '「{theme}」で感情が高まったとき、意識的な呼吸によって神経系を落ち着かせるスキル',
    whenToUseTemplate: '{theme}で{emotion}が急に高まり、身体が緊張しているとき',
    stepsVariants: [
      [
        '姿勢を少し整える（座るか立つか）',
        '4秒かけて鼻から息を吸う',
        '2秒息を止める',
        '6秒かけてゆっくり口から吐く',
        '3〜5回繰り返す',
      ],
    ],
    userPromptVariants: [
      '今の呼吸はどんな感じですか？浅くなっていませんか？',
      '{theme}で緊張しているとき、呼吸を整えてみましょう',
    ],
    exampleTemplate:
      '「{theme}でパニック気味→4-2-6呼吸を3回→少し落ち着いて考えられた」',
    caution: '過呼吸になりそうなときは、ゆっくり止めて通常呼吸に戻す',
    practiceHints: ['静かな場所でやると効果的', '日常的に練習しておく'],
    scenarioTags: ['呼吸', '身体感覚', '感情調節'],
  },
];

const ACT_TEMPLATES: CardTemplate[] = [
  {
    titleVariants: [
      '感情に名前をつける',
      '感情と共に歩く',
      '感情を連れたまま動く',
      '感情同伴',
      '感情の乗客',
    ],
    descriptionTemplate:
      '「{theme}」で感情を消そうとせず、感情を「連れたまま」行動するスキル',
    whenToUseTemplate: '{theme}で{emotion}があるが、回避せずに行動したい場面',
    stepsVariants: [
      [
        '今の感情を名前で呼ぶ（例：不安さん）',
        '「この感情を連れたまま動く」と宣言する',
        '感情を消すことなく、小さな一歩を踏み出す',
        '終わったあと、感情がどう変化したか確認する',
      ],
    ],
    userPromptVariants: [
      '{theme}で感じている感情に、名前をつけてみてください',
      'その感情を「連れたまま」小さく動けますか？',
    ],
    exampleTemplate:
      '「{theme}で不安→不安くんを連れたまま小さく着手→終わってみると少し楽になった」',
    caution: '感情を消す必要はない。一緒に動くことが目的',
    practiceHints: ['感情に名前をつけると距離が生まれる', '小さな場面から練習する'],
    scenarioTags: ['受容', '感情との関係', '行動'],
  },
  {
    titleVariants: [
      '思考を観察する',
      '考えから距離を置く',
      '思考の脱フュージョン',
      '考えを雲として見る',
      '思考との間に空間を作る',
    ],
    descriptionTemplate:
      '「{theme}」に関する否定的な思考を、自分と切り離して観察するスキル',
    whenToUseTemplate: '{theme}に関する{emotion}を引き起こす思考に飲み込まれているとき',
    stepsVariants: [
      [
        '今の否定的な考えを書く',
        '「私は今、___という考えを持っている」という形に変換する',
        'その考えを雲のように流れていくものとして観察する',
        '考えが消えなくてもいい。観察を続ける',
      ],
    ],
    userPromptVariants: [
      '{theme}について、「私は今○○という考えを持っている」という形にできますか？',
      'その思考を、流れる雲として見られますか？',
    ],
    exampleTemplate:
      '「{theme}でダメだという考え→「私は今ダメだという考えを持っている」→考えと自分を分けられた」',
    caution: '考えを消そうとしない。観察するだけでいい',
    practiceHints: [
      '「考えを持っている」という言い換えで距離が生まれる',
      '繰り返し練習で感覚がつかめる',
    ],
    scenarioTags: ['脱フュージョン', '思考観察', '距離'],
  },
  {
    titleVariants: [
      '価値観に戻る',
      '大切なものを確認する',
      '価値観コンパス',
      '意味のある方向へ',
      '内なる指針を探す',
    ],
    descriptionTemplate:
      '「{theme}」で方向を見失ったとき、自分が本当に大切にしていることを確認するスキル',
    whenToUseTemplate: '{theme}で{emotion}があり、何をすればいいかわからないとき',
    stepsVariants: [
      [
        '自分が「大切にしたい」と感じることを3つ書く',
        '最近の行動がそれと一致しているか確認する',
        '価値観に少しでも沿った、小さな行動を1つ選ぶ',
        'その行動を今日中に実行する',
      ],
    ],
    userPromptVariants: [
      '{theme}において、あなたが大切にしたいことは何ですか？',
      '価値観に沿った小さな行動を1つ選べますか？',
    ],
    exampleTemplate:
      '「{theme}で無気力→「つながることが大切」という価値を思い出す→短いメッセージを送る」',
    caution: '価値観は「すべき」でなく「大切にしたい」もの',
    practiceHints: ['方向性であって答えではない', '小さな行動から始める'],
    scenarioTags: ['価値観', '方向性', '動機付け'],
  },
  {
    titleVariants: [
      'コントロールから手放す',
      '受け入れてから動く',
      '変えられないものを認める',
      '受容の一歩',
      'コントロールの手放し',
    ],
    descriptionTemplate:
      '「{theme}」に関してコントロールできないことを認め、できることに集中するスキル',
    whenToUseTemplate: '{theme}で変えられないことへの{emotion}が続いているとき',
    stepsVariants: [
      [
        'コントロールできないことを書く（変えられない事実）',
        'それを変えようとするコストを考える',
        '「これは私にはコントロールできない」と認める',
        '今できる小さな行動を1つ選ぶ',
      ],
    ],
    userPromptVariants: [
      '{theme}について、変えられないことと変えられることを分けられますか？',
      '変えられないことを認めたら、何ができますか？',
    ],
    exampleTemplate:
      '「{theme}で結果が変えられない→結果を認める→次の行動に集中する→前進できた」',
    caution: '受容は諦めではない。現実を認めた上で動くこと',
    practiceHints: ['変えられないことのリストを作ると明確になる', '受容の練習は時間がかかる'],
    scenarioTags: ['受容', 'コントロール', '現実認識'],
  },
  {
    titleVariants: [
      '今この瞬間に集中する',
      'マインドフルに観察する',
      '今ここにいる',
      '現在の気づき',
      '観察する自分',
    ],
    descriptionTemplate:
      '「{theme}」での過去・未来への思考を手放し、今この瞬間の体験に注意を向けるスキル',
    whenToUseTemplate: '{theme}で{emotion}に囚われ、今ここにいられないとき',
    stepsVariants: [
      [
        '5秒間、周囲の音に耳を傾ける',
        '今触れているものの感触を確認する',
        '今見えているものを3つ名前を挙げる',
        '呼吸を3回意識的に行う',
      ],
    ],
    userPromptVariants: [
      '今この瞬間、あなたは何を感じ、何が見えていますか？',
      '{theme}から少し離れて、今ここにある感覚に気づけますか？',
    ],
    exampleTemplate:
      '「{theme}で頭が過去や未来を飛び回る→5感に集中→今ここに少し戻れた」',
    caution: '集中できなくても失敗ではない。気づいたこと自体が練習',
    practiceHints: ['毎日1分でも効果がある', '静かな場所でなくてもできる'],
    scenarioTags: ['マインドフルネス', '今ここ', '観察'],
  },
];

const BA_TEMPLATES: CardTemplate[] = [
  {
    titleVariants: [
      '5分だけ始める',
      'とりあえず5分',
      '小さく着手する',
      '5分タイマーで動く',
      '最初の5分',
    ],
    descriptionTemplate:
      '「{theme}」に関して回避しているタスクに、5分だけ戻るスキル',
    whenToUseTemplate: '{theme}に関する{emotion}から着手を先延ばしにしているとき',
    stepsVariants: [
      [
        '回避しているタスクを1つ選ぶ',
        '「5分だけ」タイマーをセットする',
        'ファイルを開く・道具を出すなど、物理的に準備する',
        'タイマーが鳴ったら止めていい（続けてもいい）',
      ],
    ],
    userPromptVariants: [
      '{theme}で避けているタスクを1つ教えてください。5分だけ戻れますか？',
      '5分だけ時間を取れますか？',
    ],
    exampleTemplate:
      '「{theme}でタスクを回避→5分タイマー→とりあえず開いて1行書いた→続けられた」',
    caution: '5分で終わっても続けても正解。着手が目的',
    practiceHints: ['ファイルを開くだけでも着手', '完成を目標にしない'],
    scenarioTags: ['先延ばし', '着手', '行動'],
  },
  {
    titleVariants: [
      'タスクを分解する',
      '最小ステップを見つける',
      '一番小さな行動',
      'ミニタスク化',
      'これ以上小さくする',
    ],
    descriptionTemplate:
      '「{theme}」に関する大きなタスクを「これ以上小さくできない」レベルまで分解するスキル',
    whenToUseTemplate: '{theme}に関するタスクが大きすぎて{emotion}が続き、動けないとき',
    stepsVariants: [
      [
        'タスクを書き出す',
        '「これ以上小さくできない」レベルまで分解する',
        '最も小さなステップを1つだけ選ぶ',
        'それだけをやる',
      ],
    ],
    userPromptVariants: [
      '{theme}のタスクを、もっと小さなステップに分解できますか？',
      '「これ以上小さくできない」行動は何ですか？',
    ],
    exampleTemplate:
      '「{theme}の大きなタスク→件名だけ書く→宛先だけ入れる→1文書く→送信」',
    caution: '全部やらなくていい。最小ステップが完了したら十分',
    practiceHints: ['分解し続けると始めやすい', '進捗が見えると続けやすい'],
    scenarioTags: ['タスク分解', '着手', '行動'],
  },
  {
    titleVariants: [
      '回復活動を試す',
      '気分を上げる行動',
      '小さな回復行動',
      '10分の回復タイム',
      '気分転換アクション',
    ],
    descriptionTemplate:
      '「{theme}」で気分が低いとき、回復につながる小さな行動を意図的に試すスキル',
    whenToUseTemplate: '{theme}で{emotion}が続き、何もしたくないとき',
    stepsVariants: [
      [
        '今の気分を0〜10で評価する',
        '過去に少し気分が良くなった活動を1つ思い出す',
        'それを10分だけ試す',
        '終わったあと気分を0〜10で再評価する',
      ],
    ],
    userPromptVariants: [
      '{theme}で気分が落ちているとき、少し気分がましになった活動はありますか？',
      '10分だけ回復行動を試せますか？',
    ],
    exampleTemplate:
      '「{theme}で落ち込み→10分散歩してみた→気分が少し上がった」',
    caution: '気分が大きく変わらなくても効果がある。行動自体が目的',
    practiceHints: ['ハードルの低い活動から選ぶ', '結果を期待しすぎない'],
    scenarioTags: ['気分回復', '活動', '行動活性化'],
  },
  {
    titleVariants: [
      '達成リストを作る',
      '小さな成功を数える',
      '今日できたことを記録する',
      '進捗を可視化する',
      '成功の証拠を集める',
    ],
    descriptionTemplate:
      '「{theme}」で自信を失っているとき、今日できたことを小さなものでも記録するスキル',
    whenToUseTemplate: '{theme}で{emotion}があり、何もできていないと感じているとき',
    stepsVariants: [
      [
        '今日できたことを5つ書く（どんな小さなことでも）',
        'それぞれに「できた」と声に出す',
        '一番嬉しかったことを1つ選ぶ',
        '明日の最小目標を1つ書く',
      ],
    ],
    userPromptVariants: [
      '{theme}に関して、今日できたことを5つ書いてみてください（小さなことでも可）',
      '今日、一つでもできたことはありますか？',
    ],
    exampleTemplate:
      '「{theme}で何もできていない感覚→小さな達成を5つ書いた→少し自信が戻った」',
    caution: '完璧なリストを作ろうとしない。気づきが目的',
    practiceHints: ['毎晩寝る前に書くと習慣になる', '小さなことほど意識的に書く'],
    scenarioTags: ['達成感', '自己効力感', '記録'],
  },
  {
    titleVariants: [
      '行動実験をする',
      'まず試してみる',
      '小さな実験',
      '予測を試す',
      'やってみて確認する',
    ],
    descriptionTemplate:
      '「{theme}」に関して「どうせうまくいかない」という予測を、小さな行動で実際に試すスキル',
    whenToUseTemplate: '{theme}で{emotion}があり、行動を恐れて回避しているとき',
    stepsVariants: [
      [
        '「どうせこうなる」という予測を書く',
        '予測の正確さを0〜100%で評価する',
        '小さな行動実験をしてみる',
        '実際の結果と予測を比較する',
      ],
    ],
    userPromptVariants: [
      '{theme}について、「どうせ○○になる」という予測がありますか？',
      '小さく試してみて、予測が正しいか確認できますか？',
    ],
    exampleTemplate:
      '「{theme}でどうせ断られると予測→試しに頼んでみた→意外と受け入れられた」',
    caution: '実験は小さく安全な範囲で行う',
    practiceHints: ['予測と結果のギャップに気づくことが大切', '何度か繰り返すと信頼性が増す'],
    scenarioTags: ['行動実験', '予測確認', '回避'],
  },
];

const EMOTION_TO_THERAPY: Record<EmotionType, TherapyType[]> = {
  不安: ['CBT', 'DBT', 'ACT', 'BehavioralActivation'],
  怒り: ['DBT', 'CBT', 'ACT', 'BehavioralActivation'],
  落ち込み: ['CBT', 'DBT', 'ACT', 'BehavioralActivation'],
  自責: ['CBT', 'ACT', 'BehavioralActivation', 'DBT'],
  焦り: ['DBT', 'CBT', 'ACT', 'BehavioralActivation'],
  回避: ['CBT', 'ACT', 'BehavioralActivation', 'DBT'],
  孤独: ['ACT', 'BehavioralActivation', 'CBT', 'DBT'],
  無気力: ['ACT', 'BehavioralActivation', 'CBT', 'DBT'],
};

function getTemplatesForType(therapyType: TherapyType): CardTemplate[] {
  switch (therapyType) {
    case 'CBT':
      return CBT_TEMPLATES;
    case 'DBT':
      return DBT_TEMPLATES;
    case 'ACT':
      return ACT_TEMPLATES;
    case 'BehavioralActivation':
      return BA_TEMPLATES;
    case 'Mixed':
      return [...CBT_TEMPLATES, ...DBT_TEMPLATES, ...ACT_TEMPLATES, ...BA_TEMPLATES];
  }
}

function pickEffectiveTherapyType(
  requestedType: TherapyType,
  emotions: EmotionType[],
  index: number
): TherapyType {
  if (requestedType !== 'Mixed') return requestedType;
  if (emotions.length === 0) {
    const types: TherapyType[] = ['CBT', 'DBT', 'ACT', 'BehavioralActivation'];
    return types[index % types.length];
  }
  const primaryEmotion = emotions[index % emotions.length];
  const candidates = EMOTION_TO_THERAPY[primaryEmotion];
  return candidates[index % candidates.length];
}

function interpolate(template: string, theme: string, emotion: string): string {
  return template.replace(/\{theme\}/g, theme || 'この状況').replace(/\{emotion\}/g, emotion || '感情の動き');
}

export function generateSkillCards(input: GeneratorInput): SkillCard[] {
  const { theme, targetEmotions, therapyType, difficulty, count } = input;
  const now = new Date().toISOString();
  const primaryEmotion = targetEmotions[0] ?? '不安';

  const results: SkillCard[] = [];

  for (let i = 0; i < count; i++) {
    const effectiveType = pickEffectiveTherapyType(therapyType, targetEmotions, i);
    const templates = getTemplatesForType(effectiveType);
    const template = templates[i % templates.length];

    const titleIndex = i % template.titleVariants.length;
    const title = `${template.titleVariants[titleIndex]}（${theme || 'カスタム'}）`;

    const stepsVariant = template.stepsVariants[i % template.stepsVariants.length];
    const userPromptVariant = template.userPromptVariants[i % template.userPromptVariants.length];

    const card: SkillCard = {
      id: uuidv4(),
      title,
      therapyType: effectiveType,
      targetEmotions: targetEmotions.length > 0 ? targetEmotions : [primaryEmotion],
      difficulty,
      scenarioTags: [...template.scenarioTags, theme].filter(Boolean),
      description: interpolate(template.descriptionTemplate, theme, primaryEmotion),
      whenToUse: interpolate(template.whenToUseTemplate, theme, primaryEmotion),
      steps: stepsVariant,
      userPrompt: interpolate(userPromptVariant, theme, primaryEmotion),
      example: interpolate(template.exampleTemplate, theme, primaryEmotion),
      caution: template.caution,
      practiceHints: template.practiceHints,
      futureArenaHooks: {
        usefulAgainst: targetEmotions.map(e => String(e)),
        expectedEffects: [`${primaryEmotion}を和らげる`],
        realWorldQuestHint: `${theme || 'この状況'}で${template.titleVariants[0]}を試す`,
      },
      isPreset: false,
      createdAt: now,
      updatedAt: now,
    };

    results.push(card);
  }

  return results;
}
