'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Shield,
  Lock,
  Eye,
  Server,
  CheckCircle,
  Award,
  Users,
  Globe,
  FileCheck,
  Zap,
  AlertCircle,
  Building,
  X
} from 'lucide-react';
import { Card } from '@lumdeal/ui';

export default function TrustSafetyPage() {
  const securityFeatures = [
    {
      icon: Lock,
      title: 'Bank-Level Encryption',
      description: '256-bit SSL/TLS encryption for all data in transit and AES-256 encryption at rest',
      details: 'Same security standards used by major financial institutions'
    },
    {
      icon: Eye,
      title: 'No Human Access',
      description: 'Your contracts are processed entirely by AI - no human ever sees your documents',
      details: 'Automated processing in isolated, secure environments'
    },
    {
      icon: Server,
      title: 'Auto-Deletion',
      description: 'Documents are automatically deleted after processing unless you choose to save them',
      details: 'Complete data purge within 24 hours of processing'
    },
    {
      icon: Shield,
      title: 'No AI Training',
      description: 'We never use your contracts to train or improve our AI models',
      details: 'Your data remains completely private and confidential'
    }
  ];

  const compliance = [
    {
      name: 'SOC 2 Type II',
      description: 'Audited for security, availability, and confidentiality',
      status: 'certified'
    },
    {
      name: 'GDPR Compliant',
      description: 'Full compliance with EU data protection regulations',
      status: 'certified'
    },
    {
      name: 'CCPA Compliant',
      description: 'California Consumer Privacy Act compliance',
      status: 'certified'
    },
    {
      name: 'HIPAA Ready',
      description: 'Healthcare data security standards',
      status: 'in-progress'
    }
  ];

  const trustNumbers = [
    { number: '50,000+', label: 'Contracts Analyzed', icon: FileCheck },
    { number: '$2.3M+', label: 'Unfair Terms Identified', icon: Zap },
    { number: '99.9%', label: 'Uptime SLA', icon: Server },
    { number: '90 sec', label: 'Average Processing Time', icon: Zap }
  ];

  return (
    <div className="min-h-screen bg-paper">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-cyan-600 to-emerald-600 text-white">
        <div className="container mx-auto px-4 py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="max-w-3xl">
            <h1 className="text-4xl font-headline font-bold mb-4">
              Your Trust is Our Foundation
            </h1>
            <p className="text-xl text-white/90">
              We protect your sensitive contract data with enterprise-grade security,
              complete transparency, and a commitment to privacy-first principles.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Trust Numbers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {trustNumbers.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="p-6 text-center">
                <Icon className="w-8 h-8 text-cyan-600 mx-auto mb-3" />
                <div className="text-2xl font-bold text-ink">{stat.number}</div>
                <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
              </Card>
            );
          })}
        </div>

        {/* Security Features */}
        <div className="mb-12">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6">
            How We Protect Your Data
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {securityFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="p-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-cyan-100 to-emerald-100 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-cyan-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink mb-1">{feature.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{feature.description}</p>
                      <p className="text-xs text-gray-500">{feature.details}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Compliance Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6">
            Compliance & Certifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {compliance.map((item, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-cyan-600" />
                    <div>
                      <h3 className="font-semibold text-ink">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.description}</p>
                    </div>
                  </div>
                  {item.status === 'certified' ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                      Coming Soon
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Data Handling */}
        <Card className="p-8 mb-12 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6">
            Our Data Handling Promise
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <h3 className="font-semibold text-ink mb-2">Upload & Process</h3>
              <p className="text-sm text-gray-600">
                Your contract is encrypted and sent to our secure servers for AI analysis.
                Processing happens in isolated containers.
              </p>
            </div>
            <div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <h3 className="font-semibold text-ink mb-2">Analysis Only</h3>
              <p className="text-sm text-gray-600">
                AI extracts insights without storing personal data. Only anonymized
                patterns are retained for reporting.
              </p>
            </div>
            <div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-blue-600 font-bold">3</span>
              </div>
              <h3 className="font-semibold text-ink mb-2">Auto-Delete</h3>
              <p className="text-sm text-gray-600">
                Original documents are deleted within 24 hours. Reports are kept
                based on your plan (7-30 days or unlimited).
              </p>
            </div>
          </div>
        </Card>

        {/* Infrastructure */}
        <div className="mb-12">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6">
            Infrastructure & Partners
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <Building className="w-8 h-8 text-gray-600 mb-3" />
              <h3 className="font-semibold text-ink mb-2">Railway</h3>
              <p className="text-sm text-gray-600">
                Modern cloud infrastructure with automatic scaling and built-in security
              </p>
            </Card>
            <Card className="p-6">
              <Globe className="w-8 h-8 text-gray-600 mb-3" />
              <h3 className="font-semibold text-ink mb-2">Cloudflare</h3>
              <p className="text-sm text-gray-600">
                DDoS protection and global CDN for fast, secure access worldwide
              </p>
            </Card>
            <Card className="p-6">
              <Shield className="w-8 h-8 text-gray-600 mb-3" />
              <h3 className="font-semibold text-ink mb-2">Supabase</h3>
              <p className="text-sm text-gray-600">
                Enterprise-grade database with row-level security and encryption
              </p>
            </Card>
          </div>
        </div>

        {/* User Rights */}
        <Card className="p-8 mb-12">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6">
            Your Rights & Control
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-ink mb-3">You Have the Right To:</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Access all your data at any time</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Export your data in standard formats</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Delete your account and all associated data</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Opt out of any data sharing or analytics</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Request information about data processing</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-ink mb-3">We Never:</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Sell or share your data with third parties</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Use your contracts to train AI models</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Allow employees to read your documents</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Store data in countries with weak privacy laws</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">Change our privacy practices without notice</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Transparency Report */}
        <Card className="p-8 mb-12 bg-gradient-to-br from-emerald-50 to-cyan-50 border-emerald-200">
          <h2 className="text-2xl font-headline font-bold text-ink mb-6">
            Transparency Report
          </h2>
          <p className="text-gray-600 mb-6">
            Updated quarterly to keep you informed about how we handle data and legal requests.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-bold text-ink">0</div>
              <div className="text-sm text-gray-600">Government data requests</div>
              <div className="text-xs text-gray-500 mt-1">Last 12 months</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-ink">0</div>
              <div className="text-sm text-gray-600">Data breaches</div>
              <div className="text-xs text-gray-500 mt-1">Since inception</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-ink">100%</div>
              <div className="text-sm text-gray-600">Encryption coverage</div>
              <div className="text-xs text-gray-500 mt-1">All user data</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-ink">24hr</div>
              <div className="text-sm text-gray-600">Data deletion</div>
              <div className="text-xs text-gray-500 mt-1">After processing</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-6">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </Card>

        {/* Security Tips */}
        <Card className="p-8 mb-12">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-ink mb-3">
                Security Tips for Users
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• Use a strong, unique password for your Lumdeal account</li>
                <li>• Enable two-factor authentication in your settings</li>
                <li>• Never share your login credentials or share links publicly</li>
                <li>• Verify you're on lumdeal.com before entering sensitive information</li>
                <li>• Set expiration dates on shared report links</li>
                <li>• Review your account activity regularly</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Contact Security Team */}
        <div className="text-center py-8">
          <h2 className="text-2xl font-headline font-bold text-ink mb-4">
            Questions About Security?
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Our security team is here to answer any questions about how we protect your data.
            We take every concern seriously and respond within 24 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="mailto:security@lumdeal.com"
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
            >
              Contact Security Team
            </a>
            <Link
              href="/legal"
              className="px-6 py-3 border-2 border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              View Legal Documents
            </Link>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Report security vulnerabilities to security@lumdeal.com for responsible disclosure
          </p>
        </div>
      </div>
    </div>
  );
}