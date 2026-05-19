import { presetSkillCards } from '../data/presetSkillCards';
import { getCards, saveCards } from './skillCardStorage';

const VERSION_KEY = 'coping_deck_version';
const CURRENT_VERSION = '4';

function runMigration(): void {
  const stored = localStorage.getItem(VERSION_KEY);
  if (stored === CURRENT_VERSION) return;

  // 初回 or v1 以前: ユーザーデータも含めて全消去（旧スキーマ）
  if (stored !== '2' && stored !== '3' && stored !== '4') {
    localStorage.removeItem('coping_deck_skill_cards');
    localStorage.removeItem('coping_deck_usage_logs');
  }

  // v3: カード解放制の撤去 — unlocked_cards キーを掃除
  localStorage.removeItem('coping_deck_unlocked_cards');

  // v4: 「仲間化 → 受容」へのフィールド改名 — battle_sessions と dex_entries を再作成
  if (stored !== '4') {
    localStorage.removeItem('coping_deck_battle_sessions');
    localStorage.removeItem('coping_deck_dex_entries');
  }

  localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
}

export function bootstrapApplication(): void {
  runMigration();

  if (getCards().length === 0) {
    saveCards(presetSkillCards);
  }
}
