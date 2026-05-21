/*
 * カードの中央に重ねる線画モチーフ。
 * 各モチーフは viewBox="0 0 100 100" 想定で、50,50 を中心に
 * 約 ±28 の範囲に収まるよう描く。
 * stroke は currentColor。呼び出し側で色と透明度を制御。
 */
/* eslint-disable react-refresh/only-export-components --
   このファイルは SVG コンポーネントのレジストリで、Motifs Record を経由してのみ参照される。
   ファイル単位で fast-refresh の対象から外す。 */

export type MotifKey =
  | 'wave'
  | 'leaf'
  | 'mountain'
  | 'compass'
  | 'circle'
  | 'stone'
  | 'lantern'
  | 'hand'
  | 'footprint'
  | 'moon'
  | 'sun'
  | 'seed'
  | 'bridge'
  | 'clock'
  | 'anchor'
  | 'mirror'
  | 'letter';

const COMMON = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Wave() {
  return (
    <g {...COMMON}>
      <path d="M22 45 Q32 38, 42 45 T62 45 T82 45" />
      <path d="M22 55 Q32 48, 42 55 T62 55 T82 55" opacity="0.7" />
      <path d="M28 65 Q38 58, 48 65 T68 65" opacity="0.45" />
    </g>
  );
}

function Leaf() {
  return (
    <g {...COMMON}>
      <path d="M30 70 C 30 45, 50 30, 70 30 C 70 55, 55 70, 30 70 Z" />
      <path d="M32 68 L 68 32" opacity="0.7" />
      <path d="M44 60 L 52 52 M52 60 L 60 52 M40 52 L 48 44" opacity="0.5" />
    </g>
  );
}

function Mountain() {
  return (
    <g {...COMMON}>
      <path d="M20 70 L 38 42 L 50 56 L 64 36 L 80 70 Z" />
      <path d="M38 42 L 44 50" opacity="0.55" />
      <path d="M64 36 L 70 46" opacity="0.55" />
      <circle cx="64" cy="32" r="3" fill="currentColor" opacity="0.35" stroke="none" />
    </g>
  );
}

function Compass() {
  return (
    <g {...COMMON}>
      <circle cx="50" cy="50" r="22" />
      <path d="M50 32 L 56 50 L 50 68 L 44 50 Z" />
      <line x1="50" y1="24" x2="50" y2="28" opacity="0.6" />
      <line x1="50" y1="72" x2="50" y2="76" opacity="0.6" />
      <line x1="24" y1="50" x2="28" y2="50" opacity="0.6" />
      <line x1="72" y1="50" x2="76" y2="50" opacity="0.6" />
    </g>
  );
}

function Circle() {
  return (
    <g {...COMMON}>
      <circle cx="50" cy="50" r="10" />
      <circle cx="50" cy="50" r="18" opacity="0.65" />
      <circle cx="50" cy="50" r="26" opacity="0.4" />
      <circle cx="50" cy="50" r="2" fill="currentColor" stroke="none" />
    </g>
  );
}

function Stone() {
  return (
    <g {...COMMON}>
      <path d="M28 60 Q26 50, 36 44 Q48 36, 60 40 Q74 46, 72 56 Q70 66, 58 68 Q40 70, 28 60 Z" />
      <path d="M40 50 Q48 46, 56 50" opacity="0.5" />
    </g>
  );
}

function Lantern() {
  return (
    <g {...COMMON}>
      <path d="M40 32 L 60 32" />
      <path d="M44 32 L 42 40 Q42 56, 50 64 Q58 56, 58 40 L 56 32" />
      <line x1="50" y1="32" x2="50" y2="24" opacity="0.55" />
      <circle cx="50" cy="46" r="3" fill="currentColor" stroke="none" opacity="0.7" />
      <path d="M36 70 L 64 70" opacity="0.5" />
    </g>
  );
}

function Hand() {
  return (
    <g {...COMMON}>
      <path d="M30 64 Q30 50, 40 46 L 42 30 Q44 26, 48 30 L 48 44 L 52 44 L 52 28 Q54 24, 58 28 L 58 44 L 62 44 L 62 30 Q64 26, 68 30 L 68 46 Q72 50, 70 60 Q68 70, 58 72 L 42 72 Q32 72, 30 64 Z" />
    </g>
  );
}

function Footprint() {
  return (
    <g {...COMMON}>
      <ellipse cx="38" cy="58" rx="6" ry="9" />
      <circle cx="36" cy="46" r="2" />
      <circle cx="42" cy="44" r="1.6" />
      <ellipse cx="62" cy="68" rx="6" ry="9" opacity="0.6" />
      <circle cx="60" cy="56" r="2" opacity="0.6" />
      <circle cx="66" cy="54" r="1.6" opacity="0.6" />
    </g>
  );
}

