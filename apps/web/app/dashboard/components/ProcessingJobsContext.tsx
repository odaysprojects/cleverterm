'use client';

import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import toast from 'react-hot-toast';

// Processing stages for user display
export const STAGES = [
  { id: 'scanning', label: 'Scanning', states: ['QUEUED', 'OCR_STARTED'] },
  { id: 'privacy', label: 'Privacy', states: ['OCR_DONE', 'REDACTING', 'REDACTED'] },
  { id: 'clauses', label: 'Clauses', states: ['EXTRACTING', 'EXTRACTED'] },
  { id: 'analysis', label: 'Analysis', states: ['LLM_PROCESSING', 'LLM_DONE'] },
  { id: 'finalizing', label: 'Done', states: ['RULES_APPLYING', 'RULES_APPLIED', 'REPORT_READY'] },
] as const;

// Map backend state to progress percentage
const STATE_PROGRESS: Record<string, number> = {
  QUEUED: 5,
  OCR_STARTED: 12,
  OCR_DONE: 22,
  REDACTING: 28,
  REDACTED: 35,
  EXTRACTING: 42,
  EXTRACTED: 50,
  LLM_PROCESSING: 65,
  LLM_DONE: 80,
  RULES_APPLYING: 88,
  RULES_APPLIED: 95,
  REPORT_READY: 100,
  FAILED: 0,
};

export interface FlagSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
  dealScore: number;
  allGreen: boolean;
}

export interface ProcessingJob {
  reportId: string;
  fileName: string;
  persona: string;
  jurisdiction: string;
  startedAt: Date;
  processingState: string;
  progress: number;
  currentStageIndex: number;
  flagSummary?: FlagSummary;
  error?: string;
}

interface ProcessingJobsContextType {
  jobs: ProcessingJob[];
  addJob: (reportId: string, fileName: string, persona: string, jurisdiction: string) => void;
  dismissJob: (reportId: string) => void;
}

const ProcessingJobsContext = createContext<ProcessingJobsContextType | null>(null);

export function useProcessingJobs() {
  const context = useContext(ProcessingJobsContext);
  if (!context) {
    throw new Error('useProcessingJobs must be used within ProcessingJobsProvider');
  }
  return context;
}

// Get current stage index from processing state
function getStageIndex(state: string): number {
  for (let i = 0; i < STAGES.length; i++) {
    if ((STAGES[i].states as readonly string[]).includes(state)) {
      return i;
    }
  }
  return 0;
}

// Request browser notification permission
async function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission();
  }
}

// Show browser notification
function showBrowserNotification(job: ProcessingJob) {
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
    const summary = job.flagSummary;
    let body = `Analysis complete for ${job.fileName}`;
    if (summary) {
      if (summary.allGreen) {
        body = `All clear! No issues found.`;
      } else {
        const issues = [];
        if (summary.critical > 0) issues.push(`${summary.critical} critical`);
        if (summary.high > 0) issues.push(`${summary.high} high`);
        body = `Score: ${summary.dealScore} - ${issues.join(', ')} issues found`;
      }
    }

    const notification = new Notification('Report Ready!', {
      body,
      icon: '/icon.svg',
      tag: job.reportId,
    });

    notification.onclick = () => {
      window.focus();
      window.location.href = `/report/${job.reportId}`;
    };
  }
}

// Play completion sound
function playCompletionSound() {
  if (localStorage.getItem('cleverterm-sounds') === 'off') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Simple beep using Web Audio API
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.1;

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    oscillator.stop(audioContext.currentTime + 0.2);
  } catch {
    // Silently fail if audio not supported
  }
}

