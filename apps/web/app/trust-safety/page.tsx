'use client';

import Link from 'next/link';

export default function TrustSafetyPage() {
  const securityFeatures = [
    {
      title: 'Bank-Level Encryption',
      description: '256-bit SSL/TLS encryption for all data in transit and AES-256 encryption at rest',
      details: 'Same security standards used by major financial institutions'
    },
    {
      title: 'No Human Access',
      description: 'Your contracts are processed entirely by AI - no human ever sees your documents',
      details: 'Automated processing in isolated, secure environments'
    },
    {
      title: 'Auto-Deletion',
      description: 'Documents are automatically deleted after processing unless you choose to save them',
      details: 'Complete data purge within 24 hours of processing'
    },
    {
      title: 'No AI Training',
      description: 'We never use your contracts to train or improve our AI models',
      details: 'Your data remains completely private and confidential'
    }
  ];

  const compliance = [
    { name: 'SOC 2 Type II', description: 'Audited for security, availability, and confidentiality', certified: true },
    { name: 'GDPR Compliant', description: 'Full compliance with EU data protection regulations', certified: true },
    { name: 'CCPA Compliant', description: 'California Consumer Privacy Act compliance', certified: true },
    { name: 'HIPAA Ready', description: 'Healthcare data security standards', certified: false }
  ];

  const trustNumbers = [
    { number: '50,000+', label: 'Contracts Analyzed' },
    { number: '$2.3M+', label: 'Unfair Terms Identified' },
    { number: '99.9%', label: 'Uptime SLA' },
    { number: '90 sec', label: 'Average Processing Time' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/60 hover:text-white mb-8"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>

          <div className="max-w-3xl">
            <h1 className="text-4xl font-semibold mb-4">
              Your Trust is Our Foundation
            </h1>
            <p className="text-xl text-white/70">
              We protect your sensitive contract data with enterprise-grade security,
              complete transparency, and a commitment to privacy-first principles.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Trust Numbers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {trustNumbers.map((stat, index) => (
            <div key={index} className="p-6 border border-black/10 rounded-xl text-center">
              <div className="text-2xl font-semibold text-black">{stat.number}</div>
              <div className="text-sm text-black/50 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Security Features */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-black mb-8">How We Protect Your Data</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {securityFeatures.map((feature, index) => (
              <div key={index} className="p-6 border border-black/10 rounded-xl">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-black/5 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-black mb-1">{feature.title}</h3>
                    <p className="text-sm text-black/60 mb-2">{feature.description}</p>
                    <p className="text-xs text-black/40">{feature.details}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Section */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-black mb-8">Compliance & Certifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {compliance.map((item, index) => (
              <div key={index} className="p-4 border border-black/10 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-black/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                    <div>
                      <h3 className="font-medium text-black">{item.name}</h3>
                      <p className="text-sm text-black/50">{item.description}</p>
                    </div>
                  </div>
                  {item.certified ? (
                    <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                      Coming Soon
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Data Handling */}
        <div className="mb-16 p-8 border border-black/10 rounded-2xl bg-black/[0.02]">
          <h2 className="text-2xl font-semibold text-black mb-8">Our Data Handling Promise</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center mb-3 font-semibold">
                1
              </div>
              <h3 className="font-semibold text-black mb-2">Upload & Process</h3>
              <p className="text-sm text-black/60">
                Your contract is encrypted and sent to our secure servers for AI analysis.
                Processing happens in isolated containers.
              </p>
            </div>
            <div>
              <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center mb-3 font-semibold">
                2
              </div>
              <h3 className="font-semibold text-black mb-2">Analysis Only</h3>
              <p className="text-sm text-black/60">
                AI extracts insights without storing personal data. Only anonymized
                patterns are retained for reporting.
              </p>
            </div>
            <div>
              <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center mb-3 font-semibold">
                3
              </div>
              <h3 className="font-semibold text-black mb-2">Auto-Delete</h3>
              <p className="text-sm text-black/60">
                Original documents are deleted within 24 hours. Reports are kept
                based on your plan (7-30 days or unlimited).
              </p>
            </div>
          </div>
        </div>

        {/* User Rights */}
        <div className="mb-16 p-8 border border-black/10 rounded-2xl">
          <h2 className="text-2xl font-semibold text-black mb-8">Your Rights & Control</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-black mb-4">You Have the Right To:</h3>
              <ul className="space-y-3">
                {[
                  'Access all your data at any time',
                  'Export your data in standard formats',
                  'Delete your account and all associated data',
                  'Opt out of any data sharing or analytics',
                  'Request information about data processing'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-black/70">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-black mb-4">We Never:</h3>
              <ul className="space-y-3">
                {[
                  'Sell or share your data with third parties',
                  'Use your contracts to train AI models',
                  'Allow employees to read your documents',
                  'Store data in countries with weak privacy laws',
                  'Change our privacy practices without notice'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-sm text-black/70">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Transparency Report */}
        <div className="mb-16 p-8 border border-emerald-200 rounded-2xl bg-emerald-50">
          <h2 className="text-2xl font-semibold text-black mb-4">Transparency Report</h2>
          <p className="text-black/60 mb-8">
            Updated quarterly to keep you informed about how we handle data and legal requests.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-semibold text-black">0</div>
              <div className="text-sm text-black/60">Government data requests</div>
              <div className="text-xs text-black/40 mt-1">Last 12 months</div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-black">0</div>
              <div className="text-sm text-black/60">Data breaches</div>
              <div className="text-xs text-black/40 mt-1">Since inception</div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-black">100%</div>
              <div className="text-sm text-black/60">Encryption coverage</div>
              <div className="text-xs text-black/40 mt-1">All user data</div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-black">24hr</div>
              <div className="text-sm text-black/60">Data deletion</div>
              <div className="text-xs text-black/40 mt-1">After processing</div>
            </div>
          </div>
        </div>

        {/* Contact Security Team */}
        <div className="text-center py-12 px-6 border border-black/10 rounded-2xl bg-black/[0.02]">
          <h2 className="text-2xl font-semibold text-black mb-4">
            Questions About Security?
          </h2>
          <p className="text-black/60 mb-8 max-w-2xl mx-auto">
            Our security team is here to answer any questions about how we protect your data.
            We take every concern seriously and respond within 24 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="mailto:security@cleverterm.com" className="btn-primary">
              Contact Security Team
            </a>
            <Link href="/legal/privacy" className="btn-secondary">
              View Privacy Policy
            </Link>
          </div>
          <p className="text-xs text-black/40 mt-6">
            Report security vulnerabilities to security@cleverterm.com for responsible disclosure
          </p>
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
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
