import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy - CleverTerm',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-semibold tracking-tight text-black">
              CleverTerm
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/legal/terms" className="text-sm text-black/60 hover:text-black transition-colors">
                Terms
              </Link>
              <Link href="/trust-safety" className="text-sm text-black/60 hover:text-black transition-colors">
                Trust & Safety
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-12">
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

        <h1 className="text-3xl font-semibold text-black mb-2">Privacy Policy</h1>
        <p className="text-black/40 mb-12">Last updated: January 2025</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Your Privacy Matters</h2>
            <p className="text-black/60 leading-relaxed">
              CleverTerm is built with privacy at its core. We process your contracts to help you understand them,
              not to build profiles or sell your data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">What We Collect</h2>
            <ul className="space-y-3 text-black/60">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">Account Information:</strong> Email address for authentication</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">Documents:</strong> Contracts you upload for analysis</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">Usage Data:</strong> Basic analytics to improve our service</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">How We Protect Your Documents</h2>
            <ul className="space-y-3 text-black/60">
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span><strong className="text-black">PII Redaction:</strong> Personal information (names, emails, addresses) is removed before AI analysis</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span><strong className="text-black">No AI Training:</strong> Your documents are never used to train AI models</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span><strong className="text-black">Auto-Deletion:</strong> Documents are automatically deleted within 14 days</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span><strong className="text-black">Encryption:</strong> All data is encrypted in transit and at rest</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Third-Party Services</h2>
            <p className="text-black/60 leading-relaxed mb-4">
              We use the following services to provide our product:
            </p>
            <ul className="space-y-3 text-black/60">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">Google Cloud:</strong> Document processing (OCR) and PII redaction</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">OpenAI:</strong> Contract analysis (receives redacted text only)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">Supabase:</strong> Authentication and database</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span><strong className="text-black">Stripe:</strong> Payment processing</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Your Rights</h2>
            <p className="text-black/60 leading-relaxed">
              You can request deletion of your account and all associated data at any time by contacting us.
              You also have the right to export your data and opt out of analytics.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Contact</h2>
            <p className="text-black/60 leading-relaxed">
              Questions? Email us at{' '}
              <a href="mailto:privacy@cleverterm.com" className="text-black underline hover:no-underline">
                privacy@cleverterm.com
              </a>
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 mt-16">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-sm text-black/40">
              © {new Date().getFullYear()} CleverTerm. All rights reserved.
            </div>
            <div className="flex items-center gap-6 text-sm">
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
