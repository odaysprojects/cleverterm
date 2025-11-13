'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  TaxonomySidebar,
  ReportHeader,
  FlagSection,
  GreenGuaranteeSuccess,
  type TaxonomyItem,
  type FlagSectionProps
} from '@lumdeal/ui';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

// Mock data for demonstration
const mockReport = {
  id: 'demo-123',
  documentName: 'Service_Agreement_2024.pdf',
  uploadDate: '2024-01-15T10:30:00Z',
  dealScore: 72,
  persona: 'contractor',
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
          confidence: 'high' as const,
          excerpt: 'Payment shall be made within thirty (30) days of invoice submission. Late payments will incur interest at 1.5% per month.',
          excerptPage: 3,
          whatItMeans: [
            'You\'ll be paid within 30 days of invoicing',
            'Late payment penalties are reasonable and standard',
            'Interest rate is typical for business contracts'
          ],
          whatsTypical: 'Net 30 payment terms are industry standard. The 1.5% monthly interest (18% annual) is on the high side but still common.',
          recommendations: []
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
          title: 'Complete IP Assignment',
          severity: 'high' as const,
          confidence: 'high' as const,
          excerpt: 'All work product, inventions, and intellectual property created during the engagement shall become the sole and exclusive property of the Company.',
          excerptPage: 7,
          whatItMeans: [
            'You lose all rights to work you create',
            'This includes pre-existing work you might incorporate',
            'No ability to reuse code or designs for other clients',
            'Could affect your ability to build your portfolio'
          ],
          whatsTypical: 'Most contracts specify "work for hire" but allow contractors to retain rights to general methodologies and pre-existing IP.',
          recommendations: [
            'Negotiate for a license-back of non-confidential work',
            'Carve out pre-existing intellectual property',
            'Request portfolio rights for non-sensitive work'
          ]
        }
      ]
    },
    {
      id: 'termination',
      label: 'Termination',
      status: 'medium' as const,
      count: 1,
      flags: [
        {
          title: 'Asymmetric Termination',
          severity: 'medium' as const,
          confidence: 'high' as const,
          excerpt: 'Company may terminate this agreement at any time with 7 days notice. Contractor must provide 30 days notice.',
          excerptPage: 9,
          whatItMeans: [
            'Company can end contract with just 1 week notice',
            'You need to give 4 weeks notice to leave',
            'Creates planning difficulties for you',
            'Limits your flexibility to take other opportunities'
          ],
          whatsTypical: 'Standard contracts usually have symmetric notice periods (e.g., 14 days for both parties) or favor the contractor.',
          recommendations: [
            'Request equal notice periods for both parties',
            'Negotiate for a 14-day mutual notice period',
            'Add a kill fee if terminated without cause'
          ]
        }
      ]
    },
    {
      id: 'confidentiality',
      label: 'Confidentiality',
      status: 'green' as const,
      count: 0,
      flags: [
        {
          title: 'Standard NDA Terms',
          severity: 'green' as const,
          confidence: 'high' as const,
          excerpt: 'Contractor agrees to maintain confidentiality of Company information for a period of three (3) years.',
          excerptPage: 5,
          whatItMeans: [
            '3-year confidentiality period is reasonable',
            'Standard definition of confidential information',
            'Appropriate exceptions for public information'
          ],
          whatsTypical: '3-5 year confidentiality periods are standard. This is on the shorter end which is favorable.',
          recommendations: []
        }
      ]
    },
    {
      id: 'liability',
      label: 'Liability & Indemnity',
      status: 'high' as const,
      count: 1,
      flags: [
        {
          title: 'Uncapped Liability',
          severity: 'high' as const,
          confidence: 'medium' as const,
          excerpt: 'Contractor shall indemnify and hold harmless Company from any and all claims, damages, losses, and expenses.',
          excerptPage: 11,
          whatItMeans: [
            'You have unlimited financial exposure',
            'You could be liable for amounts exceeding the contract value',
            'Covers even issues not directly your fault',
            'Your personal assets could be at risk'
          ],
          whatsTypical: 'Professional contracts typically cap liability at the contract value or a specific amount, with exceptions for gross negligence.',
          recommendations: [
            'Negotiate for liability cap at contract value',
            'Require professional liability insurance',
            'Exclude consequential and indirect damages',
            'Add mutual indemnification clause'
          ]
        }
      ]
    },
    {
      id: 'non-compete',
      label: 'Non-Compete',
      status: 'medium' as const,
      count: 1,
      flags: [
        {
          title: 'Broad Non-Compete',
          severity: 'medium' as const,
          confidence: 'high' as const,
          excerpt: 'Contractor agrees not to provide services to any competitor for 12 months after termination.',
          excerptPage: 13,
          whatItMeans: [
            'Cannot work for competitors for 1 year',
            'Definition of "competitor" is vague',
            'Could limit your income significantly',
            'May not be enforceable depending on jurisdiction'
          ],
          whatsTypical: 'Non-competes for contractors are often unenforceable. When valid, 3-6 months is more reasonable.',
          recommendations: [
            'Request removal or reduction to 3 months',
            'Narrow the definition of "competitor"',
            'Add geographic limitations',
            'Request compensation during non-compete period'
          ]
        }
      ]
    },
    {
      id: 'dispute-resolution',
      label: 'Dispute Resolution',
      status: 'green' as const,
      count: 0,
      flags: [
        {
          title: 'Reasonable Arbitration',
          severity: 'green' as const,
          confidence: 'high' as const,
          excerpt: 'Disputes shall be resolved through binding arbitration under JAMS rules, with costs split equally.',
          excerptPage: 15,
          whatItMeans: [
            'Arbitration instead of court (usually faster)',
            'Costs shared equally is fair',
            'JAMS is a reputable arbitration service',
            'Location is not specified (could be negotiated)'
          ],
          whatsTypical: 'Arbitration with split costs is standard and fair. JAMS is well-regarded.',
          recommendations: []
        }
      ]
    }
  ]
};

