import React from 'react';
import { cn } from '../utils/cn';

interface ProcessingShimmerProps {
  className?: string;
}

export function ProcessingShimmer({ className }: ProcessingShimmerProps) {
  return (
    <div className={cn('animate-pulse', className)}>
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="space-y-2">
          <div className="h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    </div>
  );
}

interface DocumentProcessingProps {
  step: string;
  progress?: number;
}

export function DocumentProcessing({ step, progress }: DocumentProcessingProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-cyan-400 animate-spin" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">{step}</p>
          {progress !== undefined && (
            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}