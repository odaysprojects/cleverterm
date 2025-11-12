'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  X,
  Zap,
  Shield,
  ArrowLeft,
  CreditCard,
  HelpCircle,
  Sparkles,
  TrendingUp,
  Users
} from 'lucide-react';
import { Button, Card } from '@lumdeal/ui';

interface PricingTier {
  id: string;
  name: string;
  price: number;
  annualPrice: number;
  credits: number;
  description: string;
  features: string[];
  notIncluded?: string[];
  recommended?: boolean;
  badge?: string;
}

const pricingTiers: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    annualPrice: 290,
    credits: 1,
    description: 'Perfect for one-off contract reviews',
    features: [
      '1 contract analysis',
      '90-second processing',
      'Green Guarantee',
      'Full report with recommendations',
      'Export to PDF',
      '7-day report access',
      'Email support'
    ],
    notIncluded: [
      'Lawyer directory access',
      'Negotiation scripts',
      'Contract riders'
    ]
  },
  {
    id: 'builder',
    name: 'Builder',
    price: 59,
    annualPrice: 590,
    credits: 3,
    description: 'Great for job seekers and freelancers',
    features: [
      '3 contract analyses',
      '90-second processing',
      'Green Guarantee',
      'Full reports with recommendations',
      'Export to PDF',
      'Share reports with link',
      '30-day report access',
      'Lawyer directory access',
      'Basic negotiation scripts',
      'Priority email support'
    ],
    recommended: true,
    badge: 'MOST POPULAR'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 149,
    annualPrice: 1490,
    credits: 10,
    description: 'For professionals who review contracts regularly',
    features: [
      '10 contract analyses',
      '90-second processing',
      'Green Guarantee',
      'Full reports with recommendations',
      'Export to PDF & Word',
      'Share reports with link',
      'Unlimited report access',
      'Lawyer directory access',
      'Advanced negotiation scripts',
      'Custom contract riders',
      'Contract comparison tool',
      'Priority support & onboarding',
      'Early access to new features'
    ],
    badge: 'BEST VALUE'
  }
];

