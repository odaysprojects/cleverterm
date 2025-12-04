'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProcessingJob, STAGES, useProcessingJobs } from './ProcessingJobsContext';

interface ProcessingCardProps {
  job: ProcessingJob;
}

export default function ProcessingCard({ job }: ProcessingCardProps) {
  const { dismissJob } = useProcessingJobs();
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  const isComplete = job.processingState === 'REPORT_READY';
  const isFailed = job.processingState === 'FAILED';

  // Update elapsed time
  useEffect(() => {
    if (isComplete || isFailed) return;

    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - job.startedAt.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [job.startedAt, isComplete, isFailed]);

  // Show confetti on completion
  useEffect(() => {
    if (isComplete && !showConfetti) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
    }
  }, [isComplete, showConfetti]);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  // Completion state
  if (isComplete) {
    const summary = job.flagSummary;
    const scoreColor = summary
      ? summary.dealScore >= 80
        ? 'text-emerald-600'
        : summary.dealScore >= 60
        ? 'text-amber-600'
        : 'text-red-600'
      : 'text-black';

    return (
      <div className="relative overflow-hidden border-2 border-emerald-200 bg-emerald-50/50 rounded-xl p-4 animate-scale-in">
        {/* Confetti particles */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-confetti"
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  backgroundColor: ['#10b981', '#34d399', '#6ee7b7', '#fbbf24', '#f59e0b'][i % 5],
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}

        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <h3 className="font-medium text-black truncate">{job.fileName}</h3>
            </div>

            {summary && (
              <div className="mt-3 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-black/50">Score:</span>
                  <span className={`text-lg font-semibold ${scoreColor}`}>
                    {summary.dealScore}
                  </span>
                </div>

                {!summary.allGreen && (
                  <div className="flex items-center gap-2 text-sm">
                    {summary.critical > 0 && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        {summary.critical}
                      </span>
                    )}
                    {summary.high > 0 && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        {summary.high}
                      </span>
                    )}
                    {summary.medium > 0 && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-yellow-400" />
                        {summary.medium}
                      </span>
                    )}
                  </div>
                )}

                {summary.allGreen && (
                  <span className="text-sm text-emerald-600 font-medium">
                    All clear!
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 ml-4">
            <Link
              href={`/report/${job.reportId}`}
              className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-black/80 transition-colors"
            >
              View Report
            </Link>
            <button
              onClick={() => dismissJob(job.reportId)}
              className="p-2 text-black/30 hover:text-black/60 transition-colors"
              aria-label="Dismiss"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Failed state
  if (isFailed) {
    return (
      <div className="border-2 border-red-200 bg-red-50/50 rounded-xl p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <h3 className="font-medium text-black truncate">{job.fileName}</h3>
            </div>
            <p className="mt-1 text-sm text-red-600">
              {job.error || 'Analysis failed. Please try again.'}
            </p>
          </div>

          <button
            onClick={() => dismissJob(job.reportId)}
            className="ml-4 px-3 py-1.5 text-sm text-red-600 hover:text-red-800 transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  // Processing state
  return (
    <div className="relative border border-black/10 rounded-xl p-4 overflow-hidden bg-gradient-to-r from-white to-black/[0.02]">
      {/* Shimmer border effect */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-accent-cyan/20 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-accent-cyan animate-pulse-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <h3 className="font-medium text-black truncate">{job.fileName}</h3>
          </div>
          <span className="text-xs text-black/40">{formatTime(elapsedTime)}</span>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-black/5 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-accent-cyan to-emerald-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${job.progress}%` }}
          />
        </div>

        {/* Stages */}
        <div className="flex items-center justify-between">
          {STAGES.map((stage, index) => {
            const isActive = index === job.currentStageIndex;
            const isComplete = index < job.currentStageIndex;
            const isPending = index > job.currentStageIndex;

            return (
              <div key={stage.id} className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300
                    ${isComplete ? 'bg-emerald-500 scale-100' : ''}
                    ${isActive ? 'bg-accent-cyan animate-pulse-soft scale-110' : ''}
                    ${isPending ? 'bg-black/10 scale-100' : ''}
                  `}
                >
                  {isComplete ? (
                    <svg className="w-3.5 h-3.5 text-white animate-scale-in" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : isActive ? (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  ) : (
                    <div className="w-2 h-2 bg-black/20 rounded-full" />
                  )}
                </div>
                <span
                  className={`text-xs transition-colors duration-300
                    ${isComplete ? 'text-emerald-600 font-medium' : ''}
                    ${isActive ? 'text-accent-cyan font-medium' : ''}
                    ${isPending ? 'text-black/30' : ''}
                  `}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
