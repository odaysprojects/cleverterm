import React from 'react';
import { cn } from '../utils/cn';

interface DealScoreMeterProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

export function DealScoreMeter({
  score,
  showLabel = true,
  size = 'md',
  animated = true,
  className,
}: DealScoreMeterProps) {
  const normalizedScore = Math.min(100, Math.max(0, score));

  const getScoreConfig = () => {
    if (normalizedScore >= 80) {
      return {
        color: 'text-status-success',
        barColor: 'from-status-success to-emerald-400',
        bgColor: 'bg-status-success/10',
        glowColor: 'shadow-[0_0_20px_rgba(48,209,88,0.3)]',
        label: 'Good Deal',
        description: 'This contract looks favorable',
      };
    }
    if (normalizedScore >= 60) {
      return {
        color: 'text-status-warning',
        barColor: 'from-status-warning to-amber-400',
        bgColor: 'bg-status-warning/10',
        glowColor: 'shadow-[0_0_20px_rgba(255,159,10,0.3)]',
        label: 'Review Carefully',
        description: 'Some terms need attention',
      };
    }
    return {
      color: 'text-status-danger',
      barColor: 'from-status-danger to-red-400',
      bgColor: 'bg-status-danger/10',
      glowColor: 'shadow-[0_0_20px_rgba(255,59,48,0.3)]',
      label: 'Major Concerns',
      description: 'Significant issues identified',
    };
  };

  const config = getScoreConfig();

  const sizeConfig = {
    sm: {
      scoreText: 'text-2xl',
      barHeight: 'h-1.5',
      labelText: 'text-xs',
      spacing: 'space-y-1.5',
    },
    md: {
      scoreText: 'text-4xl',
      barHeight: 'h-2',
      labelText: 'text-sm',
      spacing: 'space-y-2',
    },
    lg: {
      scoreText: 'text-5xl',
      barHeight: 'h-3',
      labelText: 'text-base',
      spacing: 'space-y-3',
    },
  };

  const sizes = sizeConfig[size];

  return (
    <div className={cn(sizes.spacing, className)}>
      {/* Score Display */}
      <div className="flex items-baseline gap-1">
        <span
          className={cn(
            'font-bold tabular-nums tracking-tight',
            sizes.scoreText,
            config.color
          )}
        >
          {normalizedScore}
        </span>
        <span className="text-ink-tertiary text-sm font-medium">/100</span>
      </div>

      {/* Progress Bar */}
      <div className={cn('w-full rounded-full bg-paper-sunken overflow-hidden', sizes.barHeight)}>
        <div
          className={cn(
            'h-full rounded-full bg-gradient-to-r',
            config.barColor,
            animated && 'transition-all duration-700 ease-out-expo'
          )}
          style={{ width: `${normalizedScore}%` }}
        />
      </div>

      {/* Label */}
      {showLabel && (
        <div className="flex items-center gap-2">
          <span className={cn('font-semibold', sizes.labelText, config.color)}>
            {config.label}
          </span>
        </div>
      )}
    </div>
  );
}

// Compact circular score display
interface CircularScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function CircularScore({ score, size = 'md', showLabel = false, className }: CircularScoreProps) {
  const normalizedScore = Math.min(100, Math.max(0, score));

  const getConfig = () => {
    if (normalizedScore >= 80) {
      return {
        color: 'text-status-success',
        strokeColor: 'stroke-status-success',
        bgColor: 'bg-status-success/5',
        borderColor: 'border-status-success/20',
        label: 'Good',
      };
    }
    if (normalizedScore >= 60) {
      return {
        color: 'text-status-warning',
        strokeColor: 'stroke-status-warning',
        bgColor: 'bg-status-warning/5',
        borderColor: 'border-status-warning/20',
        label: 'Review',
      };
    }
    return {
      color: 'text-status-danger',
      strokeColor: 'stroke-status-danger',
      bgColor: 'bg-status-danger/5',
      borderColor: 'border-status-danger/20',
      label: 'Concern',
    };
  };

  const config = getConfig();

  const sizeConfig = {
    sm: { dimension: 48, strokeWidth: 3, fontSize: 'text-sm' },
    md: { dimension: 64, strokeWidth: 4, fontSize: 'text-lg' },
    lg: { dimension: 80, strokeWidth: 5, fontSize: 'text-xl' },
  };

  const { dimension, strokeWidth, fontSize } = sizeConfig[size];
  const radius = (dimension - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (normalizedScore / 100) * circumference;

  return (
    <div className={cn('inline-flex flex-col items-center gap-1', className)}>
      <div
        className={cn(
          'relative rounded-full border',
          config.bgColor,
          config.borderColor
        )}
        style={{ width: dimension, height: dimension }}
      >
        <svg
          className="absolute inset-0 -rotate-90"
          width={dimension}
          height={dimension}
        >
          {/* Background circle */}
          <circle
            className="stroke-border"
            strokeWidth={strokeWidth}
            fill="none"
            r={radius}
            cx={dimension / 2}
            cy={dimension / 2}
          />
          {/* Progress circle */}
          <circle
            className={cn(config.strokeColor, 'transition-all duration-700 ease-out-expo')}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            r={radius}
            cx={dimension / 2}
            cy={dimension / 2}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: offset,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('font-bold tabular-nums', fontSize, config.color)}>
            {normalizedScore}
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={cn('text-xs font-medium', config.color)}>
          {config.label}
        </span>
      )}
    </div>
  );
}
