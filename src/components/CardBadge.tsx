import type { TherapyType } from '../domain/skillCardTypes';

const THERAPY_COLORS: Record<TherapyType, { bg: string; text: string; border: string }> = {
  CBT: { bg: 'bg-blue-900/40', text: 'text-blue-300', border: 'border-blue-700' },
  DBT: { bg: 'bg-purple-900/40', text: 'text-purple-300', border: 'border-purple-700' },
  ACT: { bg: 'bg-green-900/40', text: 'text-green-300', border: 'border-green-700' },
  BehavioralActivation: { bg: 'bg-orange-900/40', text: 'text-orange-300', border: 'border-orange-700' },
  Mixed: { bg: 'bg-zinc-700/40', text: 'text-zinc-300', border: 'border-zinc-600' },
};

const THERAPY_LABELS: Record<TherapyType, string> = {
  CBT: 'CBT',
  DBT: 'DBT',
  ACT: 'ACT',
  BehavioralActivation: '行動活性化',
  Mixed: 'Mixed',
};

interface CardBadgeProps {
  therapyType: TherapyType;
}

export function CardBadge({ therapyType }: CardBadgeProps) {
  const colors = THERAPY_COLORS[therapyType];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colors.bg} ${colors.text} ${colors.border}`}
    >
      {THERAPY_LABELS[therapyType]}
    </span>
  );
}
