import { useEffect, useId, useState } from 'react';

// ≥80 emerald→purple, 60–79 purple→fuchsia, below amber
export const scoreTone = (score) => {
  if (score >= 80) return { from: '#10B981', to: '#7C3AED', label: 'Strong match', text: 'text-emerald-600' };
  if (score >= 60) return { from: '#7C3AED', to: '#D946EF', label: 'Good match', text: 'text-primary-600' };
  return { from: '#F59E0B', to: '#FB923C', label: 'Possible match', text: 'text-amber-600' };
};

// Circular gradient ring that animates up to the match percentage
export default function MatchScore({ score, size = 64, stroke = 6, textClassName = 'text-sm', tone: toneOverride }) {
  const gradientId = `match-${useId().replace(/:/g, '')}`;
  const [shown, setShown] = useState(0);
  const tone = toneOverride || scoreTone(score);

  useEffect(() => {
    // Short delay so the empty ring paints first and the fill animates in
    const timer = setTimeout(() => setShown(score), 80);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - shown / 100);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-label={`${score}% match`}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={tone.from} />
            <stop offset="100%" stopColor={tone.to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#EDE9FE" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <span className={`absolute inset-0 flex items-center justify-center font-extrabold text-primary-950 ${textClassName}`}>
        {score}%
      </span>
    </div>
  );
}
