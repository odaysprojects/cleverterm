'use client';

import { useState } from 'react';
import Link from 'next/link';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  {
    id: '1',
    category: 'Getting Started',
    question: 'What is CleverTerm and how does it work?',
    answer: `CleverTerm is an AI-powered contract analysis tool that helps you understand the risks and opportunities in your contracts. Simply upload a PDF of your contract, select your persona (employee, contractor, creative, etc.), and within 90 seconds, you'll receive a comprehensive report highlighting potential issues, explaining what they mean, and providing negotiation recommendations.`
  },
  {
    id: '2',
    category: 'Getting Started',
    question: 'What types of contracts can CleverTerm analyze?',
    answer: `CleverTerm can analyze most business and employment contracts including: employment agreements, contractor/freelance agreements, NDAs, service agreements, licensing agreements, talent/entertainment contracts, partnership agreements, vendor contracts, and more. We currently support PDF and DOCX files up to 20MB and 80 pages.`
  },
  {
    id: '3',
    category: 'Getting Started',
    question: 'How accurate is the analysis?',
    answer: `Our AI achieves over 95% accuracy in identifying standard contract issues and clauses. We use GPT-4 combined with specialized legal language models. However, CleverTerm provides educational information, not legal advice. For complex or high-stakes contracts, we always recommend consulting with a qualified attorney.`
  },
  {
    id: '4',
    category: 'Pricing & Billing',
    question: 'What is the Green Guarantee?',
    answer: `The Green Guarantee is our promise: if we don't find any issues in your contract, you pay nothing. If your contract analysis comes back "all green" (no yellow or red flags), your credit is automatically refunded. This ensures you only pay when we provide value.`
  },
  {
    id: '5',
    category: 'Pricing & Billing',
    question: 'Do unused credits expire?',
    answer: `No! Credits never expire. Whether you purchase a subscription plan or credit packs, your unused credits roll over indefinitely. This is perfect for people who review contracts sporadically.`
  },
  {
    id: '6',
    category: 'Pricing & Billing',
    question: 'Can I cancel my subscription anytime?',
    answer: `Yes, you can cancel your subscription at any time from your account settings. If you cancel, you'll continue to have access until the end of your billing period, and any unused credits remain in your account.`
  },
  {
    id: '7',
    category: 'Privacy & Security',
    question: 'Is my contract data secure?',
    answer: `Absolutely. We use bank-level 256-bit encryption for all data transmission and storage. Your contracts are processed in isolated, secure environments and are automatically deleted after processing. We never share your data with third parties and never train our AI on your contracts.`
  },
  {
    id: '8',
    category: 'Privacy & Security',
    question: 'Who can see my uploaded contracts?',
    answer: `Only you can see your uploaded contracts and analysis reports. Our team cannot access your documents unless you explicitly grant permission for support purposes. If you use the share feature, only people with the unique share link (and password, if set) can view the report.`
  },
  {
    id: '9',
    category: 'Privacy & Security',
    question: 'Do you train your AI on my contracts?',
    answer: `No, never. Your contracts are processed in isolated sessions and are never used to train or improve our AI models. Your private contracts remain completely confidential and are deleted after processing.`
  },
  {
    id: '10',
    category: 'Features',
    question: 'What are contract riders and how do they work?',
    answer: `Contract riders are amendments or additions you can propose to modify unfavorable terms. When our analysis identifies issues, Pro plan users can generate customized rider language that addresses the specific problem. These are drafted in legally appropriate language.`
  },
  {
    id: '11',
    category: 'Features',
    question: 'What are negotiation scripts?',
    answer: `Negotiation scripts are email templates that help you communicate about contract issues professionally. You can choose different tones (friendly, firm, or final ask) depending on your relationship and negotiation stage.`
  },
  {
    id: '12',
    category: 'Technical',
    question: 'What file formats do you support?',
    answer: `We support PDF and DOCX files up to 20MB and 80 pages. We use advanced OCR to process scanned documents. Make sure your file is readable and not password-protected.`
  },
  {
    id: '13',
    category: 'Technical',
    question: 'Why does analysis take 90 seconds?',
    answer: `Our 90-second processing time includes: document upload, OCR processing (if needed), text extraction, AI analysis across multiple models, cross-referencing with legal databases, and generating your report. We prioritize thoroughness and accuracy.`
  },
  {
    id: '14',
    category: 'Legal',
    question: 'Is CleverTerm a replacement for a lawyer?',
    answer: `No. CleverTerm provides educational information and risk assessment, not legal advice. We help you understand your contract and identify potential issues, but we cannot provide legal representation or specific legal recommendations. For high-value contracts, always consult with a qualified attorney.`
  }
];

const categories = ['All', 'Getting Started', 'Pricing & Billing', 'Privacy & Security', 'Features', 'Technical', 'Legal'];

export default function FAQPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = searchTerm === '' ||
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-semibold tracking-tight text-black">
              CleverTerm
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/pricing" className="text-sm text-black/60 hover:text-black transition-colors">
                Pricing
              </Link>
              <Link href="/auth/signin" className="btn-primary btn-sm">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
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

        {/* Page Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-black mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-black/50">
            Everything you need to know about using CleverTerm
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-black/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search for answers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:outline-none focus:border-black/30"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-black text-white'
                  : 'bg-black/5 text-black/70 hover:bg-black/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Items */}
        <div className="space-y-3">
          {filteredFAQs.length === 0 ? (
            <div className="p-8 border border-black/10 rounded-xl text-center">
              <p className="text-black/50">No questions found matching your search.</p>
              <p className="text-sm text-black/30 mt-2">Try different keywords or browse all categories.</p>
            </div>
          ) : (
            filteredFAQs.map(item => (
              <div key={item.id} className="border border-black/10 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleExpanded(item.id)}
                  className="w-full px-6 py-4 text-left hover:bg-black/[0.02] transition-colors flex items-start justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="mb-1">
                      <span className="text-xs font-medium text-black/50 bg-black/5 px-2 py-1 rounded">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="font-medium text-black">{item.question}</h3>
                  </div>
                  <svg
                    className={`w-5 h-5 text-black/30 flex-shrink-0 mt-1 transition-transform ${expandedItems.has(item.id) ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {expandedItems.has(item.id) && (
                  <div className="px-6 pb-4 border-t border-black/5">
                    <p className="text-black/60 mt-4 whitespace-pre-line text-sm leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Contact Support */}
        <div className="mt-12 p-8 border border-black/10 rounded-2xl bg-black/[0.02] text-center">
          <h2 className="text-xl font-semibold text-black mb-2">
            Still have questions?
          </h2>
          <p className="text-black/50 mb-6">
            Our support team is here to help you get the most out of CleverTerm
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="mailto:hello@cleverterm.com"
              className="btn-primary"
            >
              Email Support
            </a>
            <Link href="/trust-safety" className="btn-secondary">
              Trust & Safety
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 mt-16">
        <div className="max-w-4xl mx-auto px-6">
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
