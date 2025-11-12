import React from 'react';
import { cn } from '../utils/cn';
import type { FlagStatus } from '@lumdeal/types';

interface StatusDotProps {
  status: FlagStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StatusDot({ status, size = 'md', className }: StatusDotProps) {
  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-3 w-3',
    lg: 'h-4 w-4',
  };

  const statusClasses = {
    RED: 'bg-red-600',
    YELLOW: 'bg-amber-500',
    GREEN: 'bg-green-600',
  };

  return (
    <span
      className={cn(
        'inline-block rounded-full',
        sizeClasses[size],
        statusClasses[status],
        className
      )}
      aria-label={`Status: ${status.toLowerCase()}`}
    />
  );
}