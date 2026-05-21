interface PillOption<V> {
  value: V;
  label: string;
}

interface FilterPillsProps<V extends string | number> {
  label?: string;
  /** "all" 用ピル + 各 option ピルを並べる */
  options: PillOption<V>[];
  selected: V | 'all';
  onChange: (next: V | 'all') => void;
  allLabel?: string;
}

/**
 * 「すべて + 選択肢」型のフィルタピル群。並び順切替もこの形に乗る。
 * 旧 LibraryPage の 3 ブロック分の重複（〜80行）を 1 コンポーネントに集約。
 */
export function FilterPills<V extends string | number>({
  label,
  options,
  selected,
  onChange,
  allLabel = 'すべて',
}: FilterPillsProps<V>) {
  return (
    <div>
      {label && <p className="text-xs text-zinc-500 mb-1.5">{label}</p>}
      <div className="flex flex-wrap gap-1.5">
        <Pill active={selected === 'all'} onClick={() => onChange('all')}>
          {allLabel}
        </Pill>
        {options.map(opt => (
          <Pill
            key={String(opt.value)}
            active={selected === opt.value}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </Pill>
        ))}
      </div>
    </div>
  );
}

/**
 * "all" を持たない、純粋な toggle 用のピル群（並び順切替で使う）。
 */
interface ChoicePillsProps<V extends string | number> {
  label?: string;
  options: PillOption<V>[];
  selected: V;
  onChange: (next: V) => void;
}

export function ChoicePills<V extends string | number>({
  label,
  options,
  selected,
  onChange,
}: ChoicePillsProps<V>) {
  return (
    <div>
      {label && <p className="text-xs text-zinc-500 mb-1.5">{label}</p>}
      <div className="flex flex-wrap gap-1.5">
        {options.map(opt => (
          <Pill
            key={String(opt.value)}
            active={selected === opt.value}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </Pill>
        ))}
      </div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
        active
          ? 'bg-zinc-700 text-zinc-100 border-zinc-500'
          : 'bg-transparent text-zinc-500 border-zinc-700 hover:border-zinc-500'
      }`}
    >
      {children}
    </button>
  );
}
