# Coping Deck - Requirements

## Purpose

Coping Deck is a local-first self-care support tool. It provides skill cards based on evidence-informed psychotherapy frameworks (CBT, DBT, ACT, Behavioral Activation) to help users practice coping strategies independently.

**This is NOT a medical device.** It does not diagnose, treat, or replace professional care.

## Safety Requirements

- Safety notice must appear on: HomePage, UseCardPage (rating step), GeneratorPage, CardDetailPage
- No diagnostic language. Cards use supportive, educational framing only
- Users in crisis must be directed to professional or emergency resources
- No collection of personal data

## MVP Scope

### In Scope
- 14 preset skill cards (CBT, DBT, ACT, Behavioral Activation)
- Card library with filtering by therapy type, emotion, and difficulty
- Card detail view with full content
- Template-based card generator (no external APIs)
- Multi-step skill usage flow with before/after scoring
- Usage log with per-session records
- Home page with stats (total cards, logs, avg effectiveness, top cards, recent logs)
- Local-only storage via localStorage

### Out of Scope (MVP)
- Practice Arena / Virtual Enemy system
- Real-World Quests
- User accounts or sync
- External AI APIs
- Reminders or notifications
- Social / sharing features
- Analytics or reporting beyond home stats

## Tech Stack

- Vite 5 + React 18 + TypeScript 5
- Tailwind CSS 3 (dark theme)
- React Router v6
- uuid for ID generation
- localStorage for all persistence (no backend)

## Data Types

- `SkillCard`: preset and user-generated cards with all metadata
- `SkillUsageLog`: per-session records including before/after scores, work text, effectiveness/ease ratings
- `FutureArenaHooks`: stub metadata on SkillCard for future arena integration

## Therapy Framework Coverage

| Type | Label | Focus |
|------|-------|-------|
| CBT | CBT | Cognitive restructuring, evidence checking |
| DBT | DBT | Distress tolerance, emotion regulation, impulse control |
| ACT | ACT | Defusion, acceptance, values-based action |
| BehavioralActivation | 行動活性化 | Activity scheduling, minimal action, momentum |
| Mixed | Mixed | Auto-selected based on target emotions |