function Moon() {
  return (
    <g {...COMMON}>
      <path d="M62 30 A 22 22 0 1 0 62 70 A 16 16 0 1 1 62 30 Z" />
      <circle cx="32" cy="34" r="1" fill="currentColor" stroke="none" opacity="0.6" />
      <circle cx="28" cy="58" r="1.2" fill="currentColor" stroke="none" opacity="0.5" />
      <circle cx="38" cy="74" r="0.9" fill="currentColor" stroke="none" opacity="0.5" />
    </g>
  );
}

function Sun() {
  return (
    <g {...COMMON}>
      <circle cx="50" cy="50" r="12" />
      <line x1="50" y1="26" x2="50" y2="32" />
      <line x1="50" y1="68" x2="50" y2="74" />
      <line x1="26" y1="50" x2="32" y2="50" />
      <line x1="68" y1="50" x2="74" y2="50" />
      <line x1="33" y1="33" x2="37" y2="37" opacity="0.7" />
      <line x1="63" y1="63" x2="67" y2="67" opacity="0.7" />
      <line x1="33" y1="67" x2="37" y2="63" opacity="0.7" />
      <line x1="63" y1="37" x2="67" y2="33" opacity="0.7" />
    </g>
  );
}

function Seed() {
  return (
    <g {...COMMON}>
      <path d="M50 70 L 50 50" />
      <path d="M50 52 Q 40 46, 36 36" />
      <path d="M50 50 Q 62 44, 66 34" />
      <ellipse cx="50" cy="72" rx="10" ry="3" opacity="0.5" />
    </g>
  );
}

function Bridge() {
  return (
    <g {...COMMON}>
      <path d="M22 60 Q 50 32, 78 60" />
      <line x1="22" y1="60" x2="22" y2="70" />
      <line x1="78" y1="60" x2="78" y2="70" />
      <line x1="32" y1="56" x2="32" y2="68" opacity="0.55" />
      <line x1="50" y1="48" x2="50" y2="68" opacity="0.55" />
      <line x1="68" y1="56" x2="68" y2="68" opacity="0.55" />
      <line x1="18" y1="70" x2="82" y2="70" opacity="0.6" />
    </g>
  );
}

function Clock() {
  return (
    <g {...COMMON}>
      <circle cx="50" cy="50" r="22" />
      <line x1="50" y1="50" x2="50" y2="34" />
      <line x1="50" y1="50" x2="62" y2="56" />
      <circle cx="50" cy="50" r="1.5" fill="currentColor" stroke="none" />
      <line x1="50" y1="26" x2="50" y2="29" opacity="0.6" />
      <line x1="74" y1="50" x2="71" y2="50" opacity="0.6" />
      <line x1="50" y1="74" x2="50" y2="71" opacity="0.6" />
      <line x1="26" y1="50" x2="29" y2="50" opacity="0.6" />
    </g>
  );
}

function Anchor() {
  return (
    <g {...COMMON}>
      <circle cx="50" cy="32" r="4" />
      <line x1="50" y1="36" x2="50" y2="68" />
      <line x1="40" y1="44" x2="60" y2="44" />
      <path d="M30 56 Q 30 70, 50 72 Q 70 70, 70 56" />
      <line x1="30" y1="56" x2="26" y2="60" opacity="0.7" />
      <line x1="70" y1="56" x2="74" y2="60" opacity="0.7" />
    </g>
  );
}

function Mirror() {
  return (
    <g {...COMMON}>
      <ellipse cx="50" cy="44" rx="18" ry="20" />
      <path d="M50 64 L 50 74" />
      <path d="M40 74 L 60 74" />
      <path d="M42 40 Q 50 32, 58 38" opacity="0.55" />
    </g>
  );
}

function Letter() {
  return (
    <g {...COMMON}>
      <rect x="26" y="36" width="48" height="32" rx="2" />
      <path d="M26 38 L 50 56 L 74 38" />
      <line x1="34" y1="60" x2="44" y2="60" opacity="0.5" />
    </g>
  );
}

export const Motifs: Record<MotifKey, () => JSX.Element> = {
  wave: Wave,
  leaf: Leaf,
  mountain: Mountain,
  compass: Compass,
  circle: Circle,
  stone: Stone,
  lantern: Lantern,
  hand: Hand,
  footprint: Footprint,
  moon: Moon,
  sun: Sun,
  seed: Seed,
  bridge: Bridge,
  clock: Clock,
  anchor: Anchor,
  mirror: Mirror,
  letter: Letter,
};
