import React from 'react';
import { cn } from '../utils/cn';

interface ExcerptCardProps {
  excerpt: string;
  highlighted?: boolean;
  className?: string;
}

export function ExcerptCard({ excerpt, highlighted = false, className }: ExcerptCardProps) {
  return (
    <div
      className={cn(
        'p-4 rounded-lg border',
        highlighted
          ? 'bg-yellow-50 border-yellow-200'
          : 'bg-gray-50 border-gray-200',
        className
      )}
    >
      <p className="text-sm leading-relaxed text-gray-700 font-mono">
        {excerpt}
      </p>
    </div>
  );
}