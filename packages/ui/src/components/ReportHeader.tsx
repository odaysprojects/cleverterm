'use client';

import React, { useState } from 'react';
import { DealScoreMeter } from './DealScoreMeter';
import { Button } from './Button';
import { Download, Share2, Shield } from 'lucide-react';

interface ReportHeaderProps {
  documentName: string;
  dealScore: number;
  uploadDate: string;
  persona: string;
  jurisdiction: string;
  greenGuarantee?: boolean;
  onExportPDF?: () => void;
  onShare?: () => void;
  className?: string;
  isSharedView?: boolean;
}

export function ReportHeader({
  documentName,
  dealScore,
  uploadDate,
  persona,
  jurisdiction,
  greenGuarantee = false,
  onExportPDF,
  onShare,
  className = ''
}: ReportHeaderProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (onExportPDF) {
      setIsExporting(true);
      await onExportPDF();
      setIsExporting(false);
    }
  };

  const getPersonaLabel = (persona: string) => {
    const labels: Record<string, string> = {
      employee: 'Employee',
      contractor: 'Contractor',
      freelancer: 'Freelancer',
      actor: 'Actor/Creative',
      default: 'Individual'
    };
    return labels[persona.toLowerCase()] || labels.default;
  };

  const getJurisdictionLabel = (jurisdiction: string) => {
    // Format: CA-BC -> British Columbia, Canada
    const regions: Record<string, string> = {
      'CA-BC': 'British Columbia, Canada',
      'CA-ON': 'Ontario, Canada',
      'US-CA': 'California, USA',
      'US-NY': 'New York, USA',
      'US-TX': 'Texas, USA',
    };
    return regions[jurisdiction] || jurisdiction;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <header className={`bg-card border border-border rounded-lg p-6 ${className}`}>
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        {/* Left side - Document info */}
        <div className="flex-1">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h1 className="text-2xl font-headline font-semibold text-ink mb-2">
                {documentName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <span className="font-medium">Persona:</span>
                  <span className="px-2 py-0.5 bg-gradient-to-r from-cyan-50 to-emerald-50 rounded-full">
                    {getPersonaLabel(persona)}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="font-medium">Region:</span>
                  <span>{getJurisdictionLabel(jurisdiction)}</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="font-medium">Analyzed:</span>
                  <span>{formatDate(uploadDate)}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Green Guarantee Badge */}
          {greenGuarantee && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium">
              <Shield className="w-4 h-4" />
              <span>Green Guarantee Applied - No charge</span>
            </div>
          )}
        </div>

        {/* Right side - Score and actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Deal Score */}
          <div className="text-center">
            <DealScoreMeter score={dealScore} size="lg" />
            <p className="text-xs text-gray-500 mt-2">Deal Score</p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onShare}
              className="flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'Export PDF'}
            </Button>
          </div>
        </div>
      </div>

      {/* Educational disclaimer */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 italic">
          This report provides educational information about your document, not legal advice.
          Always consult with a qualified attorney before signing any legal agreement.
        </p>
      </div>
    </header>
  );
}
