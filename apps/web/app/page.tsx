'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Simple Nav */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-xl font-semibold tracking-tight">
              CleverTerm
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/sample" className="text-sm text-black/50 hover:text-black transition-colors">
                Sample
              </Link>
              <Link href="/pricing" className="text-sm text-black/50 hover:text-black transition-colors">
                Pricing
              </Link>
              <Link href="/faq" className="text-sm text-black/50 hover:text-black transition-colors">
                FAQ
              </Link>
              <Link
                href="/auth/signin"
                className="text-sm font-medium bg-black text-white px-5 py-2.5 rounded-full hover:bg-black/80 transition-colors"
              >
                Get Started
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 -mr-2"
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pt-4 pb-2 border-t border-black/5 mt-4 space-y-4">
              <Link href="/sample" className="block text-black/50 hover:text-black">Sample</Link>
              <Link href="/pricing" className="block text-black/50 hover:text-black">Pricing</Link>
              <Link href="/faq" className="block text-black/50 hover:text-black">FAQ</Link>
              <Link href="/auth/signin" className="block font-medium">Get Started →</Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 md:pt-44 md:pb-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6">
            That contract could
            <br />
            <span className="text-black/40">change your life.</span>
          </h1>

          <p className="text-lg md:text-xl text-black/50 mb-10 max-w-lg mx-auto leading-relaxed">
            Know what you're signing before you sign it.
            <br />
            Plain English. 90 seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signin"
              className="inline-flex items-center justify-center gap-2 text-base font-medium bg-black text-white px-8 py-4 rounded-full hover:bg-black/80 transition-all active:scale-[0.98]"
            >
              Upload a Contract
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <Link
              href="/sample"
              className="inline-flex items-center justify-center text-base px-8 py-4 rounded-full border border-black/10 hover:border-black/30 transition-all"
            >
              See a Sample
            </Link>
          </div>

          {/* Trust line */}
          <p className="mt-10 text-sm text-black/40">
            Your files are never used for AI training. Auto-deleted in 14 days.
          </p>
        </div>
      </section>

      {/* How It Works - User Experience */}
      <section className="py-20 md:py-28 px-6 bg-black/[0.02]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-center mb-4">
            How it works
          </h2>
          <p className="text-center text-black/50 mb-16 max-w-md mx-auto">
            From upload to action plan in under two minutes.
          </p>

          <div className="grid md:grid-cols-3 gap-12 md:gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-black text-white flex items-center justify-center text-xl font-semibold mx-auto mb-6">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Upload</h3>
              <p className="text-sm text-black/50 leading-relaxed">
                Drop your contract—PDF, DOCX, or image. We handle the rest.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-black text-white flex items-center justify-center text-xl font-semibold mx-auto mb-6">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Analyze</h3>
              <p className="text-sm text-black/50 leading-relaxed">
                Get red, yellow, and green flags with plain-English explanations.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-black text-white flex items-center justify-center text-xl font-semibold mx-auto mb-6">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Act</h3>
              <p className="text-sm text-black/50 leading-relaxed">
                Get negotiation scripts, suggested changes, or connect with a lawyer in your area.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What You'll See */}
      <section className="py-20 md:py-28 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-center mb-16">
            What you'll see in your report
          </h2>

          <div className="grid sm:grid-cols-2 gap-6">
            {[
              {
                title: 'Color-Coded Flags',
                description: 'Every clause that matters is marked red, yellow, or green based on risk level.',
              },
              {
                title: 'Plain English',
                description: '"What it means" and "Why it matters"—no legal jargon, just clarity.',
              },
              {
                title: 'What\'s Normal',
                description: 'See what\'s typical in your state. Laws vary—context matters.',
              },
              {
                title: 'Exact Excerpts',
                description: 'The actual contract language that triggered each flag. Receipts, not guesses.',
              },
              {
                title: 'Suggested Riders',
                description: 'One-click templates to request changes or add protective language.',
              },
              {
                title: 'Find a Lawyer',
                description: 'Directory of attorneys in your jurisdiction if you need professional help.',
              },
            ].map((item) => (
              <div key={item.title} className="p-6 border border-black/5 rounded-2xl">
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-black/50 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy - Trust Builder (Compact) */}
      <section className="py-16 px-6 bg-black/[0.02]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-xl font-semibold mb-6">Your privacy, protected</h2>
          <p className="text-sm text-black/50 mb-8 max-w-xl mx-auto leading-relaxed">
            We don't just send your contract to AI. First, we extract text with OCR.
            Then we redact all personal information—names, emails, addresses—before
            any AI sees it. Your data is never used for training.
          </p>
          <div className="flex flex-wrap justify-center gap-8 text-sm text-black/40">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              PII redacted before AI
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Auto-deleted in 14 days
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Never used for training
            </span>
          </div>
        </div>
      </section>

      {/* Green Guarantee */}
      <section className="py-20 md:py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-black mb-6">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">
            The Green Guarantee
          </h2>
          <p className="text-lg text-black/50 leading-relaxed">
            If we analyze your contract and find nothing concerning—all green—
            <span className="text-black font-medium"> you pay nothing.</span>
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 md:py-28 px-6 bg-black/[0.02]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">
            Simple pricing
          </h2>
          <p className="text-black/50 mb-12">
            No subscriptions. Credits never expire.
          </p>

          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { name: 'Starter', price: 12, reports: 3 },
              { name: 'Builder', price: 35, reports: 10, featured: true },
              { name: 'Pro', price: 99, reports: 35 },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`p-6 rounded-2xl text-center transition-all ${
                  plan.featured
                    ? 'bg-black text-white'
                    : 'bg-white border border-black/10'
                }`}
              >
                <div className={`text-sm font-medium mb-3 ${plan.featured ? 'text-white/60' : 'text-black/50'}`}>
                  {plan.name}
                </div>
                <div className="text-3xl font-semibold mb-1">${plan.price}</div>
                <div className={`text-sm ${plan.featured ? 'text-white/60' : 'text-black/50'}`}>
                  {plan.reports} reports
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 text-sm text-black/50 hover:text-black mt-8 transition-colors"
          >
            View all options →
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 md:py-32 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Don't sign blind.
          </h2>
          <p className="text-lg text-black/50 mb-10">
            Upload your contract. Get clarity in 90 seconds.
          </p>
          <Link
            href="/auth/signin"
            className="inline-flex items-center justify-center gap-2 text-base font-medium bg-black text-white px-10 py-4 rounded-full hover:bg-black/80 transition-all active:scale-[0.98]"
          >
            Upload a Contract
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
          <p className="mt-8 text-xs text-black/30">
            Educational information only. Not legal advice.
          </p>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-8 px-6 border-t border-black/5">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-black/30">
              © {new Date().getFullYear()} CleverTerm
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-black/40">
              <Link href="/pricing" className="hover:text-black transition-colors">Pricing</Link>
              <Link href="/faq" className="hover:text-black transition-colors">FAQ</Link>
              <Link href="/trust-safety" className="hover:text-black transition-colors">Trust</Link>
              <Link href="/legal/privacy" className="hover:text-black transition-colors">Privacy</Link>
              <Link href="/legal/terms" className="hover:text-black transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
