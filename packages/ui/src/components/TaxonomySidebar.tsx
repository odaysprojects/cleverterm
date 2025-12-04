'use client';

import React from 'react';
import { StatusDot } from './StatusDot';
import type { FlagStatus } from '@cleverterm/types';

type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface TaxonomyItem {
  id: string;
  label: string;
  status: Severity | 'green';
  count?: number;
}

interface TaxonomySidebarProps {
  items: TaxonomyItem[];
  activeSection?: string;
  onSectionClick?: (sectionId: string) => void;
  className?: string;
}

export function TaxonomySidebar({
  items,
  activeSection,
  onSectionClick,
  className = ''
}: TaxonomySidebarProps) {
  const handleClick = (id: string) => {
    if (onSectionClick) {
      onSectionClick(id);
    }
    // Smooth scroll to section
    const element = document.getElementById(`section-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className={`sticky top-24 h-fit ${className}`}>
      <div className="bg-card rounded-lg border border-border p-4">
        <h3 className="font-semibold text-sm text-gray-600 mb-4">Contract Sections</h3>
        <nav className="space-y-1">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => handleClick(item.id)}
              className={`
                w-full flex items-center justify-between px-3 py-2 rounded-md
                text-sm transition-all duration-200
                hover:bg-gray-50 active:bg-gray-100
                ${activeSection === item.id
                  ? 'bg-gradient-to-r from-cyan-50 to-emerald-50 text-gray-900 font-medium'
                  : 'text-gray-700'
                }
              `}
            >
              <div className="flex items-center gap-2">
                <StatusDot
                  status={
                    (item.status === 'green'
                      ? 'GREEN'
                      : item.status === 'critical' || item.status === 'high'
                      ? 'RED'
                      : item.status === 'medium'
                      ? 'YELLOW'
                      : 'GREEN') as FlagStatus
                  }
                  size="sm"
                />
                <span>{item.label}</span>
              </div>
              {item.count && item.count > 0 && (
                <span className={`
                  text-xs px-1.5 py-0.5 rounded-full
                  ${item.status === 'critical' || item.status === 'high'
                    ? 'bg-red-100 text-red-700'
                    : item.status === 'medium'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-600'}
                `}>
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 space-y-2">
              <div className="flex items-center gap-2">
                <StatusDot status="RED" size="sm" />
                <span>Needs attention</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusDot status="YELLOW" size="sm" />
                <span>Review recommended</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusDot status="GREEN" size="sm" />
                <span>Looks good</span>
              </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
