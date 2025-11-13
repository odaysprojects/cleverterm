'use client';

import React, { useState } from 'react';
import { StatusDot } from './StatusDot';
import { ConfidenceChip } from './ConfidenceChip';
import { ExcerptCard } from './ExcerptCard';
import { AlertCircle, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import type { AnalysisSeverity, ConfidenceLevel } from '@lumdeal/types';

export interface FlagSectionProps {
  id: string;
  title: string;
  severity: AnalysisSeverity | 'green';
  confidence: ConfidenceLevel;
  excerpt?: string;
  excerptPage?: number;
  whatItMeans: string[];
  whatsTypical?: string;
  recommendations?: string[];
  onAddRider?: () => void;
  onNegotiate?: () => void;
  onTalkToLawyer?: () => void;
  className?: string;
}

export function FlagSection({
  id,
  title,
  severity,
  confidence,
  excerpt,
  excerptPage,
  whatItMeans,
  whatsTypical,
  recommendations,
  onAddRider,
  onNegotiate,
  onTalkToLawyer,
  className = ''
}: FlagSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const getSeverityColor = () => {
    if (severity === 'green') return 'green';
    if (severity === 'critical' || severity === 'high') return 'red';
    if (severity === 'medium') return 'amber';
    return 'green';
  };

  const getSeverityLabel = () => {
    if (severity === 'green') return 'Looks good';
    if (severity === 'critical') return 'Critical issue';
    if (severity === 'high') return 'Needs attention';
    if (severity === 'medium') return 'Review recommended';
    return 'Low priority';
  };

  const getSeverityBgClass = () => {
    const color = getSeverityColor();
    if (color === 'red') return 'bg-red-50 border-red-200';
    if (color === 'amber') return 'bg-amber-50 border-amber-200';
    return 'bg-green-50 border-green-200';
  };

  const getSeverityTextClass = () => {
    const color = getSeverityColor();
    if (color === 'red') return 'text-red-700';
    if (color === 'amber') return 'text-amber-700';
    return 'text-green-700';
  };

  return (
    <section
      id={`section-${id}`}
      className={`bg-card border border-border rounded-lg overflow-hidden ${className}`}
    >
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <StatusDot status={getSeverityColor()} size="md" />
          <div className="text-left">
            <h3 className="text-lg font-semibold text-ink">{title}</h3>
            <div className="flex items-center gap-3 mt-1">
              <span className={`text-sm font-medium ${getSeverityTextClass()}`}>
                {getSeverityLabel()}
              </span>
              <ConfidenceChip confidence={confidence} />
            </div>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {/* Content */}
      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          {/* Evidence excerpt */}
          {excerpt && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                <FileText className="w-4 h-4" />
                What it says
              </h4>
              <ExcerptCard
                text={excerpt}
                pageNumber={excerptPage}
                className={getSeverityBgClass()}
              />
            </div>
          )}

          {/* What it means */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              What it means for you
            </h4>
            <ul className="space-y-2">
              {whatItMeans.map((meaning, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    getSeverityColor() === 'red' ? 'bg-red-400' :
                    getSeverityColor() === 'amber' ? 'bg-amber-400' :
                    'bg-green-400'
                  }`} />
                  <span>{meaning}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* What's typical */}
          {whatsTypical && (
            <div className="p-3 bg-gray-50 rounded-md">
              <h4 className="text-sm font-semibold text-gray-700 mb-1">What's typical</h4>
              <p className="text-sm text-gray-600">{whatsTypical}</p>
            </div>
          )}

          {/* Recommendations */}
          {recommendations && recommendations.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Recommendations</h4>
              <ul className="space-y-1">
                {recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-cyan-500">→</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action buttons - only show if not green */}
          {severity !== 'green' && (
            <div className="pt-4 border-t border-gray-200 flex flex-wrap gap-2">
              {onAddRider && (
                <button
                  onClick={onAddRider}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-md text-sm font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
                >
                  Add Rider
                </button>
              )}
              {onNegotiate && (
                <button
                  onClick={onNegotiate}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Negotiate
                </button>
              )}
              {onTalkToLawyer && (
                <button
                  onClick={onTalkToLawyer}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Talk to a Lawyer
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