// Create flat list of all flags for easy counting
const allFlags = mockReport.sections.flatMap(section =>
  section.flags.map(flag => ({
    ...flag,
    sectionId: section.id,
    sectionLabel: section.label
  }))
);

const hasOnlyGreenFlags = allFlags.every(flag => flag.severity === 'green');

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<string>('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRiderModal, setShowRiderModal] = useState(false);
  const [showNegotiateModal, setShowNegotiateModal] = useState(false);

  // Observe which section is in view
  useEffect(() => {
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

    mockReport.sections.forEach((section) => {
      const element = document.getElementById(`section-${section.id}`);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const handleExportPDF = async () => {
    // Mock PDF export
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert('PDF export would be triggered here');
  };

  const handleShare = () => {
    setShowShareModal(true);
    alert('Share modal would open here');
  };

  const taxonomyItems: TaxonomyItem[] = mockReport.sections.map(section => ({
    id: section.id,
    label: section.label,
    status: section.status,
    count: section.count
  }));

  // If all green, show Green Guarantee
  if (hasOnlyGreenFlags) {
    return (
      <div className="min-h-screen bg-paper">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          <GreenGuaranteeSuccess
            documentName={mockReport.documentName}
            showConfetti={true}
          />

          <div className="mt-8 text-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
            >
              Upload Another Document
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <div className="container mx-auto px-4 py-8">
        {/* Back link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Report Header */}
        <ReportHeader
          documentName={mockReport.documentName}
          dealScore={mockReport.dealScore}
          uploadDate={mockReport.uploadDate}
          persona={mockReport.persona}
          jurisdiction={mockReport.jurisdiction}
          greenGuarantee={mockReport.greenGuarantee}
          onExportPDF={handleExportPDF}
          onShare={handleShare}
          className="mb-8"
        />

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - 1/4 width */}
          <div className="lg:col-span-1">
            <TaxonomySidebar
              items={taxonomyItems}
              activeSection={activeSection}
              onSectionClick={(id) => setActiveSection(id)}
            />
          </div>

          {/* Main content - 3/4 width */}
          <div className="lg:col-span-3 space-y-6">
            {mockReport.sections.map((section) => (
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
                    onAddRider={() => {
                      setShowRiderModal(true);
                      alert(`Rider modal would open for: ${flag.title}`);
                    }}
                    onNegotiate={() => {
                      setShowNegotiateModal(true);
                      alert(`Negotiation modal would open for: ${flag.title}`);
                    }}
                    onTalkToLawyer={() => {
                      router.push('/lawyers');
                    }}
                    className="scroll-mt-24"
                  />
                ))}
              </div>
            ))}

            {/* Summary Actions */}
            <div className="mt-12 p-6 bg-gradient-to-br from-cyan-50 to-emerald-50 border border-cyan-200 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Ready to take action?</h3>
              <p className="text-sm text-gray-600 mb-6">
                Based on our analysis, we recommend addressing the high-priority issues before signing.
                You can generate riders, prepare negotiation points, or consult with a lawyer.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => alert('Would generate a comprehensive rider document')}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
                >
                  Generate All Riders
                </button>
                <button
                  onClick={() => alert('Would create negotiation email template')}
                  className="px-6 py-3 border border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Prepare Negotiation Email
                </button>
                <Link
                  href="/lawyers"
                  className="px-6 py-3 border border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Find a Lawyer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}