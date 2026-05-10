# Coping Deck - Implementation Plan

## Phase 0: Project Scaffold (Complete)
- Vite + React + TypeScript + Tailwind CSS setup
- ESLint configuration
- Directory structure: src/{domain,storage,data,components,pages}
- Root config files: package.json, tsconfig, vite.config, postcss.config, tailwind.config

## Phase 1: Domain Layer (Complete)
- `src/domain/skillCardTypes.ts` — SkillCard, TherapyType, EmotionType, Difficulty, FutureArenaHooks
- `src/domain/usageLogTypes.ts` — SkillUsageLog, ScoreSet
- `src/domain/futureArenaTypes.ts` — Type stubs only (VirtualEnemy, PracticeScenario, RealWorldQuest)
- `src/domain/stats.ts` — computeHomeStats pure function
- `src/domain/skillCardGenerator.ts` — Template-based card generation, no API calls

## Phase 2: Storage Layer (Complete)
- `src/storage/skillCardStorage.ts` — CRUD via localStorage
- `src/storage/usageLogStorage.ts` — append/read/delete via localStorage

## Phase 3: Preset Data (Complete)
- `src/data/presetSkillCards.ts` — 14 preset cards covering all therapy types
- Auto-seeded into localStorage on first load via HomePage

## Phase 4: UI Components (Complete)
- `CardBadge` — therapy type badge with color coding
- `SafetyNotice` — amber warning banner
- `EmptyState` — empty list fallback
- `ScoreSlider` — 0-100 range input
- `SkillCardItem` — card list item
- `SkillCardDetail` — full card content view

## Phase 5: Pages and Routing (Complete)
- `HomePage` — stats, top cards, recent logs, seed preset cards
- `LibraryPage` — filterable card list
- `CardDetailPage` — card detail + use/delete actions
- `GeneratorPage` — card generation form + preview + save
- `UseCardPage` — 6-step skill usage flow with scoring
- `UsageLogPage` — log list with expanded details
- `App.tsx` — React Router + BottomNav

## Phase 6: Future - Practice Arena (Not Started)
See `docs/future-practice-arena.md` for design details.

Key additions needed:
- VirtualEnemy content data
- PracticeScenario content data
- ArenaPage with scenario selection
- Battle/encounter flow using existing SkillCards
- RealWorldQuest generation from completed scenarios
- QuestLogPage

## Phase 7: Future - Enhanced Analytics (Not Started)
- Charts for mood/anxiety trends over time
- Per-card usage history
- Emotion frequency analysis
- Export to CSV/JSON

## Phase 8: Future - PWA / Offline (Not Started)
- Service worker for offline use
- Install prompt
- App icon set
- Manifest.json
