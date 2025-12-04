import React from 'react';
import { cn } from '../utils/cn';
import type { FlagStatus } from '@cleverterm/types';

interface StatusDotProps {
  status: FlagStatus;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
}

export function StatusDot({ status, size = 'md', pulse = false, className }: StatusDotProps) {
  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3.5 w-3.5',
  };

  const statusColors = {
    RED: {
      bg: 'bg-status-danger',
      shadow: 'shadow-[0_0_8px_rgba(255,59,48,0.4)]',
      ring: 'ring-status-danger/20',
    },
    YELLOW: {
      bg: 'bg-status-warning',
      shadow: 'shadow-[0_0_8px_rgba(255,159,10,0.4)]',
      ring: 'ring-status-warning/20',
    },
    GREEN: {
      bg: 'bg-status-success',
      shadow: 'shadow-[0_0_8px_rgba(48,209,88,0.4)]',
      ring: 'ring-status-success/20',
    },
  };

  const statusLabels = {
    RED: 'Critical issue',
    YELLOW: 'Needs attention',
    GREEN: 'Looks good',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full ring-2',
        sizeClasses[size],
        statusColors[status].bg,
        statusColors[status].shadow,
        statusColors[status].ring,
        pulse && 'animate-pulse',
        className
      )}
      role="status"
      aria-label={statusLabels[status]}
    />
  );
}

// Status Badge with label
interface StatusBadgeProps {
  status: FlagStatus;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusBadge({ status, label, size = 'md', className }: StatusBadgeProps) {
  const statusLabels = {
    RED: label || 'Critical',
    YELLOW: label || 'Caution',
    GREEN: label || 'Good',
  };

  const statusStyles = {
    RED: 'bg-status-danger/10 text-[#C41E3A] border-status-danger/20',
    YELLOW: 'bg-status-warning/10 text-[#9A6700] border-status-warning/20',
    GREEN: 'bg-status-success/10 text-[#1B873B] border-status-success/20',
  };

  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border',
        statusStyles[status],
        sizeStyles[size],
        className
      )}
    >
      <StatusDot status={status} size="sm" />
      {statusLabels[status]}
    </span>
  );
}
