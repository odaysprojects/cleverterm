'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  TaxonomySidebar,
  ReportHeader,
  FlagSection,
  Button,
  type TaxonomyItem
} from '@lumdeal/ui';
import Link from 'next/link';
import { ArrowLeft, UserCheck, Briefcase, Users, Palette } from 'lucide-react';

// Different sample data for different personas
const sampleReports = {
  employee: {
    documentName: 'Employment_Agreement_TechCo.pdf',
    dealScore: 78,
    persona: 'employee',
    jurisdiction: 'US-CA',
    sections: [
      {
        id: 'compensation',
        label: 'Compensation',
        status: 'green' as const,
        count: 0,
        flags: [
          {
            title: 'Competitive Salary & Benefits',
            severity: 'green' as const,
            confidence: 'HIGH' as const,
            excerpt: 'Employee shall receive an annual base salary of $120,000, subject to annual review. Health, dental, and vision insurance provided.',
            excerptPage: 2,
            whatItMeans: [
              'Salary is clearly stated and competitive',
              'Full benefits package included',
              'Annual review clause ensures potential for raises'
            ],
            whatsTypical: 'This compensation package is in line with industry standards for this role and location.',
            recommendations: []
          }
        ]
      },
      {
        id: 'stock-options',
        label: 'Stock Options',
        status: 'medium' as const,
        count: 1,
        flags: [
          {
            title: 'Long Vesting Period',
            severity: 'medium' as const,
            confidence: 'HIGH' as const,
            excerpt: 'Options shall vest over a four-year period with a one-year cliff.',
            excerptPage: 5,
            whatItMeans: [
              'You won\'t own any stock options for the first year',
              'Full vesting takes 4 years',
              'If you leave before 1 year, you get nothing'
            ],
            whatsTypical: '4-year vesting with 1-year cliff is standard in tech, though some companies offer better terms.',
            recommendations: [
              'Negotiate for accelerated vesting on change of control',
              'Ask about early exercise provisions',
              'Clarify what happens to unvested options if terminated without cause'
            ]
          }
        ]
      },
      {
        id: 'non-compete',
        label: 'Non-Compete',
        status: 'high' as const,
        count: 1,
        flags: [
          {
            title: 'Broad Non-Compete Clause',
            severity: 'high' as const,
            confidence: 'MED' as const,
            excerpt: 'Employee agrees not to work for any competitor within 100 miles for 2 years after termination.',
            excerptPage: 8,
            whatItMeans: [
              'Cannot work for competitors for 2 years',
              '100-mile radius is very broad',
              'Could severely limit your career options',
              'May not be enforceable in California'
            ],
            whatsTypical: 'California generally prohibits non-compete agreements for employees. This clause may be unenforceable.',
            recommendations: [
              'Request complete removal (cite California law)',
              'If not in CA, negotiate to 6 months maximum',
              'Limit to direct competitors only',
              'Request paid garden leave if non-compete is required'
            ]
          }
        ]
      }
    ]
  },
  contractor: {
    documentName: 'Independent_Contractor_Agreement.pdf',
    dealScore: 65,
    persona: 'contractor',
    jurisdiction: 'CA-BC',
    sections: [
      {
        id: 'payment-terms',
        label: 'Payment Terms',
        status: 'medium' as const,
        count: 1,
        flags: [
          {
            title: 'Net 45 Payment Terms',
            severity: 'medium' as const,
            confidence: 'HIGH' as const,
            excerpt: 'Invoices shall be paid within forty-five (45) days of receipt.',
            excerptPage: 4,
            whatItMeans: [
              'You\'ll wait 45 days to get paid after invoicing',
              'This is longer than the standard 30 days',
              'Cash flow could be challenging'
            ],
            whatsTypical: 'Net 30 is standard for contractors. Net 45 puts more burden on you.',
            recommendations: [
              'Negotiate for Net 30 or Net 15',
              'Request partial upfront payment',
              'Add late payment interest clause'
            ]
          }
        ]
      },
      {
        id: 'intellectual-property',
        label: 'Intellectual Property',
        status: 'high' as const,
        count: 2,
        flags: [
          {
            title: 'No Portfolio Rights',
            severity: 'high' as const,
            confidence: 'HIGH' as const,
            excerpt: 'All work shall be confidential. Contractor may not display, distribute, or reference work in portfolio.',
            excerptPage: 9,
            whatItMeans: [
              'Cannot show this work in your portfolio',
              'Cannot use as reference for future clients',
              'Limits your ability to demonstrate experience',
              'Could hurt future business development'
            ],
            whatsTypical: 'Most contracts allow portfolio use of non-confidential work after project completion.',
            recommendations: [
              'Negotiate for portfolio rights after 6-12 months',
              'Request ability to show redacted samples',
              'Get permission for case study without sensitive details',
              'At minimum, request right to list client name'
            ]
          }
        ]
      }
    ]
  },
  actor: {
    documentName: 'Talent_Agreement_FilmStudio.pdf',
    dealScore: 70,
    persona: 'actor',
    jurisdiction: 'US-CA',
    sections: [
      {
        id: 'usage-rights',
        label: 'Usage Rights',
        status: 'high' as const,
        count: 1,
        flags: [
          {
            title: 'Perpetual Worldwide Usage',
            severity: 'high' as const,
            confidence: 'HIGH' as const,
            excerpt: 'Studio shall have unlimited, perpetual, worldwide rights to use performance in all media.',
            excerptPage: 6,
            whatItMeans: [
              'Studio can use your performance forever',
              'No additional payment for new uses',
              'Includes future media formats not yet invented',
              'No geographic restrictions'
            ],
            whatsTypical: 'SAG-AFTRA agreements typically include residuals for reuse. This offers no ongoing compensation.',
            recommendations: [
              'Negotiate for residuals or additional use fees',
              'Limit initial license period (e.g., 5 years)',
              'Exclude certain media types or require separate negotiation',
              'Request geographic limitations'
            ]
          }
        ]
      },
      {
        id: 'exclusivity',
        label: 'Exclusivity',
        status: 'medium' as const,
        count: 1,
        flags: [
          {
            title: 'Conflicting Work Restrictions',
            severity: 'medium' as const,
            confidence: 'HIGH' as const,
            excerpt: 'Talent shall not appear in competing productions for 6 months after release.',
            excerptPage: 11,
            whatItMeans: [
              'Cannot work on similar projects for 6 months',
              'Definition of "competing" is vague',
              'Could limit your income opportunities'
            ],
            whatsTypical: 'Some exclusivity is normal, but 6 months post-release is on the long side.',
            recommendations: [
              'Narrow the definition of "competing"',
              'Reduce to 3 months post-release',
              'Carve out specific types of work'
            ]
          }
        ]
      }
    ]
  }
};

