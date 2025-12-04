'use client';

import { useState } from 'react';
import Link from 'next/link';

// Different sample data for different personas
const sampleReports = {
  employee: {
    documentName: 'Employment_Agreement_TechCo.pdf',
    dealScore: 78,
    persona: 'Employee',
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
        status: 'yellow' as const,
        count: 1,
        flags: [
          {
            title: 'Long Vesting Period',
            severity: 'yellow' as const,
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
        status: 'red' as const,
        count: 1,
        flags: [
          {
            title: 'Broad Non-Compete Clause',
            severity: 'red' as const,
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
    persona: 'Contractor',
    jurisdiction: 'CA-BC',
    sections: [
      {
        id: 'payment-terms',
        label: 'Payment Terms',
        status: 'yellow' as const,
        count: 1,
        flags: [
          {
            title: 'Net 45 Payment Terms',
            severity: 'yellow' as const,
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
        status: 'red' as const,
        count: 2,
        flags: [
          {
            title: 'No Portfolio Rights',
            severity: 'red' as const,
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
  creative: {
    documentName: 'Talent_Agreement_FilmStudio.pdf',
    dealScore: 70,
    persona: 'Creative',
    jurisdiction: 'US-CA',
    sections: [
      {
        id: 'usage-rights',
        label: 'Usage Rights',
        status: 'red' as const,
        count: 1,
        flags: [
          {
            title: 'Perpetual Worldwide Usage',
            severity: 'red' as const,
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
        status: 'yellow' as const,
        count: 1,
        flags: [
          {
            title: 'Conflicting Work Restrictions',
            severity: 'yellow' as const,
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

function getSeverityStyles(severity: 'red' | 'yellow' | 'green') {
  switch (severity) {
    case 'red':
      return { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', border: 'border-red-200' };
    case 'yellow':
      return { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', border: 'border-amber-200' };
    case 'green':
      return { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', border: 'border-emerald-200' };
  }
}

export default function SampleReportPage() {
  const [selectedPersona, setSelectedPersona] = useState<PersonaType>('contractor');
  const [activeSection, setActiveSection] = useState<string>('');

  const currentReport = sampleReports[selectedPersona];

  const personas = [
    { id: 'employee' as PersonaType, label: 'Employee', description: 'Full-time employment' },
    { id: 'contractor' as PersonaType, label: 'Contractor', description: 'Freelance work' },
    { id: 'creative' as PersonaType, label: 'Creative', description: 'Entertainment industry' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Sample Banner */}
      <div className="bg-black text-white py-3">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
              SAMPLE REPORT
            </span>
            <span className="text-sm text-white/80">
              This is a demo showing how CleverTerm analyzes contracts
            </span>
          </div>
          <Link
            href="/auth/signin"
            className="px-4 py-1.5 bg-white text-black rounded-lg text-sm font-medium hover:bg-white/90 transition-colors"
          >
            Analyze Your Contract →
          </Link>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-semibold tracking-tight text-black">
              CleverTerm
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/pricing" className="text-sm text-black/60 hover:text-black transition-colors">
                Pricing
              </Link>
              <Link href="/faq" className="text-sm text-black/60 hover:text-black transition-colors">
                FAQ
              </Link>
              <Link href="/auth/signin" className="btn-primary btn-sm">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black mb-8"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </Link>

        {/* Persona Selector */}
        <div className="mb-10 p-6 border border-black/10 rounded-2xl">
          <h3 className="text-lg font-semibold text-black mb-4">Choose a persona to see relevant analysis:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {personas.map((persona) => (
              <button
                key={persona.id}
                onClick={() => setSelectedPersona(persona.id)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  selectedPersona === persona.id
                    ? 'border-black bg-black/[0.02]'
                    : 'border-black/10 hover:border-black/20'
                }`}
              >
                <div className="font-semibold text-black">{persona.label}</div>
                <div className="text-sm text-black/50">{persona.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Report Header */}
        <div className="mb-10 p-6 border border-black/10 rounded-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-2xl font-semibold text-black mb-2">
                {currentReport.documentName}
              </h1>
              <div className="flex items-center gap-4 text-sm text-black/50">
                <span>{currentReport.persona}</span>
                <span className="w-1 h-1 rounded-full bg-black/20" />
                <span>{currentReport.jurisdiction}</span>
                <span className="w-1 h-1 rounded-full bg-black/20" />
                <span>Just now</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {/* Deal Score */}
              <div className="text-center">
                <div className="text-4xl font-semibold text-black">{currentReport.dealScore}</div>
                <div className="text-sm text-black/50">Deal Score</div>
              </div>
              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => alert('Sign up to export reports as PDF')}
                  className="px-4 py-2 border border-black/10 rounded-xl text-sm text-black/60 hover:border-black/20 hover:text-black transition-colors"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => alert('Sign up to share reports')}
                  className="px-4 py-2 border border-black/10 rounded-xl text-sm text-black/60 hover:border-black/20 hover:text-black transition-colors"
                >
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 border border-black/10 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-black mb-4">Sections</h3>
              <nav className="space-y-2">
                {currentReport.sections.map((section) => {
                  const styles = getSeverityStyles(section.status);
                  return (
                    <button
                      key={section.id}
                      onClick={() => {
                        setActiveSection(section.id);
                        document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                        activeSection === section.id ? 'bg-black/5' : 'hover:bg-black/[0.02]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${styles.dot}`} />
                        <span className="text-sm text-black">{section.label}</span>
                      </div>
                      {section.count > 0 && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${styles.bg} ${styles.text}`}>
                          {section.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-3 space-y-6">
            {currentReport.sections.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-24">
                {section.flags.map((flag, flagIndex) => {
                  const styles = getSeverityStyles(flag.severity);
                  return (
                    <div key={`${section.id}-${flagIndex}`} className={`border ${styles.border} rounded-xl overflow-hidden mb-6`}>
                      {/* Flag Header */}
                      <div className={`${styles.bg} px-6 py-4`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={`w-3 h-3 rounded-full ${styles.dot}`} />
                            <h3 className="font-semibold text-black">{section.label}</h3>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs px-2 py-1 rounded-full ${styles.bg} ${styles.text} border ${styles.border}`}>
                              {flag.confidence} confidence
                            </span>
                          </div>
                        </div>
                        <p className="text-black/70 mt-2">{flag.title}</p>
                      </div>

                      {/* Flag Content */}
                      <div className="p-6 bg-white space-y-6">
                        {/* Excerpt */}
                        <div>
                          <h4 className="text-sm font-semibold text-black mb-2">From your contract (page {flag.excerptPage})</h4>
                          <blockquote className="border-l-2 border-black/20 pl-4 text-black/70 italic">
                            "{flag.excerpt}"
                          </blockquote>
                        </div>

                        {/* What it means */}
                        <div>
                          <h4 className="text-sm font-semibold text-black mb-2">What this means</h4>
                          <ul className="space-y-2">
                            {flag.whatItMeans.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-black/70">
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* What's typical */}
                        <div>
                          <h4 className="text-sm font-semibold text-black mb-2">What's typical</h4>
                          <p className="text-sm text-black/70">{flag.whatsTypical}</p>
                        </div>

                        {/* Recommendations */}
                        {flag.recommendations.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-black mb-2">Recommendations</h4>
                            <ul className="space-y-2">
                              {flag.recommendations.map((rec, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-black/70">
                                  <svg className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                  {rec}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Actions */}
                        {flag.recommendations.length > 0 && (
                          <div className="flex flex-wrap gap-3 pt-4 border-t border-black/5">
                            <button
                              onClick={() => alert('Sign up to generate contract riders')}
                              className="px-4 py-2 bg-black text-white text-sm rounded-lg hover:bg-black/80 transition-colors"
                            >
                              Generate Rider
                            </button>
                            <button
                              onClick={() => alert('Sign up to get negotiation scripts')}
                              className="px-4 py-2 border border-black/10 text-black text-sm rounded-lg hover:border-black/20 transition-colors"
                            >
                              Negotiation Script
                            </button>
                            <button
                              onClick={() => alert('Sign up to access lawyer directory')}
                              className="px-4 py-2 border border-black/10 text-black text-sm rounded-lg hover:border-black/20 transition-colors"
                            >
                              Talk to Lawyer
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {/* CTA Section */}
            <div className="mt-12 p-8 border border-black/10 rounded-2xl bg-black/[0.02] text-center">
              <h3 className="text-2xl font-semibold text-black mb-3">
                Ready to analyze your own contract?
              </h3>
              <p className="text-black/60 mb-8 max-w-2xl mx-auto">
                This is just a sample. Upload your real contract to get a personalized analysis
                with actionable recommendations in about 90 seconds.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/signin" className="btn-primary btn-lg">
                  Upload Your Contract
                </Link>
                <Link href="/pricing" className="btn-secondary btn-lg">
                  View Pricing
                </Link>
              </div>
              <p className="mt-6 text-sm text-black/40">
                Green Guarantee: No charge if we find no issues
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-sm text-black/40">
              © {new Date().getFullYear()} CleverTerm. All rights reserved.
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Link href="/legal/privacy" className="text-black/40 hover:text-black transition-colors">
                Privacy
              </Link>
              <Link href="/legal/terms" className="text-black/40 hover:text-black transition-colors">
                Terms
              </Link>
              <Link href="/trust-safety" className="text-black/40 hover:text-black transition-colors">
                Trust & Safety
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
