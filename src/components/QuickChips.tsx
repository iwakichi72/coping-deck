interface QuickChipsProps {
  chips: string[];
  onPick: (text: string) => void;
  label?: string;
}

export function QuickChips({ chips, onPick, label }: QuickChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="space-y-1.5">
      {label && <p className="text-xs text-zinc-500">{label}</p>}
      <div className="flex flex-wrap gap-1.5">
        {chips.map(chip => (
          <button
            key={chip}
            type="button"
            onClick={() => onPick(chip)}
            className="px-2.5 py-1 rounded-full text-xs text-zinc-300 bg-zinc-800 border border-zinc-700 hover:border-zinc-500 hover:text-zinc-100 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
