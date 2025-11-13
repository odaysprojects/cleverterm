'use client';

import Link from 'next/link';
import { Card, CardBody, StatusDot, DealScoreMeter } from '@lumdeal/ui';
import type { FlagStatus } from '@lumdeal/types';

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
  const getStatusColor = (score: number, allGreen: boolean): FlagStatus => {
    if (allGreen) return 'GREEN';
    if (score >= 80) return 'GREEN';
    if (score >= 60) return 'YELLOW';
    return 'RED';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getProcessingStatus = (state: string) => {
    switch (state) {
      case 'REPORT_READY':
        return { text: 'Complete', color: 'text-green-600' };
      case 'FAILED':
        return { text: 'Failed', color: 'text-red-600' };
      case 'QUEUED':
        return { text: 'Queued', color: 'text-gray-500' };
      default:
        return { text: 'Processing', color: 'text-blue-600' };
    }
  };

  return (
    <div className="space-y-4">
      {reports.map((report) => {
        const status = getProcessingStatus(report.processingState);
        const scoreStatus = getStatusColor(report.dealScore, report.allGreenFlag);

        return (
          <Link key={report.id} href={`/report/${report.id}`}>
            <Card hoverable>
              <CardBody>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <StatusDot status={scoreStatus} size="lg" />
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {report.documents?.[0]?.fileName || 'Untitled Document'}
                        </h3>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                          <span>{formatDate(report.createdAt)}</span>
                          <span>•</span>
                          <span>{report.persona}</span>
                          <span>•</span>
                          <span>{report.jurisdiction}</span>
                          <span>•</span>
                          <span className={status.color}>{status.text}</span>
                        </div>
                      </div>
                    </div>

                    {report.processingState === 'REPORT_READY' && (
                      <div className="mt-3 flex items-center space-x-6">
                        {report.allGreenFlag ? (
                          <div className="flex items-center space-x-2">
                            <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <span className="text-green-600 font-medium">All Green - No Issues Found!</span>
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              Green Guarantee Applied
                            </span>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-600">
                            Deal Score: <span className="font-semibold">{report.dealScore}/100</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {report.processingState === 'REPORT_READY' && !report.allGreenFlag && (
                    <div className="ml-4">
                      <DealScoreMeter score={report.dealScore} showLabel={false} className="w-24" />
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
