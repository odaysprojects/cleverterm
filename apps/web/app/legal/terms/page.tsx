import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service - CleverTerm',
};

export default function TermsPage() {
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
              <Link href="/legal/privacy" className="text-sm text-black/60 hover:text-black transition-colors">
                Privacy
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

        <h1 className="text-3xl font-semibold text-black mb-2">Terms of Service</h1>
        <p className="text-black/40 mb-12">Last updated: January 2025</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-semibold text-black mb-4">What CleverTerm Is</h2>
            <p className="text-black/60 leading-relaxed">
              CleverTerm provides educational analysis of contracts to help you understand what you're signing.
              We identify potential areas of concern and provide plain-English explanations.
            </p>
          </section>

          <section className="p-6 border border-amber-200 rounded-xl bg-amber-50">
            <h2 className="text-xl font-semibold text-amber-900 mb-4">What CleverTerm Is NOT</h2>
            <p className="text-amber-800 leading-relaxed mb-4">
              <strong>CleverTerm is not a law firm and does not provide legal advice.</strong>
            </p>
            <p className="text-amber-700 leading-relaxed">
              Our analysis is educational in nature. For legal advice specific to your situation,
              consult with a qualified attorney in your jurisdiction. We provide a{' '}
              <Link href="/lawyers" className="underline">lawyer directory</Link> to help you find one.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Your Account</h2>
            <ul className="space-y-3 text-black/60">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span>You must be 18 or older to use CleverTerm</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span>You're responsible for maintaining the security of your account</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span>Don't share your account with others</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Credits & Payments</h2>
            <ul className="space-y-3 text-black/60">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span>Credits are used to analyze contracts (1 credit = 1 report)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span>Credits never expire</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span><strong className="text-black">Green Guarantee:</strong> If our analysis finds no issues (all green flags), you're refunded the credit</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30 flex-shrink-0" />
                <span>Refunds for purchased credits are handled on a case-by-case basis</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Acceptable Use</h2>
            <p className="text-black/60 leading-relaxed mb-4">
              Don't use CleverTerm to:
            </p>
            <ul className="space-y-3 text-black/60">
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Upload documents you don't have the right to analyze</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Attempt to reverse-engineer our system</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Abuse our service or infrastructure</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Violate any applicable laws</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Limitation of Liability</h2>
            <p className="text-black/60 leading-relaxed">
              CleverTerm is provided "as is." We do our best to provide accurate analysis, but we cannot guarantee
              our service will catch every issue in a contract. You use CleverTerm at your own risk.
              Our liability is limited to the amount you paid for the service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Changes to Terms</h2>
            <p className="text-black/60 leading-relaxed">
              We may update these terms. Continued use of CleverTerm after changes constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-black mb-4">Contact</h2>
            <p className="text-black/60 leading-relaxed">
              Questions? Email us at{' '}
              <a href="mailto:legal@cleverterm.com" className="text-black underline hover:no-underline">
                legal@cleverterm.com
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
              <Link href="/legal/privacy" className="text-black/40 hover:text-black transition-colors">
                Privacy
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
