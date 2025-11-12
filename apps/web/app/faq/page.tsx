'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Search,
  Shield,
  Zap,
  CreditCard,
  FileText,
  Lock,
  HelpCircle,
  MessageCircle,
  Mail
} from 'lucide-react';
import { Card } from '@lumdeal/ui';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // Getting Started
  {
    id: '1',
    category: 'Getting Started',
    question: 'What is Lumdeal and how does it work?',
    answer: `Lumdeal is an AI-powered contract analysis tool that helps you understand the risks and opportunities in your contracts. Simply upload a PDF of your contract, select your persona (employee, contractor, creative, etc.), and within 90 seconds, you'll receive a comprehensive report highlighting potential issues, explaining what they mean, and providing negotiation recommendations. Our AI is trained on millions of contracts and understands industry standards across different jurisdictions.`
  },
  {
    id: '2',
    category: 'Getting Started',
    question: 'What types of contracts can Lumdeal analyze?',
    answer: `Lumdeal can analyze most business and employment contracts including: employment agreements, contractor/freelance agreements, NDAs, service agreements, licensing agreements, talent/entertainment contracts, partnership agreements, vendor contracts, and more. The system works best with standard business contracts in English. We currently support PDF files up to 50MB.`
  },
  {
    id: '3',
    category: 'Getting Started',
    question: 'How accurate is the analysis?',
    answer: `Our AI achieves over 95% accuracy in identifying standard contract issues and clauses. We use GPT-4 combined with specialized legal language models trained on millions of contracts. However, Lumdeal provides educational information, not legal advice. For complex or high-stakes contracts, we always recommend consulting with a qualified attorney. Our lawyer directory can help you find appropriate legal counsel.`
  },

  // Pricing & Billing
  {
    id: '4',
    category: 'Pricing & Billing',
    question: 'What is the Green Guarantee?',
    answer: `The Green Guarantee is our promise to you: if we don't find any issues in your contract, you pay nothing. This applies to all plans and credit purchases. If your contract analysis comes back "all green" (no yellow or red flags), your credit is automatically refunded or not consumed. This ensures you only pay when we provide value by identifying potential issues or areas for negotiation.`
  },
  {
    id: '5',
    category: 'Pricing & Billing',
    question: 'Do unused credits expire?',
    answer: `No! Credits never expire. Whether you purchase a subscription plan or credit packs, your unused credits roll over indefinitely. This is perfect for people who review contracts sporadically. You can buy credits when you need them and use them whenever you have a contract to analyze.`
  },
  {
    id: '6',
    category: 'Pricing & Billing',
    question: 'Can I cancel my subscription anytime?',
    answer: `Yes, you can cancel your subscription at any time from your account settings. If you cancel, you'll continue to have access until the end of your billing period, and any unused credits remain in your account. You can reactivate your subscription later and your credits will still be there. There are no cancellation fees or penalties.`
  },
  {
    id: '7',
    category: 'Pricing & Billing',
    question: 'What\'s the difference between plans?',
    answer: `Our three plans differ mainly in the number of included credits and features:\n\n• Starter ($29): 1 credit, basic features, 7-day report access\n• Builder ($59): 3 credits, lawyer directory, negotiation scripts, 30-day report access\n• Pro ($149): 10 credits, all features, contract riders, comparison tool, unlimited report access\n\nAll plans include our 90-second analysis and Green Guarantee. Choose based on how many contracts you review monthly.`
  },

  // Privacy & Security
  {
    id: '8',
    category: 'Privacy & Security',
    question: 'Is my contract data secure?',
    answer: `Absolutely. We use bank-level 256-bit encryption for all data transmission and storage. Your contracts are processed in isolated, secure environments and are automatically deleted after processing (unless you choose to save them). We are SOC 2 Type II compliant and follow GDPR and CCPA regulations. We never share your data with third parties and never train our AI on your contracts.`
  },
  {
    id: '9',
    category: 'Privacy & Security',
    question: 'Who can see my uploaded contracts?',
    answer: `Only you can see your uploaded contracts and analysis reports. Our team cannot access your documents unless you explicitly grant permission for support purposes. If you use the share feature, only people with the unique share link (and password, if set) can view the report. The original contract document is never shared - only the analysis report.`
  },
  {
    id: '10',
    category: 'Privacy & Security',
    question: 'Do you train your AI on my contracts?',
    answer: `No, never. Your contracts are processed in isolated sessions and are never used to train or improve our AI models. We take your privacy seriously. Our AI is pre-trained on publicly available contracts and legal documents. Your private contracts remain completely confidential and are deleted after processing.`
  },

  // Features
  {
    id: '11',
    category: 'Features',
    question: 'What are contract riders and how do they work?',
    answer: `Contract riders are amendments or additions you can propose to modify unfavorable terms. When our analysis identifies issues, Pro plan users can generate customized rider language that addresses the specific problem. These are drafted in legally appropriate language that you can send to the other party. The riders include explanations of why the changes are reasonable and standard in the industry.`
  },
  {
    id: '12',
    category: 'Features',
    question: 'What are negotiation scripts?',
    answer: `Negotiation scripts are email templates that help you communicate about contract issues professionally. Available in Builder and Pro plans, you can choose different tones (friendly, firm, or final ask) depending on your relationship and negotiation stage. Scripts are customized to your specific contract issues and include talking points backed by industry standards.`
  },
  {
    id: '13',
    category: 'Features',
    question: 'How does the lawyer directory work?',
    answer: `Our lawyer directory (available in Builder and Pro plans) connects you with legal professionals in your jurisdiction. We list bar associations, legal aid organizations, and lawyer referral services. Many offer free or low-cost consultations. We don't take referral fees - these are public resources to help you find appropriate legal counsel when needed. You can filter by location, specialty, and cost.`
  },
  {
    id: '14',
    category: 'Features',
    question: 'Can I share reports with others?',
    answer: `Yes! Builder and Pro plans include report sharing. You can generate secure share links with optional password protection and expiration dates. Recipients can view the analysis (not the original document) without needing an account. This is perfect for sharing with lawyers, partners, or advisors. You control who can access and for how long.`
  },

  // Technical
  {
    id: '15',
    category: 'Technical',
    question: 'What file formats do you support?',
    answer: `Currently, we support PDF files up to 50MB. This covers most contracts, whether scanned or digitally created. We use advanced OCR (Optical Character Recognition) to process scanned documents. Make sure your PDF is readable and not password-protected. We're working on supporting DOC/DOCX files in the future.`
  },
  {
    id: '16',
    category: 'Technical',
    question: 'Why does analysis take 90 seconds?',
    answer: `Our 90-second processing time includes multiple steps: document upload, OCR processing (if needed), text extraction, AI analysis across multiple models, cross-referencing with legal databases, generating explanations and recommendations, and creating your report. While we could be faster with simpler analysis, we prioritize thoroughness and accuracy over speed.`
  },
  {
    id: '17',
    category: 'Technical',
    question: 'What jurisdictions do you support?',
    answer: `We currently support contracts from all US states, Canadian provinces, UK, Australia, and New Zealand. Our AI understands jurisdiction-specific laws and regulations. For example, we know that non-compete clauses are generally unenforceable in California but may be valid in Texas. Select your jurisdiction during upload for the most accurate analysis.`
  },

  // Legal
  {
    id: '18',
    category: 'Legal',
    question: 'Is Lumdeal a replacement for a lawyer?',
    answer: `No. Lumdeal provides educational information and risk assessment, not legal advice. We help you understand your contract and identify potential issues, but we cannot provide legal representation, draft custom contracts, or give specific legal recommendations for your situation. For high-value or complex contracts, always consult with a qualified attorney. Our tool is best used for initial review and preparation before legal consultation.`
  },
  {
    id: '19',
    category: 'Legal',
    question: 'What if Lumdeal misses something important?',
    answer: `While our AI is highly accurate, no automated system is perfect. Our Terms of Service limit our liability to the amount you paid for the service. We recommend using Lumdeal as one tool in your decision-making process, not the only one. For critical contracts, combine our analysis with professional legal review. Our reports highlight areas for attorney focus, making legal consultations more efficient and cost-effective.`
  },

  // Account
  {
    id: '20',
    category: 'Account',
    question: 'Can I delete my account and data?',
    answer: `Yes, you have full control over your data. You can delete your account anytime from Settings. This permanently removes your account, all reports, and any stored data. Before deletion, you can export all your reports and data. We also offer automatic document deletion after processing if you prefer not to store anything. GDPR and CCPA rights are fully respected.`
  }
];

