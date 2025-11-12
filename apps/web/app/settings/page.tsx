'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  CreditCard,
  Shield,
  Bell,
  Key,
  FileText,
  Download,
  Trash2,
  Save,
  Check,
  X,
  AlertCircle,
  Mail,
  Globe,
  Package
} from 'lucide-react';
import { Button, Card } from '@lumdeal/ui';

type TabType = 'profile' | 'billing' | 'privacy' | 'notifications';

interface UserSettings {
  profile: {
    name: string;
    email: string;
    company?: string;
    role?: string;
    persona: 'employee' | 'contractor' | 'creative' | 'business';
  };
  billing: {
    plan: 'starter' | 'builder' | 'pro';
    credits: number;
    nextBillingDate: string;
    paymentMethod?: string;
  };
  privacy: {
    deleteAfterProcessing: boolean;
    allowAnalytics: boolean;
    shareAnonymousData: boolean;
  };
  notifications: {
    emailReports: boolean;
    marketingEmails: boolean;
    productUpdates: boolean;
    securityAlerts: boolean;
  };
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    profile: {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'TechCorp',
      role: 'Software Engineer',
      persona: 'employee'
    },
    billing: {
      plan: 'builder',
      credits: 2,
      nextBillingDate: '2024-02-15',
      paymentMethod: '•••• 4242'
    },
    privacy: {
      deleteAfterProcessing: true,
      allowAnalytics: true,
      shareAnonymousData: false
    },
    notifications: {
      emailReports: true,
      marketingEmails: false,
      productUpdates: true,
      securityAlerts: true
    }
  });

  const tabs = [
    { id: 'profile' as TabType, label: 'Profile', icon: User },
    { id: 'billing' as TabType, label: 'Billing & Credits', icon: CreditCard },
    { id: 'privacy' as TabType, label: 'Privacy & Security', icon: Shield },
    { id: 'notifications' as TabType, label: 'Notifications', icon: Bell }
  ];

  const handleSave = () => {
    // Simulate saving
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const renderProfileTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={settings.profile.name}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, name: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={settings.profile.email}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, email: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company (Optional)
            </label>
            <input
              type="text"
              value={settings.profile.company}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, company: e.target.value }
              })}
              placeholder="Your company name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role (Optional)
            </label>
            <input
              type="text"
              value={settings.profile.role}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, role: e.target.value }
              })}
              placeholder="Your job title"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Persona
            </label>
            <select
              value={settings.profile.persona}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, persona: e.target.value as UserSettings['profile']['persona'] }
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              <option value="employee">Employee</option>
              <option value="contractor">Contractor/Freelancer</option>
              <option value="creative">Actor/Creative</option>
              <option value="business">Business Owner</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              This helps us tailor contract analysis to your needs
            </p>
          </div>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-ink mb-4">Account Actions</h3>
        <div className="space-y-3">
          <Button variant="secondary" className="flex items-center gap-2">
            <Key className="w-4 h-4" />
            Change Password
          </Button>
          <Button variant="secondary" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export My Data
          </Button>
          <Button
            variant="secondary"
            className="flex items-center gap-2 text-red-600 border-red-300 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </div>
      </div>
    </div>
  );

  const renderBillingTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Current Plan</h3>
        <Card className="p-6 bg-gradient-to-br from-cyan-50 to-emerald-50 border-cyan-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-cyan-600" />
                <span className="text-xl font-semibold text-ink capitalize">
                  {settings.billing.plan} Plan
                </span>
              </div>
              <p className="text-gray-600 mt-1">
                Next billing date: {new Date(settings.billing.nextBillingDate).toLocaleDateString()}
              </p>
            </div>
            <Button variant="primary" size="sm">
              Upgrade Plan
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-cyan-200">
            <div>
              <p className="text-sm text-gray-600">Credits Remaining</p>
              <p className="text-2xl font-bold text-ink">{settings.billing.credits}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Monthly Price</p>
              <p className="text-2xl font-bold text-ink">
                ${settings.billing.plan === 'starter' ? '29' : settings.billing.plan === 'builder' ? '59' : '149'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Payment Method</h3>
        <Card className="p-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-gray-500" />
              <div>
                <p className="font-medium text-ink">Visa ending in {settings.billing.paymentMethod}</p>
                <p className="text-sm text-gray-500">Expires 02/26</p>
              </div>
            </div>
            <Button variant="secondary" size="sm">
              Update
            </Button>
          </div>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Credit Packs</h3>
        <p className="text-gray-600 mb-4">
          Need more credits? Purchase additional credit packs that never expire.
        </p>
        <div className="grid grid-cols-2 gap-4">
          {[
            { credits: 5, price: 149, perCredit: 29.80 },
            { credits: 10, price: 249, perCredit: 24.90 }
          ].map(pack => (
            <Card key={pack.credits} className="p-4">
              <div className="text-center">
                <div className="text-xl font-bold text-ink">{pack.credits} Credits</div>
                <div className="text-gray-600">${pack.price}</div>
                <div className="text-xs text-gray-500 mb-3">${pack.perCredit} per contract</div>
                <Button variant="secondary" size="sm" className="w-full">
                  Purchase
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Billing History</h3>
        <div className="space-y-2">
          {[
            { date: '2024-01-15', amount: 59, description: 'Builder Plan - Monthly', status: 'paid' },
            { date: '2023-12-15', amount: 59, description: 'Builder Plan - Monthly', status: 'paid' },
            { date: '2023-11-15', amount: 149, description: '5 Credit Pack', status: 'paid' }
          ].map((invoice, index) => (
            <Card key={index} className="p-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <FileText className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium text-ink">{invoice.description}</p>
                    <p className="text-xs text-gray-500">{invoice.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">${invoice.amount}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {invoice.status}
                  </span>
                  <button className="text-cyan-600 hover:text-cyan-700 text-sm">
                    Download
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Data Privacy</h3>
        <div className="space-y-4">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.privacy.deleteAfterProcessing}
              onChange={(e) => setSettings({
                ...settings,
                privacy: { ...settings.privacy, deleteAfterProcessing: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Auto-delete documents after processing
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Your uploaded documents will be permanently deleted from our servers immediately after analysis
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.privacy.allowAnalytics}
              onChange={(e) => setSettings({
                ...settings,
                privacy: { ...settings.privacy, allowAnalytics: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Allow usage analytics
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Help us improve Lumdeal by sharing anonymous usage data
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.privacy.shareAnonymousData}
              onChange={(e) => setSettings({
                ...settings,
                privacy: { ...settings.privacy, shareAnonymousData: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Contribute to anonymous industry insights
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Your anonymized contract patterns help others understand what's typical
              </p>
            </div>
          </label>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-ink mb-4">Security</h3>
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-green-900">Your data is secure</p>
              <ul className="text-sm text-green-800 mt-2 space-y-1">
                <li>• Bank-level 256-bit encryption</li>
                <li>• SOC 2 Type II compliant</li>
                <li>• GDPR and CCPA compliant</li>
                <li>• No AI training on your data</li>
              </ul>
            </div>
          </div>
        </Card>

        <div className="mt-4 space-y-3">
          <Button variant="secondary" className="flex items-center gap-2">
            <Key className="w-4 h-4" />
            Enable Two-Factor Authentication
          </Button>
          <Button variant="secondary" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Manage API Keys
          </Button>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-ink mb-4">Data Portability</h3>
        <p className="text-gray-600 mb-4">
          You own your data. Export or delete it anytime.
        </p>
        <div className="space-y-3">
          <Button variant="secondary" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export All My Data (JSON)
          </Button>
          <Button variant="secondary" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Export Reports (PDF)
          </Button>
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink mb-4">Email Preferences</h3>
        <div className="space-y-4">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.notifications.emailReports}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, emailReports: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Email me completed reports
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Receive a copy of your analysis via email when processing is complete
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.notifications.productUpdates}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, productUpdates: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Product updates and features
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Learn about new features and improvements to Lumdeal
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.notifications.securityAlerts}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, securityAlerts: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Security alerts
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Important notifications about your account security
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={settings.notifications.marketingEmails}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, marketingEmails: e.target.checked }
              })}
              className="mt-1 w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Tips and best practices
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Occasional emails with contract negotiation tips and industry insights
              </p>
            </div>
          </label>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-ink mb-4">Notification Frequency</h3>
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-blue-800">
                We respect your inbox. You'll only receive emails you've opted into,
                and you can unsubscribe anytime.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileTab();
      case 'billing':
        return renderBillingTab();
      case 'privacy':
        return renderPrivacyTab();
      case 'notifications':
        return renderNotificationsTab();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-headline font-bold text-ink mb-3">
            Account Settings
          </h1>
          <p className="text-gray-600">
            Manage your profile, billing, privacy, and notification preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-cyan-50 to-emerald-50 text-cyan-700 border-l-4 border-cyan-500'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="p-6">
              {renderTabContent()}

              {/* Save Button */}
              <div className="mt-8 pt-6 border-t flex items-center justify-between">
                {saved ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <Check className="w-5 h-5" />
                    <span className="font-medium">Settings saved successfully!</span>
                  </div>
                ) : (
                  <div />
                )}
                <Button
                  variant="primary"
                  onClick={handleSave}
                  className="flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}