'use client';

import Link from 'next/link';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-semibold tracking-tight text-black">
              CleverTerm
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/sample" className="text-sm text-black/60 hover:text-black transition-colors">
                Sample Report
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

      <main className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-6">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Early Access - Free During Beta
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold text-black mb-4 tracking-tight">
            Free while we're in beta
          </h1>
          <p className="text-lg text-black/50 max-w-2xl mx-auto">
            We're building the best contract analysis tool and we want your feedback.
            Use CleverTerm for free and help us make it better.
          </p>
        </div>

        {/* Single Free Plan */}
        <div className="max-w-md mx-auto mb-16">
          <div className="border-2 border-black rounded-2xl p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-black mb-2">Beta Access</h2>
              <div className="flex items-end justify-center gap-1 mb-2">
                <span className="text-5xl font-semibold text-black">$0</span>
              </div>
              <p className="text-black/50">Free during beta period</p>
            </div>

            <Link
              href="/auth/signin"
              className="block w-full py-4 bg-black text-white text-center rounded-xl font-medium hover:bg-black/80 transition-colors mb-8"
            >
              Get Started Free
            </Link>

            <div className="space-y-4">
              {[
                'Unlimited contract analyses',
                '90-second processing',
                'Full reports with recommendations',
                'Red, yellow, green flag system',
                'Plain-English explanations',
                'Export to PDF',
                'Lawyer directory access',
              ].map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-black/70">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* What's Coming */}
        <div className="mb-16 p-8 border border-black/10 rounded-2xl bg-black/[0.02]">
          <h3 className="text-xl font-semibold text-black mb-6 text-center">
            Coming soon (paid features)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-black/5 flex items-center justify-center">
                <svg className="w-5 h-5 text-black/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h4 className="font-medium text-black mb-1">Custom Riders</h4>
              <p className="text-sm text-black/50">Generate legal language to fix bad clauses</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-black/5 flex items-center justify-center">
                <svg className="w-5 h-5 text-black/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h4 className="font-medium text-black mb-1">Negotiation Scripts</h4>
              <p className="text-sm text-black/50">Ready-to-send emails in different tones</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-black/5 flex items-center justify-center">
                <svg className="w-5 h-5 text-black/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h4 className="font-medium text-black mb-1">Contract Comparison</h4>
              <p className="text-sm text-black/50">Compare versions side-by-side</p>
            </div>
          </div>
        </div>

        {/* Trust Section */}
        <div className="mb-16">
          <h3 className="text-xl font-semibold text-black mb-6 text-center">
            Your data is safe
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: '🔒', label: 'Bank-level encryption' },
              { icon: '🗑️', label: 'Auto-deleted after processing' },
              { icon: '🚫', label: 'Never used for AI training' },
              { icon: '👁️', label: 'No human access' },
            ].map((item, index) => (
              <div key={index} className="text-center p-4 border border-black/10 rounded-xl">
                <div className="text-2xl mb-2">{item.icon}</div>
                <div className="text-sm text-black/60">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mb-16">
          <h3 className="text-xl font-semibold text-black mb-6 text-center">
            Questions
          </h3>
          <div className="space-y-4">
            {[
              {
                q: 'How long is the beta?',
                a: 'We\'ll be in beta until we\'ve analyzed 10,000 contracts and refined the product. Early users will get special pricing when we launch paid plans.'
              },
              {
                q: 'Is there a catch?',
                a: 'No catch. We need real-world feedback to build a great product. In exchange for free access, we hope you\'ll tell us what works and what doesn\'t.'
              },
              {
                q: 'Will my data be safe?',
                a: 'Absolutely. We use the same security standards as banks. Your documents are encrypted, never used for training, and automatically deleted after processing.'
              },
              {
                q: 'What happens when beta ends?',
                a: 'Beta users will be grandfathered into special pricing. We\'ll give plenty of notice before any changes.'
              }
            ].map((item, index) => (
              <div key={index} className="border border-black/10 rounded-xl p-5">
                <h4 className="font-medium text-black mb-2">{item.q}</h4>
                <p className="text-sm text-black/60">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-12 px-6 border border-black/10 rounded-2xl bg-black/[0.02]">
          <h2 className="text-2xl font-semibold text-black mb-3">
            Ready to try it?
          </h2>
          <p className="text-black/50 mb-6">
            Upload your first contract and get results in 90 seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/signin" className="btn-primary btn-lg">
              Start Free
            </Link>
            <Link href="/sample" className="btn-secondary btn-lg">
              See Sample Report
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 mt-16">
        <div className="max-w-5xl mx-auto px-6">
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