export function ProcessingJobsProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const router = useRouter();
  const supabase = createClient();
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousStatesRef = useRef<Map<string, string>>(new Map());

  const addJob = useCallback((reportId: string, fileName: string, persona: string, jurisdiction: string) => {
    console.log('[ProcessingJobs] addJob called:', { reportId, fileName, persona, jurisdiction });

    // Request notification permission on first job
    requestNotificationPermission();

    const newJob: ProcessingJob = {
      reportId,
      fileName,
      persona,
      jurisdiction,
      startedAt: new Date(),
      processingState: 'QUEUED',
      progress: 5,
      currentStageIndex: 0,
    };

    setJobs(prev => {
      console.log('[ProcessingJobs] Adding job, previous count:', prev.length);
      return [newJob, ...prev];
    });
    previousStatesRef.current.set(reportId, 'QUEUED');

    toast.success(`Started analyzing "${fileName}"`, {
      duration: 3000,
      position: 'bottom-right',
    });
  }, []);

  const dismissJob = useCallback((reportId: string) => {
    setJobs(prev => prev.filter(j => j.reportId !== reportId));
    previousStatesRef.current.delete(reportId);
  }, []);

  // Poll for updates on active jobs
  useEffect(() => {
    const activeJobs = jobs.filter(j =>
      j.processingState !== 'REPORT_READY' &&
      j.processingState !== 'FAILED'
    );

    if (activeJobs.length === 0) {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      return;
    }

    const pollJobs = async () => {
      const reportIds = activeJobs.map(j => j.reportId);

      const { data: reports } = await supabase
        .from('reports')
        .select('id, processing_state, deal_score, all_green_flag')
        .in('id', reportIds);

      if (!reports) return;

      for (const report of reports) {
        const prevState = previousStatesRef.current.get(report.id);
        const newState = report.processing_state;

        // Check for completion
        if (prevState !== 'REPORT_READY' && newState === 'REPORT_READY') {
          // Fetch flag summary
          const { data: flags } = await supabase
            .from('flags')
            .select('priority, status')
            .eq('report_id', report.id);

          const summary: FlagSummary = {
            critical: flags?.filter(f => f.priority === 'CRITICAL').length || 0,
            high: flags?.filter(f => f.priority === 'HIGH').length || 0,
            medium: flags?.filter(f => f.priority === 'MEDIUM').length || 0,
            low: flags?.filter(f => f.priority === 'LOW').length || 0,
            dealScore: report.deal_score || 0,
            allGreen: report.all_green_flag || false,
          };

          setJobs(prev => prev.map(j =>
            j.reportId === report.id
              ? {
                  ...j,
                  processingState: newState,
                  progress: 100,
                  currentStageIndex: STAGES.length - 1,
                  flagSummary: summary,
                }
              : j
          ));

          // Find the job for notifications
          const completedJob = jobs.find(j => j.reportId === report.id);
          if (completedJob) {
            const jobWithSummary = { ...completedJob, flagSummary: summary };
            showBrowserNotification(jobWithSummary);
            playCompletionSound();

            // Show toast
            if (summary.allGreen) {
              toast.success(`All clear! "${completedJob.fileName}" has no issues.`, {
                duration: 5000,
                position: 'bottom-right',
              });
            } else {
              toast(`Report ready for "${completedJob.fileName}"`, {
                duration: 5000,
                position: 'bottom-right',
                icon: summary.critical > 0 ? '🔴' : '🟡',
              });
            }

            // Refresh the page to update the reports list
            router.refresh();
          }
        } else if (newState === 'FAILED') {
          setJobs(prev => prev.map(j =>
            j.reportId === report.id
              ? { ...j, processingState: 'FAILED', error: 'Analysis failed' }
              : j
          ));

          const failedJob = jobs.find(j => j.reportId === report.id);
          if (failedJob) {
            toast.error(`Failed to analyze "${failedJob.fileName}"`, {
              duration: 5000,
              position: 'bottom-right',
            });
          }
        } else {
          // Update progress
          setJobs(prev => prev.map(j =>
            j.reportId === report.id
              ? {
                  ...j,
                  processingState: newState,
                  progress: STATE_PROGRESS[newState] || j.progress,
                  currentStageIndex: getStageIndex(newState),
                }
              : j
          ));
        }

        previousStatesRef.current.set(report.id, newState);
      }
    };

    // Poll immediately
    pollJobs();

    // Then poll every 3 seconds
    pollIntervalRef.current = setInterval(pollJobs, 3000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [jobs, supabase]);

  return (
    <ProcessingJobsContext.Provider value={{ jobs, addJob, dismissJob }}>
      {children}
    </ProcessingJobsContext.Provider>
  );
}
