'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/client';

// Mock data for demonstration (used as fallback during loading)
const mockReport = {
  id: 'demo-123',
  documentName: 'Service_Agreement_2024.pdf',
  uploadDate: '2024-01-15T10:30:00Z',
  dealScore: 72,
  persona: 'Contractor',
  jurisdiction: 'CA-BC',
  greenGuarantee: false,
  sections: [
    {
      id: 'payment-terms',
      label: 'Payment Terms',
      status: 'green' as const,
      count: 0,
      flags: [
        {
          title: 'Payment Terms',
          severity: 'green' as const,
          confidence: 'HIGH' as const,
          excerpt: 'Payment shall be made within thirty (30) days of invoice submission.',
          excerptPage: 3,
          whatItMeans: ['You\'ll be paid within 30 days of invoicing'],
          whatsTypical: 'Net 30 payment terms are industry standard.',
          recommendations: []
        }
      ]
    }
  ]
};

function getSeverityStyles(severity: 'red' | 'yellow' | 'green' | 'high' | 'medium') {
  const normalizedSeverity = severity === 'high' ? 'red' : severity === 'medium' ? 'yellow' : severity;
  switch (normalizedSeverity) {
    case 'red':
      return { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', border: 'border-red-200' };
    case 'yellow':
      return { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', border: 'border-amber-200' };
    case 'green':
      return { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', border: 'border-emerald-200' };
    default:
      return { bg: 'bg-black/5', text: 'text-black/70', dot: 'bg-black/30', border: 'border-black/10' };
  }
}

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const reportId = params.id as string;

  const [activeSection, setActiveSection] = useState<string>('');

  // Real data fetching state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [flagsData, setFlagsData] = useState<any[]>([]);

  const supabase = useMemo(() => (typeof window !== 'undefined' ? createClient() : null), []);

  // Poll management
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inFlightRef = useRef(false);

  const fetchReportData = useCallback(async (opts?: { initial?: boolean }) => {
    if (!reportId || !supabase) return;
    if (inFlightRef.current) return;
    try {
      inFlightRef.current = true;
      if (opts?.initial && !reportData) setLoading(true);

      const { data: report, error: reportError } = await supabase
        .from('reports')
        .select(`
          *,
          document:documents(file_name, created_at)
        `)
        .eq('id', reportId)
        .single();

      if (reportError) throw reportError;
      if (!report) throw new Error('Report not found');

      setReportData(report);

      if (report.processing_state !== 'REPORT_READY') {
        setFlagsData([]);
        setLoading(false);
        return;
      }

      const { data: rawFlags, error: flagsError } = await supabase
        .from('flags')
        .select('*')
        .eq('report_id', reportId)
        .order('taxonomy', { ascending: true })
        .order('status', { ascending: false });

      if (flagsError) throw flagsError;

      const flags = (rawFlags || []).map((f: any) => {
        const severity = (() => {
          switch ((f.status || '').toUpperCase()) {
            case 'RED': return 'high';
            case 'YELLOW': return 'medium';
            case 'GREEN': return 'green';
            default: return 'green';
          }
        })();
        return {
          taxonomy: f.taxonomy,
          title: f.taxonomy,
          severity,
          confidence_level: f.confidence,
          excerpt: f.evidence_excerpt || '',
          excerpt_page: f.evidence_offsets?.page || 1,
          what_it_means: f.what_it_means || [],
          whats_typical: f.norm_hint || '',
          recommendations: [],
        };
      });

      setFlagsData(flags);
      setError(null);
    } catch (err) {
      console.error('Error fetching report:', err);
      setError(err instanceof Error ? err.message : 'Failed to load report');
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  }, [reportId, supabase, reportData]);

  useEffect(() => {
    if (!reportId || !supabase) return;
    fetchReportData({ initial: true });
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [reportId, supabase, fetchReportData]);

  useEffect(() => {
    if (!reportData) return;
    const state = reportData.processing_state;
    // Stop polling on terminal states
    const isTerminal = state === 'REPORT_READY' || state === 'FAILED';
    if (isTerminal) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }
    if (!pollRef.current) {
      pollRef.current = setInterval(() => {
        fetchReportData();
      }, 4000);
    }
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [reportData, fetchReportData]);

  const report = useMemo(() => {
    if (!reportData) return mockReport;

    const flagsByTaxonomy = flagsData.reduce((acc: any, flag: any) => {
      const taxonomy = flag.taxonomy || 'other';
      if (!acc[taxonomy]) acc[taxonomy] = [];
      acc[taxonomy].push(flag);
      return acc;
    }, {});

    const sections = Object.entries(flagsByTaxonomy).map(([taxonomy, flags]: [string, any]) => {
      const severityCounts = flags.reduce((counts: any, f: any) => {
        counts[f.severity] = (counts[f.severity] || 0) + 1;
        return counts;
      }, {});

      let status: 'green' | 'medium' | 'high' = 'green';
      if (severityCounts.high > 0) status = 'high';
      else if (severityCounts.medium > 0) status = 'medium';

      return {
        id: taxonomy.toLowerCase().replace(/\s+/g, '-'),
        label: taxonomy.split('_').map((w: string) => w.charAt(0) + w.slice(1).toLowerCase()).join(' '),
        status,
        count: flags.filter((f: any) => f.severity !== 'green').length,
        flags: flags.map((f: any) => ({
          title: f.title || taxonomy,
          severity: f.severity,
          confidence: f.confidence_level,
          excerpt: f.excerpt || '',
          excerptPage: f.excerpt_page || 1,
          whatItMeans: f.what_it_means || [],
          whatsTypical: f.whats_typical || '',
          recommendations: f.recommendations || []
        }))
      };
    });

    return {
      id: reportData.id,
      documentName: reportData.document?.file_name || 'Document',
      uploadDate: reportData.document?.created_at || new Date().toISOString(),
      dealScore: reportData.deal_score || 0,
      persona: reportData.persona || 'Employee',
      jurisdiction: reportData.jurisdiction || 'US-CA',
      greenGuarantee: reportData.all_green_flag || false,
      sections
    };
  }, [reportData, flagsData]);

  const allFlags = useMemo(() => {
    return report.sections.flatMap((section: any) =>
      section.flags.map((flag: any) => ({
        ...flag,
        sectionId: section.id,
        sectionLabel: section.label,
      }))
    );
  }, [report]);

  const hasOnlyGreenFlags = useMemo(() => {
    const isReady = reportData?.processing_state === 'REPORT_READY';
    return Boolean(isReady && allFlags.length > 0 && allFlags.every(flag => flag.severity === 'green'));
  }, [allFlags, reportData]);

  useEffect(() => {
    if (loading || error) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id.replace('section-', '');
            setActiveSection(id);
          }
        });
      },
      { threshold: 0.3 }
    );

    report.sections.forEach((section) => {
      const element = document.getElementById(`section-${section.id}`);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [report.sections, loading, error]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-10 h-10 mx-auto mb-4" />
          <p className="text-black/50">Loading report...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-black mb-2">Error Loading Report</h1>
          <p className="text-black/50 mb-6">{error}</p>
          <Link href="/dashboard" className="text-black hover:underline">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Processing or failure state
  if (reportData && reportData.processing_state !== 'REPORT_READY') {
    if (reportData.processing_state === 'FAILED') {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-xl font-semibold text-black mb-2">Analysis Failed</h1>
            <p className="text-black/50 mb-6">
              {reportData.error_message || 'We could not complete the analysis. Please try again.'}
            </p>
            <Link href="/dashboard" className="text-black hover:underline">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-10 h-10 mx-auto mb-4" />
          <p className="text-black font-medium">Analyzing your contract...</p>
          <p className="text-black/40 text-sm mt-1">This page updates automatically when ready.</p>
        </div>
      </div>
    );
  }

  // Green Guarantee success
  if (hasOnlyGreenFlags) {
    return (
      <div className="min-h-screen bg-white">
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="text-xl font-semibold tracking-tight text-black">
                CleverTerm
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-6 py-20 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 flex items-center justify-center">
            <svg className="w-10 h-10 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>

          <h1 className="text-3xl font-semibold text-black mb-4">
            All Clear!
          </h1>

          <p className="text-lg text-black/60 mb-2">
            <span className="font-medium text-black">{report.documentName}</span>
          </p>

          <p className="text-black/50 mb-8 max-w-md mx-auto">
            We analyzed your contract and found no significant issues. This contract appears fair and balanced.
          </p>

          <div className="inline-block p-4 mb-8 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-emerald-700 font-medium">Green Guarantee Applied — No Charge</span>
            </div>
          </div>

          <Link href="/dashboard" className="btn-primary btn-lg">
            Upload Another Document
          </Link>
        </main>
      </div>
    );
  }

  // Main report view
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-semibold tracking-tight text-black">
              CleverTerm
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-sm text-black/60 hover:text-black transition-colors">
                Dashboard
              </Link>
              <Link href="/settings" className="text-sm text-black/60 hover:text-black transition-colors">
                Settings
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Back link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black mb-8"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>

        {/* Report Header */}
        <div className="mb-10 p-6 border border-black/10 rounded-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-2xl font-semibold text-black mb-2">
                {report.documentName}
              </h1>
              <div className="flex items-center gap-4 text-sm text-black/50">
                <span>{report.persona}</span>
                <span className="w-1 h-1 rounded-full bg-black/20" />
                <span>{report.jurisdiction}</span>
                <span className="w-1 h-1 rounded-full bg-black/20" />
                <span>{new Date(report.uploadDate).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {/* Deal Score */}
              <div className="text-center">
                <div className="text-4xl font-semibold text-black">{report.dealScore}</div>
                <div className="text-sm text-black/50">Deal Score</div>
              </div>
              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => alert('PDF export coming soon')}
                  className="px-4 py-2 border border-black/10 rounded-xl text-sm text-black/60 hover:border-black/20 hover:text-black transition-colors"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => alert('Share feature coming soon')}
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
                {report.sections.map((section) => {
                  const styles = getSeverityStyles(section.status);
                  return (
                    <button
                      key={section.id}
                      onClick={() => {
                        setActiveSection(section.id);
                        document.getElementById(`section-${section.id}`)?.scrollIntoView({ behavior: 'smooth' });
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
            {report.sections.map((section) => (
              <div key={section.id} id={`section-${section.id}`} className="scroll-mt-24">
                {section.flags.map((flag: any, flagIndex: number) => {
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
                          {flag.confidence && (
                            <span className={`text-xs px-2 py-1 rounded-full ${styles.bg} ${styles.text} border ${styles.border}`}>
                              {flag.confidence} confidence
                            </span>
                          )}
                        </div>
                        <p className="text-black/70 mt-2">{flag.title}</p>
                      </div>

                      {/* Flag Content */}
                      <div className="p-6 bg-white space-y-6">
                        {/* Excerpt */}
                        {flag.excerpt && (
                          <div>
                            <h4 className="text-sm font-semibold text-black mb-2">
                              From your contract {flag.excerptPage ? `(page ${flag.excerptPage})` : ''}
                            </h4>
                            <blockquote className="border-l-2 border-black/20 pl-4 text-black/70 italic">
                              "{flag.excerpt}"
                            </blockquote>
                          </div>
                        )}

                        {/* What it means */}
                        {flag.whatItMeans && flag.whatItMeans.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-black mb-2">What this means</h4>
                            <ul className="space-y-2">
                              {flag.whatItMeans.map((item: string, i: number) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-black/70">
                                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* What's typical */}
                        {flag.whatsTypical && (
                          <div>
                            <h4 className="text-sm font-semibold text-black mb-2">What's typical</h4>
                            <p className="text-sm text-black/70">{flag.whatsTypical}</p>
                          </div>
                        )}

                        {/* Recommendations */}
                        {flag.recommendations && flag.recommendations.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-black mb-2">Recommendations</h4>
                            <ul className="space-y-2">
                              {flag.recommendations.map((rec: string, i: number) => (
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
                        {flag.severity !== 'green' && (
                          <div className="flex flex-wrap gap-3 pt-4 border-t border-black/5">
                            <button
                              onClick={() => alert('Rider generation coming soon')}
                              className="px-4 py-2 bg-black text-white text-sm rounded-lg hover:bg-black/80 transition-colors"
                            >
                              Generate Rider
                            </button>
                            <button
                              onClick={() => alert('Negotiation scripts coming soon')}
                              className="px-4 py-2 border border-black/10 text-black text-sm rounded-lg hover:border-black/20 transition-colors"
                            >
                              Negotiation Script
                            </button>
                            <button
                              onClick={() => router.push('/lawyers')}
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

            {/* Summary Actions */}
            <div className="mt-12 p-8 border border-black/10 rounded-2xl bg-black/[0.02]">
              <h3 className="text-lg font-semibold text-black mb-3">Ready to take action?</h3>
              <p className="text-sm text-black/60 mb-6">
                Based on our analysis, we recommend addressing the high-priority issues before signing.
                You can generate riders, prepare negotiation points, or consult with a lawyer.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => alert('Generate all riders coming soon')}
                  className="btn-primary"
                >
                  Generate All Riders
                </button>
                <button
                  onClick={() => alert('Negotiation email coming soon')}
                  className="btn-secondary"
                >
                  Prepare Negotiation Email
                </button>
                <Link href="/lawyers" className="btn-secondary">
                  Find a Lawyer
                </Link>
              </div>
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