type PersonaType = keyof typeof sampleReports;

export default function SampleReportPage() {
  const router = useRouter();
  const [selectedPersona, setSelectedPersona] = useState<PersonaType>('contractor');
  const [activeSection, setActiveSection] = useState<string>('');

  const currentReport = sampleReports[selectedPersona];

  const taxonomyItems: TaxonomyItem[] = currentReport.sections.map(section => ({
    id: section.id,
    label: section.label,
    status: section.status,
    count: section.count
  }));

  const personas = [
    { id: 'employee' as PersonaType, label: 'Employee', icon: UserCheck, description: 'Full-time employment' },
    { id: 'contractor' as PersonaType, label: 'Contractor', icon: Briefcase, description: 'Freelance work' },
    { id: 'actor' as PersonaType, label: 'Actor/Creative', icon: Palette, description: 'Entertainment industry' },
  ];

  return (
    <div className="min-h-screen bg-paper">
      {/* Sample Banner */}
      <div className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white py-3">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
              SAMPLE REPORT
            </span>
            <span className="text-sm">
              This is a demo showing how Lumdeal analyzes contracts
            </span>
          </div>
          <Link
            href="/auth/signin"
            className="px-4 py-1.5 bg-white text-cyan-600 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            Analyze Your Contract →
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Persona Selector */}
        <div className="mb-8 p-6 bg-card border border-border rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Choose a persona to see relevant analysis:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {personas.map((persona) => {
              const Icon = persona.icon;
              return (
                <button
                  key={persona.id}
                  onClick={() => setSelectedPersona(persona.id)}
                  className={`
                    p-4 rounded-lg border-2 transition-all text-left
                    ${selectedPersona === persona.id
                      ? 'border-cyan-500 bg-gradient-to-br from-cyan-50 to-emerald-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className={`w-6 h-6 mb-2 ${
                    selectedPersona === persona.id ? 'text-cyan-600' : 'text-gray-600'
                  }`} />
                  <div className="font-semibold text-sm">{persona.label}</div>
                  <div className="text-xs text-gray-500">{persona.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Report Header */}
        <ReportHeader
          documentName={currentReport.documentName}
          dealScore={currentReport.dealScore}
          uploadDate={new Date().toISOString()}
          persona={currentReport.persona}
          jurisdiction={currentReport.jurisdiction}
          onExportPDF={() => alert('Sign up to export reports as PDF')}
          onShare={() => alert('Sign up to share reports')}
          className="mb-8"
        />

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <TaxonomySidebar
              items={taxonomyItems}
              activeSection={activeSection}
              onSectionClick={(id) => setActiveSection(id)}
            />
          </div>

          {/* Main content */}
          <div className="lg:col-span-3 space-y-6">
            {currentReport.sections.map((section) => (
              <div key={section.id}>
                {section.flags.map((flag, flagIndex) => (
                  <FlagSection
                    key={`${section.id}-${flagIndex}`}
                    id={section.id}
                    title={section.label}
                    severity={flag.severity}
                    confidence={flag.confidence}
                    excerpt={flag.excerpt}
                    excerptPage={flag.excerptPage}
                    whatItMeans={flag.whatItMeans}
                    whatsTypical={flag.whatsTypical}
                    recommendations={flag.recommendations}
                    onAddRider={() => alert('Sign up to generate contract riders')}
                    onNegotiate={() => alert('Sign up to get negotiation scripts')}
                    onTalkToLawyer={() => alert('Sign up to access lawyer directory')}
                    className="scroll-mt-24"
                  />
                ))}
              </div>
            ))}

            {/* CTA Section */}
            <div className="mt-12 p-8 bg-gradient-to-br from-cyan-50 to-emerald-50 border-2 border-cyan-200 rounded-lg text-center">
              <h3 className="text-2xl font-headline font-bold mb-3">
                Ready to analyze your own contract?
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                This is just a sample. Upload your real contract to get a personalized analysis
                with actionable recommendations in about 90 seconds.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/auth/signin"
                  className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
                >
                  Upload Your Contract
                </Link>
                <Link
                  href="/pricing"
                  className="px-8 py-3 border-2 border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  View Pricing
                </Link>
              </div>
              <p className="mt-6 text-sm text-gray-500">
                🛡️ Green Guarantee: No charge if we find no issues
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