const categories = [
  { name: 'Getting Started', icon: HelpCircle },
  { name: 'Pricing & Billing', icon: CreditCard },
  { name: 'Privacy & Security', icon: Lock },
  { name: 'Features', icon: Zap },
  { name: 'Technical', icon: FileText },
  { name: 'Legal', icon: Shield },
  { name: 'Account', icon: MessageCircle }
];

export default function FAQPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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

    const matchesCategory = !selectedCategory || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-paper">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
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
            Frequently Asked Questions
          </h1>
          <p className="text-gray-600">
            Everything you need to know about using Lumdeal
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for answers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !selectedCategory
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Categories
          </button>
          {categories.map(cat => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
                  selectedCategory === cat.name
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredFAQs.length === 0 ? (
            <Card className="p-8 text-center">
              <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No questions found matching your search.</p>
              <p className="text-sm text-gray-400 mt-2">Try different keywords or browse all categories.</p>
            </Card>
          ) : (
            filteredFAQs.map(item => (
              <Card key={item.id} className="overflow-hidden">
                <button
                  onClick={() => toggleExpanded(item.id)}
                  className="w-full px-6 py-4 text-left hover:bg-gray-50 transition-colors flex items-start justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-cyan-600 bg-cyan-50 px-2 py-1 rounded">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="font-semibold text-ink">
                      {item.question}
                    </h3>
                  </div>
                  {expandedItems.has(item.id) ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                  )}
                </button>
                {expandedItems.has(item.id) && (
                  <div className="px-6 pb-4 border-t">
                    <p className="text-gray-600 mt-4 whitespace-pre-line">
                      {item.answer}
                    </p>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>

        {/* Contact Support */}
        <Card className="mt-12 p-6 bg-gradient-to-br from-cyan-50 to-emerald-50 border-cyan-200">
          <div className="text-center">
            <Mail className="w-12 h-12 text-cyan-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-ink mb-2">
              Still have questions?
            </h2>
            <p className="text-gray-600 mb-4">
              Our support team is here to help you get the most out of Lumdeal
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="mailto:support@lumdeal.com"
                className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
              >
                Email Support
              </a>
              <Link
                href="/trust-safety"
                className="px-6 py-2 border-2 border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Trust & Safety
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}