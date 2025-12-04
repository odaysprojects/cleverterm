import React from 'react';
import { cn } from '../utils/cn';
import type { ConfidenceLevel } from '@cleverterm/types';

interface ConfidenceChipProps {
  confidence: ConfidenceLevel;
  className?: string;
}

export function ConfidenceChip({ confidence, className }: ConfidenceChipProps) {
  const confidenceClasses = {
    HIGH: 'bg-blue-100 text-blue-800 border-blue-200',
    MED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    LOW: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  const labels = {
    HIGH: 'High confidence',
    MED: 'Medium confidence',
    LOW: 'Low confidence',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        confidenceClasses[confidence],
        className
      )}
    >
      {labels[confidence]}
    </span>
  );
}