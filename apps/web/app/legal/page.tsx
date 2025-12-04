'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Shield,
  Scale,
  Cookie,
  AlertCircle,
  Download
} from 'lucide-react';
import { Card } from '@cleverterm/ui';

type LegalDocType = 'terms' | 'privacy' | 'cookies' | 'acceptable-use';

export default function LegalPage() {
  const [activeDoc, setActiveDoc] = useState<LegalDocType>('terms');

  const legalDocs = [
    { id: 'terms' as LegalDocType, label: 'Terms of Service', icon: Scale },
    { id: 'privacy' as LegalDocType, label: 'Privacy Policy', icon: Shield },
    { id: 'cookies' as LegalDocType, label: 'Cookie Policy', icon: Cookie },
    { id: 'acceptable-use' as LegalDocType, label: 'Acceptable Use', icon: FileText }
  ];

  const renderTermsOfService = () => (
    <div className="prose prose-gray max-w-none">
      <h2 className="text-2xl font-bold text-ink mb-4">Terms of Service</h2>
      <p className="text-sm text-gray-500 mb-6">Last updated: January 15, 2024</p>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">1. Agreement to Terms</h3>
        <p className="text-gray-600 mb-4">
          By accessing or using Clever Term ("Service"), you agree to be bound by these Terms of Service ("Terms").
          If you disagree with any part of these terms, you may not access the Service.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">2. Description of Service</h3>
        <p className="text-gray-600 mb-4">
          Clever Term provides AI-powered contract analysis services. We analyze uploaded contracts to identify
          potential issues, explain terms, and provide educational information. Our Service includes:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Document processing and analysis</li>
          <li>Risk assessment and flagging</li>
          <li>Educational explanations and recommendations</li>
          <li>Report generation and sharing</li>
          <li>Template generation for riders and negotiations (select plans)</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">3. Important Disclaimers</h3>
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg mb-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>Not Legal Advice:</strong> Clever Term provides educational information only.
              We are not a law firm and do not provide legal advice, representation, or services.
              Always consult with a qualified attorney for legal matters.
            </div>
          </div>
        </div>
        <p className="text-gray-600 mb-4">
          While we strive for accuracy, no automated system is perfect. You acknowledge that:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Our analysis may contain errors or omissions</li>
          <li>Results are educational and not definitive legal assessments</li>
          <li>You are responsible for your own legal decisions</li>
          <li>We recommend professional legal review for important contracts</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">4. User Responsibilities</h3>
        <p className="text-gray-600 mb-4">You agree to:</p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Provide accurate information</li>
          <li>Use the Service only for lawful purposes</li>
          <li>Not upload contracts you don't have rights to share</li>
          <li>Not attempt to reverse engineer or hack the Service</li>
          <li>Not use the Service to harm others or engage in illegal activities</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">5. Payment Terms</h3>
        <p className="text-gray-600 mb-4">
          <strong>Green Guarantee:</strong> If our analysis finds no issues (all green), you pay nothing.
          This applies to all plans and credit purchases.
        </p>
        <p className="text-gray-600 mb-4">
          <strong>Subscriptions:</strong> Billed monthly or annually in advance. Cancel anytime;
          access continues until the end of the billing period.
        </p>
        <p className="text-gray-600 mb-4">
          <strong>Credits:</strong> Never expire. Non-refundable except under the Green Guarantee.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">6. Intellectual Property</h3>
        <p className="text-gray-600 mb-4">
          You retain all rights to your uploaded contracts. By using the Service, you grant us
          a limited license to process your documents for analysis. We do not claim ownership
          of your content and will not use it beyond providing the Service.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">7. Limitation of Liability</h3>
        <p className="text-gray-600 mb-4">
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, LUMDEAL'S LIABILITY SHALL NOT EXCEED
          THE AMOUNT PAID BY YOU FOR THE SERVICE IN THE 12 MONTHS PRECEDING THE CLAIM.
          WE ARE NOT LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">8. Termination</h3>
        <p className="text-gray-600 mb-4">
          Either party may terminate this agreement at any time. Upon termination,
          your right to use the Service will cease immediately. You may export your
          data before termination.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">9. Governing Law</h3>
        <p className="text-gray-600 mb-4">
          These Terms are governed by the laws of Delaware, United States,
          without regard to conflict of law principles.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">10. Contact Information</h3>
        <p className="text-gray-600">
          For questions about these Terms, contact us at legal@cleverterm.com
        </p>
      </section>
    </div>
  );

  const renderPrivacyPolicy = () => (
    <div className="prose prose-gray max-w-none">
      <h2 className="text-2xl font-bold text-ink mb-4">Privacy Policy</h2>
      <p className="text-sm text-gray-500 mb-6">Last updated: January 15, 2024</p>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">1. Information We Collect</h3>
        <p className="text-gray-600 mb-4">We collect information you provide directly:</p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Account information (name, email, password)</li>
          <li>Uploaded contracts for analysis</li>
          <li>Payment information (processed by Stripe)</li>
          <li>Communications with support</li>
        </ul>
        <p className="text-gray-600 mt-4">We automatically collect:</p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Usage data (features used, analysis performed)</li>
          <li>Device information (browser, OS, IP address)</li>
          <li>Cookies and similar technologies</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">2. How We Use Your Information</h3>
        <p className="text-gray-600 mb-4">We use your information to:</p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Provide and improve our Service</li>
          <li>Process your contracts and generate reports</li>
          <li>Handle payments and billing</li>
          <li>Send service-related communications</li>
          <li>Respond to support requests</li>
          <li>Comply with legal obligations</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">3. Data Security</h3>
        <p className="text-gray-600 mb-4">
          We implement industry-standard security measures including:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>256-bit SSL/TLS encryption in transit</li>
          <li>AES-256 encryption at rest</li>
          <li>Regular security audits and penetration testing</li>
          <li>Employee access controls and training</li>
          <li>Automatic deletion of processed documents</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">4. Data Retention</h3>
        <p className="text-gray-600 mb-4">
          <strong>Uploaded Contracts:</strong> Automatically deleted within 24 hours after processing
          unless you choose to save them.
        </p>
        <p className="text-gray-600 mb-4">
          <strong>Analysis Reports:</strong> Retained based on your plan (7-30 days or unlimited).
        </p>
        <p className="text-gray-600 mb-4">
          <strong>Account Data:</strong> Retained while your account is active and for 30 days after deletion.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">5. Data Sharing</h3>
        <p className="text-gray-600 mb-4">
          We do not sell or rent your personal information. We may share data with:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Service providers (hosting, payment processing, email)</li>
          <li>Law enforcement when legally required</li>
          <li>Parties involved in business transfers or acquisitions</li>
        </ul>
        <p className="text-gray-600 mt-4">
          We NEVER share your contracts or analysis results with third parties for their commercial purposes.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">6. Your Rights</h3>
        <p className="text-gray-600 mb-4">You have the right to:</p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Access your personal data</li>
          <li>Correct inaccurate data</li>
          <li>Request deletion of your data</li>
          <li>Export your data in a portable format</li>
          <li>Opt out of marketing communications</li>
          <li>Lodge complaints with supervisory authorities</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">7. International Data Transfers</h3>
        <p className="text-gray-600 mb-4">
          Your data may be transferred to and processed in the United States.
          We ensure appropriate safeguards are in place for international transfers
          in compliance with applicable laws.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">8. Children's Privacy</h3>
        <p className="text-gray-600 mb-4">
          Our Service is not directed to individuals under 18. We do not knowingly
          collect personal information from children.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">9. Contact Us</h3>
        <p className="text-gray-600">
          For privacy concerns or requests, contact our Data Protection Officer at privacy@cleverterm.com
        </p>
      </section>
    </div>
  );

  const renderCookiePolicy = () => (
    <div className="prose prose-gray max-w-none">
      <h2 className="text-2xl font-bold text-ink mb-4">Cookie Policy</h2>
      <p className="text-sm text-gray-500 mb-6">Last updated: January 15, 2024</p>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">What Are Cookies?</h3>
        <p className="text-gray-600 mb-4">
          Cookies are small text files stored on your device when you visit our website.
          They help us provide a better user experience and understand how our Service is used.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">Types of Cookies We Use</h3>

        <h4 className="font-semibold text-ink mt-4 mb-2">Essential Cookies</h4>
        <p className="text-gray-600 mb-4">
          Required for the Service to function. These include authentication,
          security, and session management cookies.
        </p>

        <h4 className="font-semibold text-ink mt-4 mb-2">Functional Cookies</h4>
        <p className="text-gray-600 mb-4">
          Remember your preferences like language settings and display options.
        </p>

        <h4 className="font-semibold text-ink mt-4 mb-2">Analytics Cookies</h4>
        <p className="text-gray-600 mb-4">
          Help us understand usage patterns and improve the Service.
          We use privacy-focused analytics that don't track individuals.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">Managing Cookies</h3>
        <p className="text-gray-600 mb-4">
          You can control cookies through your browser settings. Note that disabling
          essential cookies may prevent you from using certain features of the Service.
        </p>
      </section>
    </div>
  );

  const renderAcceptableUse = () => (
    <div className="prose prose-gray max-w-none">
      <h2 className="text-2xl font-bold text-ink mb-4">Acceptable Use Policy</h2>
      <p className="text-sm text-gray-500 mb-6">Last updated: January 15, 2024</p>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">Prohibited Uses</h3>
        <p className="text-gray-600 mb-4">You may not use Clever Term to:</p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Upload illegal, harmful, or malicious content</li>
          <li>Violate intellectual property rights</li>
          <li>Harass, abuse, or harm others</li>
          <li>Attempt to gain unauthorized access</li>
          <li>Interfere with Service operations</li>
          <li>Use automated systems to scrape or abuse the Service</li>
          <li>Resell or redistribute the Service without permission</li>
          <li>Upload contracts you don't have legal rights to analyze</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">Content Standards</h3>
        <p className="text-gray-600 mb-4">
          Uploaded contracts must be legitimate legal documents that you have
          the right to analyze. Do not upload:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Classified or confidential government documents</li>
          <li>Documents subject to attorney-client privilege (unless you are the client)</li>
          <li>Forged or fraudulent documents</li>
          <li>Documents containing malware or malicious code</li>
        </ul>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-ink mb-3">Enforcement</h3>
        <p className="text-gray-600 mb-4">
          Violations may result in:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2">
          <li>Warning or temporary suspension</li>
          <li>Permanent account termination</li>
          <li>Legal action if warranted</li>
          <li>Reporting to law enforcement</li>
        </ul>
      </section>
    </div>
  );

  const renderContent = () => {
    switch (activeDoc) {
      case 'terms':
        return renderTermsOfService();
      case 'privacy':
        return renderPrivacyPolicy();
      case 'cookies':
        return renderCookiePolicy();
      case 'acceptable-use':
        return renderAcceptableUse();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <h1 className="text-3xl font-headline font-bold text-ink mb-3">
            Legal Documents
          </h1>
          <p className="text-gray-600">
            Our commitments to you, in plain language
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {legalDocs.map(doc => {
                const Icon = doc.icon;
                return (
                  <button
                    key={doc.id}
                    onClick={() => setActiveDoc(doc.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeDoc === doc.id
                        ? 'bg-gradient-to-r from-cyan-50 to-emerald-50 text-cyan-700 border-l-4 border-cyan-500'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{doc.label}</span>
                  </button>
                );
              })}
            </nav>

            <Card className="mt-6 p-4 bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
              <p className="text-sm text-blue-800 mb-3">
                Our legal team is here to answer questions about these documents.
              </p>
              <a
                href="mailto:legal@cleverterm.com"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Contact Legal Team →
              </a>
            </Card>

            <button className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors">
              <Download className="w-4 h-4" />
              Download All as PDF
            </button>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="p-8">
              {renderContent()}
            </Card>
          </div>
        </div>

        {/* Footer Notice */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p>
            These documents were last updated on January 15, 2024.
            We'll notify you of any material changes via email.
          </p>
          <p className="mt-2">
            For questions, contact legal@cleverterm.com
          </p>
        </div>
      </div>
    </div>
  );
}