const creditPacks = [
  { credits: 1, price: 39, perCredit: 39 },
  { credits: 5, price: 149, perCredit: 29.80, savings: 20 },
  { credits: 10, price: 249, perCredit: 24.90, savings: 36 },
  { credits: 20, price: 449, perCredit: 22.45, savings: 42 }
];

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');

  return (
    <div className="min-h-screen bg-paper">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="text-center">
            <h1 className="text-4xl font-headline font-bold text-ink mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Protect yourself from bad contracts. Our AI analyzes your documents in 90 seconds
              and only charges if we find issues.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-2">
              <span className={billingPeriod === 'monthly' ? 'text-ink font-medium' : 'text-gray-500'}>
                Monthly
              </span>
              <button
                onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'annual' : 'monthly')}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-transform ${
                    billingPeriod === 'annual' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={billingPeriod === 'annual' ? 'text-ink font-medium' : 'text-gray-500'}>
                Annual
                <span className="ml-2 text-emerald-600 text-sm font-medium">Save 15%</span>
              </span>
            </div>
          </div>
        </div>

        {/* Green Guarantee Banner */}
        <div className="mb-12 p-6 bg-gradient-to-r from-emerald-50 to-cyan-50 border-2 border-emerald-200 rounded-lg">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-start gap-3">
              <Shield className="w-8 h-8 text-emerald-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-emerald-900">
                  🛡️ Green Guarantee
                </h3>
                <p className="text-emerald-800 mt-1">
                  If we don't find any issues in your contract, you pay nothing. Zero risk to try.
                </p>
                <p className="text-sm text-emerald-700 mt-2">
                  Applies to all plans • No questions asked • Instant refund
                </p>
              </div>
            </div>
            <Link
              href="/trust-safety"
              className="text-emerald-600 hover:text-emerald-700 font-medium text-sm whitespace-nowrap"
            >
              Learn more →
            </Link>
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {pricingTiers.map((tier) => (
            <Card
              key={tier.id}
              className={`relative p-6 ${
                tier.recommended
                  ? 'border-2 border-cyan-500 shadow-xl'
                  : 'border border-gray-200'
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white text-xs font-bold rounded-full">
                    {tier.badge}
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-ink mb-2">{tier.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{tier.description}</p>

                <div className="flex items-end justify-center gap-1 mb-2">
                  <span className="text-4xl font-bold text-ink">
                    ${billingPeriod === 'monthly' ? tier.price : Math.round(tier.annualPrice / 12)}
                  </span>
                  <span className="text-gray-500 mb-1">/month</span>
                </div>

                {billingPeriod === 'annual' && (
                  <p className="text-sm text-gray-500">
                    ${tier.annualPrice} billed annually
                  </p>
                )}

                <p className="text-cyan-600 font-medium mt-2">
                  {tier.credits} {tier.credits === 1 ? 'Contract' : 'Contracts'} Included
                </p>
              </div>

              <Button
                variant={tier.recommended ? 'primary' : 'secondary'}
                className="w-full mb-6"
                onClick={() => window.location.href = '/auth/signin'}
              >
                Get Started
              </Button>

              <div className="space-y-3">
                {tier.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}

                {tier.notIncluded && tier.notIncluded.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2 opacity-60">
                    <X className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-500 line-through">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Credit Packs Section */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-headline font-bold text-ink mb-3">
              Need More Contracts? Buy Credit Packs
            </h2>
            <p className="text-gray-600">
              Perfect for teams or one-time bulk purchases. Credits never expire.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {creditPacks.map((pack) => (
              <Card key={pack.credits} className="p-4 hover:shadow-md transition-shadow">
                <div className="text-center">
                  {pack.savings && (
                    <div className="mb-2">
                      <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                        Save {pack.savings}%
                      </span>
                    </div>
                  )}
                  <div className="text-2xl font-bold text-ink mb-1">
                    {pack.credits} {pack.credits === 1 ? 'Credit' : 'Credits'}
                  </div>
                  <div className="text-gray-600 mb-2">${pack.price}</div>
                  <div className="text-sm text-gray-500">
                    ${pack.perCredit} per contract
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4 w-full"
                    onClick={() => window.location.href = '/auth/signin'}
                  >
                    Buy Pack
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Founder Pass Section */}
        <div className="mb-16 p-8 bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg text-white">
          <div className="max-w-3xl mx-auto text-center">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
            <h2 className="text-3xl font-headline font-bold mb-4">
              🎯 Founder Pass - Limited Time
            </h2>
            <p className="text-lg mb-6 text-purple-100">
              Join the first 1,000 users and lock in lifetime pricing
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
                <div className="font-semibold mb-1">50% Off Forever</div>
                <div className="text-sm text-purple-200">Lock in discounted pricing for life</div>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                <Zap className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
                <div className="font-semibold mb-1">Early Access</div>
                <div className="text-sm text-purple-200">Try new features before anyone else</div>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                <Users className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
                <div className="font-semibold mb-1">Direct Feedback</div>
                <div className="text-sm text-purple-200">Shape the product with your input</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="primary"
                className="bg-white text-purple-900 hover:bg-gray-100"
                onClick={() => window.location.href = '/auth/signin?founder=true'}
              >
                Claim Founder Pass - $149 (Lifetime)
              </Button>
            </div>

            <p className="text-sm text-purple-200 mt-4">
              Only 423 spots remaining • No subscription required
            </p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6 text-center">
            Common Questions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card className="p-6">
              <div className="flex gap-3">
                <HelpCircle className="w-5 h-5 text-cyan-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-ink mb-2">
                    What happens if no issues are found?
                  </h3>
                  <p className="text-sm text-gray-600">
                    Our Green Guarantee means you pay nothing if we don't find any issues.
                    You'll receive a summary confirming your contract is clean, and your credit
                    or payment will be automatically refunded.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex gap-3">
                <CreditCard className="w-5 h-5 text-cyan-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-ink mb-2">
                    Do credits expire?
                  </h3>
                  <p className="text-sm text-gray-600">
                    No! Credits never expire. Buy them when you need them and use them
                    whenever you have a contract to review. Perfect for sporadic contract reviews.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex gap-3">
                <Shield className="w-5 h-5 text-cyan-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-ink mb-2">
                    How secure is my data?
                  </h3>
                  <p className="text-sm text-gray-600">
                    We use bank-level encryption and automatically delete documents after
                    processing. We never train AI on your data and comply with GDPR and CCPA.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex gap-3">
                <Zap className="w-5 h-5 text-cyan-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-ink mb-2">
                    How fast is the analysis?
                  </h3>
                  <p className="text-sm text-gray-600">
                    Most contracts are analyzed in under 90 seconds. Larger documents
                    (50+ pages) may take up to 3 minutes. You'll see a real-time progress indicator.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Link
              href="/faq"
              className="text-cyan-600 hover:text-cyan-700 font-medium"
            >
              View all FAQs →
            </Link>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center py-12 px-6 bg-gradient-to-br from-cyan-50 to-emerald-50 border-2 border-cyan-200 rounded-lg">
          <h2 className="text-3xl font-headline font-bold text-ink mb-4">
            Ready to Review Your Contract?
          </h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands who've avoided bad deals. Our AI has analyzed over $2.3M in contracts
            and saved users an average of $8,400 in unfair terms.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signin"
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all inline-flex items-center gap-2"
            >
              <Zap className="w-5 h-5" />
              Start Free with Green Guarantee
            </Link>
            <Link
              href="/sample"
              className="px-8 py-3 border-2 border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              View Sample Report
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}