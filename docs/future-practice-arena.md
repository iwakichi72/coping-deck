# Future Practice Arena - Design Document

## Philosophy

The Practice Arena is NOT a game where you "defeat" emotions. The philosophy is:

> Emotions are not enemies to be destroyed. They are signals to be heard, sensations to be given space, and patterns to be understood.

The arena creates a structured practice environment where users can:
1. **Create distance** from overwhelming thoughts and feelings
2. **Delay impulses** by rehearsing pause strategies
3. **Expand choices** by practicing multiple responses to a trigger
4. **Convert to small steps** by finding concrete, tiny actions from abstract skill knowledge

Virtual Enemies represent **cognitive and emotional patterns**, not external threats. Defeating them means: "I noticed the pattern, I created distance, I chose how to respond."

## Core Types

All types are defined in `src/domain/futureArenaTypes.ts`.

### VirtualEnemy

Represents a cognitive/emotional pattern the user is practicing against.

```
EnemyType:
  inner-critic       → Self-blame, shame, harsh self-judgment
  avoidance-pull     → Pull toward avoiding discomfort
  catastrophizer     → Worst-case thinking spirals
  freeze-response    → Overwhelm that stops action
  emotional-flood    → Rapid escalation of emotion intensity
  rumination-loop    → Repetitive, circular negative thinking
```

Each VirtualEnemy has:
- `attackLines`: The "voice" of the pattern (e.g., "どうせ無理だ" for inner-critic)
- `triggeredEmotions`: Which EmotionTypes this pattern typically activates
- `recommendedSkillCardIds`: Which preset SkillCards are most effective against it
- `scenarioTags`: Contexts where this pattern appears

### PracticeScenario

A structured situation where a VirtualEnemy appears.

```
ScenarioType:
  workplace     → Work environment triggers
  social        → Interpersonal / relationship triggers
  family        → Family dynamics
  solo          → Alone, at home, internal triggers
  daily-routine → Everyday tasks and transitions
```

A scenario presents: the situation description, the enemy that appears, available skill cards to use, and a real-world quest template if successfully navigated.

### RealWorldQuest

Generated from completing a PracticeScenario. A concrete, real-world action the user commits to doing today/this week.

Example: "今日、報告書を5分だけ開く" (from BehavioralActivation + avoidance-pull scenario)

## Connection to Existing Systems

### SkillCard.futureArenaHooks

Already defined on every preset card:
- `usefulAgainst`: Which enemy types / patterns this card counters
- `expectedEffects`: What cognitive/emotional shifts this card produces
- `realWorldQuestHint`: Template for generating a RealWorldQuest

### SkillUsageLog.optionalScenarioTag

When a log is created through an Arena scenario, this field captures the `PracticeScenario.id`, allowing future analytics to show which scenarios led to which outcomes.

## Arena Flow (Not Implemented)

```
ArenaPage
  → Select ScenarioType (workplace / social / etc.)
  → View scenario description
  → VirtualEnemy "appears" with attack lines
  → User selects a SkillCard to respond
  → Card steps are shown as response
  → After-scores captured
  → RealWorldQuest offered
  → QuestLog updated
```

## Implementation Order for Next Phase

1. Create VirtualEnemy content data (at least 6 enemies, one per EnemyType)
2. Create PracticeScenario content data (2-3 per ScenarioType = 10-15 scenarios)
3. Build ArenaPage with scenario selection UI
4. Build encounter flow (enemy attack → card selection → steps → after-scores)
5. Build RealWorldQuest generation from `realWorldQuestHint` template
6. Build QuestLogPage
7. Connect completed quests back to UsageLog via `optionalScenarioTag`
8. Add arena stats to HomePage

## Content Guidelines for Arena

- Enemy attack lines must be recognizable and non-stigmatizing ("あの失敗のことが頭から離れない" not "お前はダメだ")
- Victory is "I noticed and chose a response" not "I eliminated the feeling"
- Real-world quests must be genuinely small (5-15 minutes max)
- No scoring/points/rewards that could create unhealthy gamification
- Scenarios should feel realistic, not dramatic

## Relationship to MVP

The MVP (current implementation) already:
- Includes all FutureArena type definitions
- Populates `futureArenaHooks` on all 14 preset cards
- Provides `optionalScenarioTag` field on SkillUsageLog
- Has the storage layer ready for quest data

The Arena feature requires only additive changes — no MVP code needs to be modified.
