import React from 'react';
import { cn } from '../utils/cn';

interface DealScoreMeterProps {
  score: number;
  showLabel?: boolean;
  className?: string;
}

export function DealScoreMeter({ score, showLabel = true, className }: DealScoreMeterProps) {
  const getScoreColor = () => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getBarColor = () => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-red-600';
  };

  const getScoreLabel = () => {
    if (score >= 80) return 'Good Deal';
    if (score >= 60) return 'Review Carefully';
    return 'Major Concerns';
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between">
        <span className={cn('text-3xl font-bold', getScoreColor())}>
          {score}
        </span>
        <span className="text-sm text-gray-500">/100</span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={cn('h-2.5 rounded-full transition-all duration-300', getBarColor())}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>

      {showLabel && (
        <p className={cn('text-sm font-medium', getScoreColor())}>
          {getScoreLabel()}
        </p>
      )}
    </div>
  );
}