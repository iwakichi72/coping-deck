import { presetSkillCards } from '../data/presetSkillCards';
import { getCards, saveCards } from './skillCardStorage';

const VERSION_KEY = 'coping_deck_version';
// ⚠️ プリセットカードの内容を変更したら CURRENT_VERSION を必ず bump し
//    KNOWN_VERSIONS / postV4Versions にも追加すること。
//    bump 忘れると既存ユーザーには反映されない（refreshPresets が走らない）。
const CURRENT_VERSION = '10';
const KNOWN_VERSIONS = new Set(['2', '3', '4', '5', '6', '7', '8', '9', '10']);

function runMigration(): void {
  const stored = localStorage.getItem(VERSION_KEY);
  if (stored === CURRENT_VERSION) return;

  // 初回 or v1 以前: ユーザーデータも含めて全消去（旧スキーマ）
  if (stored === null || !KNOWN_VERSIONS.has(stored)) {
    localStorage.removeItem('coping_deck_skill_cards');
    localStorage.removeItem('coping_deck_usage_logs');
  }

  // v3: カード解放制の撤去 — unlocked_cards キーを掃除
  localStorage.removeItem('coping_deck_unlocked_cards');

  // v4: 「仲間化 → 受容」へのフィールド改名 — battle_sessions と dex_entries を再作成
  const postV4Versions = new Set(['4', '5', '6', '7', '8', '9', '10']);
  if (stored === null || !postV4Versions.has(stored)) {
    localStorage.removeItem('coping_deck_battle_sessions');
    localStorage.removeItem('coping_deck_dex_entries');
  }
  // v10: DexEntry に discoveredResonance を追加。既存エントリは optional のまま
  //      残し、updateDexEntry でアクセス時に lazy 初期化されるので破壊的変更なし。

  // v5+: プリセット拡張 / 更新があるたびに、プリセットだけ最新へ置き換える（ユーザー生成カードは保持）
  refreshPresets();

  localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
}

function refreshPresets(): void {
  const userCards = getCards().filter(c => !c.isPreset);
  saveCards([...presetSkillCards, ...userCards]);
}

export function bootstrapApplication(): void {
  runMigration();

  if (getCards().length === 0) {
    saveCards(presetSkillCards);
  }
}
