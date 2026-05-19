# Coping Deck - Implementation Plan

## Phase 0–5: 基盤（完了）

### Phase 0: Project Scaffold
- Vite + React + TypeScript + Tailwind CSS
- ESLint
- ディレクトリ構成: `src/{domain,storage,data,components,pages}`

### Phase 1: Domain Layer
- `src/domain/skillCardTypes.ts` — SkillCard, TherapyType, EmotionType, Difficulty, FutureArenaHooks
- `src/domain/usageLogTypes.ts` — SkillUsageLog, ScoreSet
- `src/domain/stats.ts` — `computeHomeStats` 純粋関数
- `src/domain/skillCardGenerator.ts` — テンプレートベースカード生成

### Phase 2: Storage Layer
- `src/storage/skillCardStorage.ts` — localStorage CRUD
- `src/storage/usageLogStorage.ts` — append / read / delete

### Phase 3: Preset Data
- `src/data/presetSkillCards.ts` — 14 プリセット
- ホーム初回ロード時に自動シード

### Phase 4: UI Components
- CardBadge / SafetyNotice / EmptyState / ScoreSlider / SkillCardItem / SkillCardDetail

### Phase 5: Pages and Routing
- HomePage / LibraryPage / CardDetailPage / GeneratorPage / UseCardPage / UsageLogPage
- App.tsx で React Router + BottomNav

## Phase 6: Practice Arena 実装（完了）

詳細は [future-practice-arena.md](./future-practice-arena.md) を参照。

実装済み:
- `src/domain/arenaTypes.ts` — VirtualEnemy, PracticeScenario 型
- `src/domain/arenaEngine.ts` — バトルロジック（純粋関数）
- `src/data/presetEnemies.ts` — 6 体の仮想敵
- `src/data/presetScenarios.ts` — プリセットシナリオ
- `src/storage/battleSessionStorage.ts` — セッション永続化
- `src/storage/dexStorage.ts` — 図鑑エントリー
- `src/storage/unlockStorage.ts` — カード解放（**Phase 7 で撤去**）
- ArenaPage / BattlePage / DexPage

## Phase 7: コンセプト整理（進行中）

> ⚠️ Phase 6 までで二層化したコンセプト（セルフケアツール vs RPG）を、**日常モード+練習モード**の構成に再整理する。詳細は [requirements.md](./requirements.md)。

### 7-A. ドキュメント整理（完了）

- requirements.md: 二層コンセプトと "Out of Scope" の更新
- future-practice-arena.md: アリーナの役割を「素振り場 + Real World Quest 橋渡し」に再定義
- README.md: 機能リストとアリーナ説明文の更新
- design-guidelines.md: モード分離の追記

### 7-B. カード解放制の撤去（完了 2026-05-19）

**狙い**: 「困ったときに全カード使える」原則を回復する。

実施内容:
- `src/storage/unlockStorage.ts` — 削除
- `src/storage/appBootstrap.ts` — `initUnlocks` 呼び出し撤去、マイグレーションを v3 に昇格
- `src/data/presetEnemies.ts` — `unlocksCardIds` フィールド削除
- `src/domain/arenaTypes.ts` — `VirtualEnemy.unlocksCardIds` を型から削除
- `src/pages/BattlePage.tsx` — `isUnlocked` フィルタ / `unlockCards` 呼び出し / `newlyUnlockedCards` UI 削除
- `src/pages/LibraryPage.tsx` — 🔒 ロック表示 / `buildUnlockHintMap` / 凡例を削除

### 7-C. ホーム画面の "今日の入口" 化（完了 2026-05-19）

**狙い**: 起動直後に「今どう？→ カードを引く」の動線を明確にする。

実施内容:
- `src/domain/emotionMatcher.ts`（新規）: `matchCardsForEmotion(emotion, cards, limit)` — 純粋関数。`targetEmotions` でフィルタ、難易度昇順 → タイトル昇順でソート
- `src/pages/HomePage.tsx`（大幅書き換え）:
  - **今どう？**: 8 感情タグ → 候補カード 3 枚＋「使う」ボタン
  - **進行中のクエスト**: pending Quest を最大 3 件、「できた」「見送る」ボタンで状態更新
  - **前回の記録**: 最新ログ 1 件（カード名 / 効果 / 気分 before→after デルタ）
  - クイックナビ: カード / カード生成 / 練習（3 ボタン）
  - 統計セクション（カード数 / 使用回数 / 平均効果 / 効果の高いカード）はホームから削除。記録ページへの統合は 7-D で実施
- Quest 完了時の自動 `SkillUsageLog` 生成は **しない**（過度な自動化を避ける）

### 7-D. ナビゲーション 4 タブ化（完了 2026-05-19）

**狙い**: 「動線がよくわかんない」を解消。

```
変更前: ホーム / ライブラリ / 生成 / ログ / アリーナ (5)
変更後: ホーム / カード / 練習 / 記録 (4)
```

