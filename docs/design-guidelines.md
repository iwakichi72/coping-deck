# Coping Deck - Design Guidelines

## Philosophy

Calm, grounded, non-clinical. The aesthetic is a dark card-game environment — like carrying a deck of tools in your pocket. Not a hospital. Not a game either. Somewhere in between: purposeful, quiet, capable.

## Mode Hierarchy

アプリは二層構成（[requirements.md](./requirements.md) 参照）。デザイン上の扱いに差をつける。

| モード | UI トーン | 視覚的扱い |
|---|---|---|
| 日常モード（ホーム / カード / 記録） | 即時性・低摩擦・最小ステップ | 主役。ホームを起動直後の入口とし、目立つ位置に気分タグや候補カードを置く |
| 練習モード（練習） | 没入感はあってよいが、ゲーミフィケーション演出は控えめ | 副。タブ内に閉じ、ホーム導線からは "今日のクエスト" のみが顔を出す |

### やらないこと

- ポイント、レベル、ストリーク、レアリティ、ガチャ的演出
- 「✨解放されました」のような達成バナー
- カードロック / シルエット
- 「連続X日達成」のような継続プレッシャー

## Color System

### Base (Zinc)
- Background: zinc-950 (#09090b)
- Surface: zinc-900
- Border: zinc-800
- Secondary border (hover): zinc-600
- Text primary: zinc-100
- Text secondary: zinc-400
- Text muted: zinc-500-600

### Therapy Type Colors
| Type | Background | Text | Border |
|------|-----------|------|--------|
| CBT | blue-900/40 | blue-300 | blue-700 |
| DBT | purple-900/40 | purple-300 | purple-700 |
| ACT | green-900/40 | green-300 | green-700 |
| BehavioralActivation | orange-900/40 | orange-300 | orange-700 |
| Mixed | zinc-700/40 | zinc-300 | zinc-600 |

### Safety Notice
- Background: amber-950/40
- Border: amber-700/50
- Text: amber-200/80

### Success / Delta colors
- Positive change: green-400
- Negative change: red-400
- Neutral: zinc-500

## Typography

- Font stack: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif
- Headings: font-bold, zinc-100
- Body: text-sm, zinc-300-400
- Captions/labels: text-xs, zinc-500-600
- Badges: text-xs, font-medium

## Layout

- Max width: max-w-lg (mobile-first, centered on desktop)
- Horizontal padding: px-4
- Card radius: rounded-xl
- Section spacing: space-y-6
- Bottom navigation: fixed, 4 items

## Component Patterns

### Cards (SkillCardItem)
- Dark surface (zinc-900) with zinc-800 border
- Hover: border lifts to zinc-600, background lightens
- Title + badge row, description clamp-2, emotion chips, difficulty/stats row

### Badges (CardBadge)
- Pill shape, colored by therapy type
- Muted background, colored text and border

### Sliders (ScoreSlider)
- Full width, dark track (zinc-700)
- White thumb
- Label + numeric value aligned

### Safety Notice
- Amber-tinted, small text, icon prefix
- Appears after interaction points, never blocking

## Language Guidelines

### Do
- Use neutral, descriptive language: "このスキルを使う", "記録する"
- Use first-person prompts: "今あなたは..."
- Use hedged language: "かもしれない", "ことがある"
- Acknowledge difficulty: "難しいと感じることもある"

### Do Not
- Never say: "治す", "治療する", "診断"
- Never guarantee outcomes
- Never use clinical severity language
- Never say emotions are wrong or bad

## Accessibility Notes

- Minimum touch targets: 44x44px (use py-2.5+ for interactive elements)
- Color is not the only differentiator (use text labels alongside badge colors)
- Focus rings on interactive elements
- Japanese text: use system font stack for CJK rendering
