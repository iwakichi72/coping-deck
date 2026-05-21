interface RatingScaleProps {
  label: string;
  description?: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}

/**
 * 1〜max のボタン列で 5 段階評価を選ぶ。
 * 効果 / 使いやすさ など、同形の評価入力で繰り返し使う。
 */
export function RatingScale({
  label,
  description,
  value,
  onChange,
  max = 5,
}: RatingScaleProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-zinc-300">{label}</label>
        <span className="text-lg font-bold text-zinc-100">
          {value}/{max}
        </span>
      </div>
      {description && <p className="text-xs text-zinc-500">{description}</p>}
      <div className="flex gap-2">
        {Array.from({ length: max }, (_, i) => i + 1).map(v => (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
              value === v
                ? 'bg-zinc-200 text-zinc-900 border-zinc-200'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
