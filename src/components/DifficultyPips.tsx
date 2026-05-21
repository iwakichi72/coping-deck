interface DifficultyPipsProps {
  /** 1〜5 */
  n: number;
}

export function DifficultyPips({ n }: DifficultyPipsProps) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`難易度 ${n}/5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className={`w-1.5 h-1.5 rotate-45 ${
            i <= n ? 'bg-zinc-300' : 'bg-zinc-700'
          }`}
        />
      ))}
    </span>
  );
}
