import type { SkillCard, EmotionType, TherapyType } from './skillCardTypes';
import type { MotifKey } from '../components/cardMotifs';

/**
 * プリセットカード70枚のモチーフ手動マッピング。
 * ユーザー生成カードは pickMotif() のヒューリスティックに落ちる。
 */
const PRESET_MOTIFS: Record<string, MotifKey> = {
  'preset-001': 'mirror',     // 証拠チェック
  'preset-002': 'mirror',     // 友人視点
  'preset-003': 'mirror',     // 事実と解釈の分離
  'preset-004': 'wave',       // 100%思考をゆるめる
  'preset-005': 'clock',      // 90秒待機
  'preset-006': 'letter',     // 下書き保存
  'preset-007': 'wave',       // 冷却アクション
  'preset-008': 'anchor',     // 今できることだけに戻る
  'preset-009': 'hand',       // 感情同伴
  'preset-010': 'bridge',     // 思考との距離
  'preset-011': 'compass',    // 価値観コンパス
  'preset-012': 'clock',      // 5分だけ再開
  'preset-013': 'seed',       // 最小行動化
  'preset-014': 'footprint',  // 回復行動を試す
  'preset-015': 'mirror',     // 反証探し
  'preset-016': 'bridge',     // 別の解釈3つ
  'preset-017': 'circle',     // 影響の輪
  'preset-018': 'clock',      // 反芻タイムボックス
  'preset-019': 'anchor',     // 5-4-3-2-1 グラウンディング
  'preset-020': 'leaf',       // 感情にラベル
  'preset-021': 'wave',       // 反対行動
  'preset-022': 'leaf',       // 葉っぱの川
  'preset-023': 'circle',     // 観察者の自分
  'preset-024': 'hand',       // 受け取り練習
  'preset-025': 'sun',        // 楽しみ予報
  'preset-026': 'sun',        // 朝の固定点
  'preset-027': 'footprint',  // 連絡の小分け
  'preset-028': 'moon',       // 終了の儀式
  'preset-029': 'bridge',     // 未来の自分視点
  'preset-030': 'mountain',   // ベスト/ワースト/現実
  'preset-031': 'mountain',   // 比較対象を整える
  'preset-032': 'clock',      // 心配の予約
  'preset-033': 'wave',       // 4-2-6 呼吸
  'preset-034': 'circle',     // 賢い心
  'preset-035': 'hand',       // 受容のフレーズ
  'preset-036': 'compass',    // 5分の価値行動
  'preset-037': 'leaf',       // 不快感の通訳
  'preset-038': 'letter',     // 自分への手紙
  'preset-039': 'footprint',  // 散歩リセット
  'preset-040': 'hand',       // まず開く
  'preset-041': 'moon',       // 寝る前メモ
  'preset-042': 'wave',       // 環境リセット
  'preset-043': 'letter',     // 物語の編集
  'preset-044': 'stone',      // 価値の小石
  'preset-045': 'leaf',       // 「〜と」言い換え
  'preset-046': 'bridge',     // 乗客のバス
  'preset-047': 'letter',     // セルフケア取扱説明書
  'preset-048': 'lantern',    // 助けを呼ぶ準備
  'preset-049': 'letter',     // 3行ジャーナル
  'preset-050': 'stone',      // 「今日は無理」宣言
  'preset-051': 'wave',       // 激しい運動90秒
  'preset-052': 'mirror',     // 3点観察
  'preset-053': 'letter',     // 依頼の3点
  'preset-054': 'sun',        // 楽しみリスト作り
  'preset-055': 'wave',       // 1曲ストレッチ
  'preset-056': 'clock',      // マイクロブレイク
  'preset-057': 'mirror',     // 思考ラベル付け
  'preset-058': 'bridge',     // べき思考の言い換え
  'preset-059': 'leaf',       // スポットライトほどき
  'preset-060': 'anchor',     // ひとつのことに集中
  'preset-061': 'hand',       // 5感セルフスージング
  'preset-062': 'sun',        // 半分の微笑
  'preset-063': 'hand',       // ありがとう、心
  'preset-064': 'compass',    // 価値の優先順位
  'preset-065': 'circle',     // 不快のための場所
  'preset-066': 'sun',        // 起床時刻の固定
  'preset-067': 'footprint',  // 5分の人接触
  'preset-068': 'sun',        // 朝の光15分
  'preset-069': 'stone',      // 「今あるもの」3つ
  'preset-070': 'lantern',    // 安心の場所イメージ
  'preset-071': 'letter',     // 苦手な依頼を出す
  'preset-072': 'footprint',  // 避けてきた小さな再接触
  'preset-073': 'compass',    // 価値の対立を仕分け
  'preset-074': 'letter',     // 自己慈悲のレター
  'preset-075': 'mirror',     // 内なる批判者との対話
  'preset-076': 'circle',     // 痛みに居場所を作る
};

const EMOTION_FALLBACK: Record<EmotionType, MotifKey> = {
  '不安': 'anchor',
  '怒り': 'wave',
  '落ち込み': 'lantern',
  '自責': 'mirror',
  '焦り': 'clock',
  '回避': 'footprint',
  '孤独': 'moon',
  '無気力': 'seed',
};

const THERAPY_FALLBACK: Record<TherapyType, MotifKey> = {
  CBT: 'mirror',
  DBT: 'wave',
  ACT: 'leaf',
  BehavioralActivation: 'footprint',
  Mixed: 'circle',
};

/** タイトル中のキーワードで推定（ユーザー生成カード用） */
const KEYWORD_HINTS: ReadonlyArray<readonly [RegExp, MotifKey]> = [
  [/呼吸|息/, 'wave'],
  [/朝|光|日|笑/, 'sun'],
  [/夜|寝|月|終/, 'moon'],
  [/葉|流/, 'leaf'],
  [/山|長期|未来|展望/, 'mountain'],
  [/コンパス|価値|方向/, 'compass'],
  [/輪|円|観察/, 'circle'],
  [/石|固定|地に足/, 'stone'],
  [/灯|安心|希望|救/, 'lantern'],
  [/手|受け取|受容|開く|抱/, 'hand'],
  [/歩|散歩|足/, 'footprint'],
  [/種|最小|芽/, 'seed'],
  [/橋|距離|視点/, 'bridge'],
  [/分|秒|時|タイム/, 'clock'],
  [/錨|戻|集中|グラウンディング/, 'anchor'],
  [/鏡|証拠|事実|チェック|ラベル/, 'mirror'],
  [/手紙|書|メモ|ジャーナル|下書/, 'letter'],
];

export function pickMotif(card: SkillCard): MotifKey {
  const preset = PRESET_MOTIFS[card.id];
  if (preset) return preset;
  for (const [re, key] of KEYWORD_HINTS) {
    if (re.test(card.title)) return key;
  }
  const firstEmotion = card.targetEmotions[0];
  if (firstEmotion && EMOTION_FALLBACK[firstEmotion]) {
    return EMOTION_FALLBACK[firstEmotion];
  }
  return THERAPY_FALLBACK[card.therapyType];
}