実施内容:
- `src/App.tsx`: BottomNav を 4 タブに整理（🏠 ホーム / 🃏 カード / 🎯 練習 / 📋 記録）。アリーナのアイコンを ⚔️ から 🎯 に変更（「倒す/戦う」のニュアンスを弱める）。`/generator` ルートは残す（カードタブから到達する到達点）
- `src/pages/LibraryPage.tsx`: ヘッダーを「カード」に変更、右上に「+ 新しく作る」リンク → `/generator` へ遷移
- `src/pages/UsageLogPage.tsx`:
  - タイトルを「記録」に変更
  - 統計セクションを統合（カード数 / 使用回数 / 平均効果 + 効果の高いカード top 3）
  - 既存のログ一覧はそのまま下に
  - ログ削除時も統計を再計算
- `src/pages/HomePage.tsx`: QuickNav 3 ボタン（カード / カード生成 / 練習）を削除（ボトムナビと重複するため）
- 練習タブ: ArenaPage を踏襲。DexPage は `/arena/dex` の別ページとして残し、ArenaPage 内の「図鑑を見る」リンクから到達する構成を維持

### 7-E. 図鑑の役割整理 + 「仲間化 → 受容」へのニュアンス変更（完了 2026-05-19）

**狙い**: 敵を「倒す/仲間にする」ゲーミフィケーション語彙を撤去し、ACT 的な「受け入れる（敵のまま、そこにあると認める）」へ統一する。

実施内容:
- 型: `befriendedName` → `acceptedName`, `isBefriended` → `isAccepted`, `befriendCount` → `acceptCount` (`src/domain/arenaTypes.ts`)
- データ: `src/data/presetEnemies.ts` の全敵を rename
- ロジック: `src/domain/arenaEngine.ts` のフィールド参照とテンプレート差し込みを更新
- `src/pages/DexPage.tsx`:
  - シルエット隠し / `disabled` を撤去。全敵を最初から名前付きで表示
  - 詳細ダイアログは出会い前でも閲覧可能（教育コンテンツとして）
  - 「仲間にした回数」→「受け入れた回数」、「仲間名」→「守ろうとしていた働き」
  - 受容済み表示は控えめなチップに（「受容済」）
- `src/pages/BattlePage.tsx` CompletePhase:
  - 「が仲間になった」→「を受け入れた」
  - 「仲間名:」→「守ろうとしていた働き:」
- `src/pages/ArenaPage.tsx`: 「仲間化済み」→「受容済み」
- `src/storage/appBootstrap.ts`: マイグレーション v4 で `battle_sessions` と `dex_entries` を再作成（旧フィールド名のエントリ掃除）

### 7-F. Real World Quest 実装（完了 2026-05-19）

**狙い**: アリーナを「現実への橋渡し」として機能させる。受容したセッションから生まれた小さな行動を、ペンディング状態の Quest として永続化し、現実で「できた / 見送る」を記録できるようにする。

実施内容:
- `src/domain/questTypes.ts`（新規）: `RealWorldQuest`, `QuestStatus`
- `src/storage/questStorage.ts`（新規）: localStorage `coping_deck_quests` の CRUD（`saveQuest`, `updateQuestStatus`, `getPendingQuests`）
- `src/pages/BattlePage.tsx`: 受容時に Quest を `status='pending'` で保存。完了画面の文言を「進行中として保存しました」に更新
- `src/pages/ArenaPage.tsx`: 「進行中のクエスト」セクションを追加。「できた」「見送る」ボタンで状態を更新
- `src/domain/futureArenaTypes.ts`（削除）: 孤立した旧スタブ（`arenaTypes.ts` と重複する死んだ型定義）

ホーム表示は 7-C で扱う。Quest 完了時の `SkillUsageLog` 自動生成は意図的に実装せず、ユーザーが必要なら手動でカード使用フローを通す（過度な自動化を避ける）。

## Phase 8（候補・未着手）

- 感情・気分の時系列グラフ
- カード別使用履歴
- CSV / JSON エクスポート
- PWA / オフライン対応（manifest, service worker, install prompt）

## Phase 7 の実装順 / 進捗

1. ✅ **7-A** ドキュメント整理（完了 2026-05-19）
2. ✅ **7-B** カード解放制撤去（完了 2026-05-19）
3. ✅ **7-E** 図鑑整理 + 「仲間化 → 受容」ニュアンス統一（完了 2026-05-19）
4. ✅ **7-F** Real World Quest 実装（完了 2026-05-19）
5. ✅ **7-C** ホーム改修（完了 2026-05-19）
6. ✅ **7-D** ナビ 4 タブ化（完了 2026-05-19）

**Phase 7 完了 2026-05-19**: コンセプト整理（日常モード + 練習モード）が全工程完了。

各ステップで `npm run build` / `npm run lint` がクリーンに通ることを確認しながら進める。
