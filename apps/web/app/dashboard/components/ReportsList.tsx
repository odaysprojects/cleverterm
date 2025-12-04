'use client';

import Link from 'next/link';
import ProcessingCard from './ProcessingCard';
import { useProcessingJobs } from './ProcessingJobsContext';

interface Report {
  id: string;
  dealScore: number;
  createdAt: string;
  persona: string;
  jurisdiction: string;
  processingState: string;
  allGreenFlag: boolean;
  documents: {
    fileName: string;
  }[];
}

interface ReportsListProps {
  reports: Report[];
}

export default function ReportsList({ reports }: ReportsListProps) {
  const { jobs } = useProcessingJobs();

  // Debug: log jobs count
  console.log('[ReportsList] jobs count:', jobs.length, jobs.map(j => j.reportId));

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusInfo = (state: string, allGreen: boolean, score: number) => {
    if (state === 'FAILED') {
      return { text: 'Failed', bgColor: 'bg-red-100', textColor: 'text-red-700' };
    }
    if (state !== 'REPORT_READY') {
      return { text: 'Processing...', bgColor: 'bg-black/5', textColor: 'text-black/50' };
    }
    if (allGreen) {
      return { text: 'All Green', bgColor: 'bg-emerald-100', textColor: 'text-emerald-700' };
    }
    if (score >= 80) {
      return { text: `Score: ${score}`, bgColor: 'bg-emerald-100', textColor: 'text-emerald-700' };
    }
    if (score >= 60) {
      return { text: `Score: ${score}`, bgColor: 'bg-amber-100', textColor: 'text-amber-700' };
    }
    return { text: `Score: ${score}`, bgColor: 'bg-red-100', textColor: 'text-red-700' };
  };

  // Filter out reports that are being tracked as processing jobs
  const jobReportIds = new Set(jobs.map(j => j.reportId));
  const filteredReports = reports.filter(r => !jobReportIds.has(r.id));

  return (
    <div className="space-y-3">
      {/* Processing jobs at top */}
      {jobs.length > 0 && (
        <div className="text-sm text-black/50 mb-2">
          Processing {jobs.length} document{jobs.length > 1 ? 's' : ''}...
        </div>
      )}
      {jobs.map((job) => (
        <ProcessingCard key={job.reportId} job={job} />
      ))}

      {/* Completed reports */}
      {filteredReports.map((report) => {
        const status = getStatusInfo(report.processingState, report.allGreenFlag, report.dealScore);

        return (
          <Link key={report.id} href={`/report/${report.id}`}>
            <div className="border border-black/5 rounded-xl p-4 hover:border-black/10 hover:bg-black/[0.01] transition-all">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-black truncate">
                    {report.documents?.[0]?.fileName || 'Untitled Document'}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-black/40">
                    <span>{formatDate(report.createdAt)}</span>
                    <span className="w-1 h-1 rounded-full bg-black/20" />
                    <span>{report.persona}</span>
                    <span className="w-1 h-1 rounded-full bg-black/20" />
                    <span>{report.jurisdiction}</span>
                  </div>
                </div>

                <div className={`px-3 py-1 rounded-full text-xs font-medium ${status.bgColor} ${status.textColor}`}>
                  {status.text}
                </div>
              </div>

              {report.allGreenFlag && report.processingState === 'REPORT_READY' && (
                <div className="mt-3 text-xs text-emerald-600 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Green Guarantee Applied - No charge
                </div>
              )}
            </div>
          </Link>
        );
      })}

      {/* Empty state - only show when no jobs and no reports */}
      {jobs.length === 0 && filteredReports.length === 0 && (
        <div className="border border-black/5 rounded-2xl p-8 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-black/5 flex items-center justify-center">
            <svg className="w-7 h-7 text-black/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <h3 className="font-medium text-black mb-1">No reports yet</h3>
          <p className="text-black/40 text-sm max-w-xs mx-auto">
            Upload your first contract above to get analysis in ~90 seconds.
          </p>
        </div>
      )}
    </div>
  );
}
