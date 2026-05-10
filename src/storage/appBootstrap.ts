import { presetSkillCards } from '../data/presetSkillCards';
import { initUnlocks } from './unlockStorage';
import { getCards, saveCards } from './skillCardStorage';

const VERSION_KEY = 'coping_deck_version';
const CURRENT_VERSION = '2';

function runMigration(): void {
  const stored = localStorage.getItem(VERSION_KEY);
  if (stored !== CURRENT_VERSION) {
    localStorage.removeItem('coping_deck_skill_cards');
    localStorage.removeItem('coping_deck_usage_logs');
    localStorage.removeItem('coping_deck_battle_sessions');
    localStorage.removeItem('coping_deck_dex_entries');
    localStorage.removeItem('coping_deck_unlocked_cards');
    localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
  }
}

export function bootstrapApplication(): void {
  runMigration();
  initUnlocks();

  if (getCards().length === 0) {
    saveCards(presetSkillCards);
  }
}
