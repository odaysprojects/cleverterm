'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Clock,
  AlertCircle,
  FileText,
  Download,
  ArrowLeft,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  TaxonomySidebar,
  ReportHeader,
  FlagSection,
  Button,
  Card,
  type TaxonomyItem
} from '@lumdeal/ui';

interface SharedReport {
  id: string;
  documentName: string;
  dealScore: number;
  uploadDate: string;
  persona: string;
  jurisdiction: string;
  expiresAt?: string;
  requiresPassword: boolean;
  message?: string;
  ownerName?: string;
  sections: Array<{
    id: string;
    label: string;
    status: 'high' | 'medium' | 'low' | 'green';
    count: number;
    flags: Array<{
      title: string;
      severity: 'high' | 'medium' | 'low' | 'green';
      confidence: 'high' | 'medium' | 'low';
      excerpt: string;
      excerptPage: number;
      whatItMeans: string[];
      whatsTypical: string;
      recommendations?: string[];
    }>;
  }>;
}

export default function SharedReportPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [report, setReport] = useState<SharedReport | null>(null);
  const [activeSection, setActiveSection] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [token]);

  const fetchReport = async (providedPassword?: string) => {
    setLoading(true);
    setError(null);
    setPasswordError(false);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data - in production this would be an API call
      if (token === 'expired') {
        setError('This share link has expired.');
      } else if (token === 'password' && !providedPassword) {
        setRequiresPassword(true);
        setLoading(false);
        return;
      } else if (token === 'password' && providedPassword !== 'test123') {
        setPasswordError(true);
        setLoading(false);
        return;
      } else {
        // Mock successful report fetch
        setReport({
          id: '123',
          documentName: 'Employment_Agreement_2024.pdf',
          dealScore: 72,
          uploadDate: new Date().toISOString(),
          persona: 'employee',
          jurisdiction: 'US-CA',
          requiresPassword: token === 'password',
          message: 'Hey, please review this contract analysis and let me know your thoughts on the non-compete clause.',
          ownerName: 'John Doe',
          sections: [
            {
              id: 'compensation',
              label: 'Compensation',
              status: 'green',
              count: 0,
              flags: [
                {
                  title: 'Fair Market Salary',
                  severity: 'green',
                  confidence: 'high',
                  excerpt: 'Employee shall receive an annual base salary of $120,000.',
                  excerptPage: 3,
                  whatItMeans: [
                    'Salary is competitive for the role and location',
                    'Clear payment terms specified'
                  ],
                  whatsTypical: 'This compensation is in line with industry standards.'
                }
              ]
            },
            {
              id: 'non-compete',
              label: 'Non-Compete',
              status: 'high',
              count: 1,
              flags: [
                {
                  title: 'Broad Non-Compete Restriction',
                  severity: 'high',
                  confidence: 'high',
                  excerpt: 'Employee shall not engage in any competing business within 500 miles for 3 years.',
                  excerptPage: 12,
                  whatItMeans: [
                    'Extremely broad geographic restriction',
                    'Unusually long time period',
                    'Could severely limit future employment'
                  ],
                  whatsTypical: 'Most non-competes are 6-12 months and limited to direct competitors.',
                  recommendations: [
                    'Negotiate to reduce to 6 months',
                    'Limit to direct competitors only',
                    'Request geographic limitation to current city'
                  ]
                }
              ]
            }
          ]
        });
      }
    } catch (err) {
      setError('Failed to load the shared report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReport(password);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading shared report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="max-w-md w-full px-4">
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-ink mb-2">
              Unable to Load Report
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-cyan-600 hover:text-cyan-700 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Go to Homepage
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  if (requiresPassword && !report) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="max-w-md w-full px-4">
          <Card className="p-8">
            <div className="text-center mb-6">
              <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-ink mb-2">
                Password Required
              </h2>
              <p className="text-gray-600">
                This report is password protected. Please enter the password to continue.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className={`w-full px-4 py-3 pr-12 border ${
                    passwordError ? 'border-red-300' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent`}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {passwordError && (
                <p className="text-sm text-red-600">
                  Incorrect password. Please try again.
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full"
              >
                View Report
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/"
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Go to Homepage
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const taxonomyItems: TaxonomyItem[] = report.sections.map(section => ({
    id: section.id,
    label: section.label,
    status: section.status,
    count: section.count
  }));

  return (
    <div className="min-h-screen bg-paper">
      {/* Share Banner */}
      <div className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white py-3">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5" />
              <span className="text-sm">
                {report.ownerName ? `Shared by ${report.ownerName}` : 'Shared Report'}
              </span>
              {report.expiresAt && (
                <>
                  <span className="text-white/60">•</span>
                  <span className="text-sm flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Expires {new Date(report.expiresAt).toLocaleDateString()}
                  </span>
                </>
              )}
            </div>
            <Link
              href="/auth/signin"
              className="px-4 py-1.5 bg-white text-cyan-600 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Analyze Your Contract →
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Message from Owner */}
        {report.message && (
          <Card className="mb-6 p-4 bg-blue-50 border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Message from {report.ownerName || 'sender'}:</strong><br />
              {report.message}
            </p>
          </Card>
        )}

        {/* Report Header */}
        <div className="mb-8">
          <ReportHeader
            documentName={report.documentName}
            dealScore={report.dealScore}
            uploadDate={report.uploadDate}
            persona={report.persona}
            jurisdiction={report.jurisdiction}
            onExportPDF={() => alert('Create an account to export reports')}
            onShare={() => alert('Create an account to share your own reports')}
            isSharedView={true}
          />

          {/* Shared View Notice */}
          <Card className="mt-4 p-4 bg-amber-50 border-amber-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <strong>Read-Only View:</strong> This is a shared report. Some features like
                downloading the original document, generating riders, and negotiation scripts
                are only available to the report owner.
              </div>
            </div>
          </Card>
        </div>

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
            {report.sections.map((section) => (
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
                    onAddRider={() => alert('Create an account to generate riders')}
                    onNegotiate={() => alert('Create an account to get negotiation scripts')}
                    onTalkToLawyer={() => alert('Create an account to access lawyer directory')}
                    isSharedView={true}
                    className="scroll-mt-24"
                  />
                ))}
              </div>
            ))}

            {/* CTA Section */}
            <div className="mt-12 p-8 bg-gradient-to-br from-cyan-50 to-emerald-50 border-2 border-cyan-200 rounded-lg text-center">
              <h3 className="text-2xl font-headline font-bold mb-3">
                Want to analyze your own contract?
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Get your personalized contract analysis in 90 seconds.
                Protected by our Green Guarantee - no charge if we find no issues.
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}