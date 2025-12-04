'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '../../lib/supabase/client';

type TabType = 'profile' | 'billing' | 'privacy' | 'notifications';

interface UserSettings {
  profile: {
    name: string;
    email: string;
    company?: string;
    role?: string;
    persona: 'employee' | 'contractor' | 'creative' | 'business';
    defaultJurisdiction?: string;
  };
  billing: {
    plan: 'beta';
    credits: number;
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

// Get API base URL
function getApiBaseUrl(): string {
  const rawBase = process.env.NEXT_PUBLIC_API_URL;
  if (!rawBase || rawBase.trim() === '') return 'http://localhost:4000';
  const trimmed = rawBase.trim();
  if (/^:?\d{2,5}$/.test(trimmed)) return `http://localhost:${trimmed.replace(/^:/, '')}`;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return 'http://localhost:4000';
  }
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = useMemo(() => (typeof window !== 'undefined' ? createClient() : null), []);
  const apiBase = useMemo(() => getApiBaseUrl(), []);

  const [settings, setSettings] = useState<UserSettings>({
    profile: {
      name: '',
      email: '',
      company: '',
      role: '',
      persona: 'employee',
      defaultJurisdiction: 'US-CA'
    },
    billing: {
      plan: 'beta',
      credits: 0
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

  // Fetch settings on mount
  const fetchSettings = useCallback(async () => {
    if (!supabase) return;

    try {
      setLoading(true);
      setError(null);

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        router.push('/auth/signin');
        return;
      }

      const response = await fetch(`${apiBase}/users/settings`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/auth/signin');
          return;
        }
        throw new Error('Failed to load settings');
      }

      const data = await response.json();

      // Map API response to local state
      setSettings({
        profile: {
          name: data.settings?.profile?.name || '',
          email: data.email || '',
          company: data.settings?.profile?.company || '',
          role: data.settings?.profile?.role || '',
          persona: mapPersonaFromApi(data.settings?.profile?.defaultPersona),
          defaultJurisdiction: data.settings?.profile?.defaultJurisdiction || 'US-CA'
        },
        billing: {
          plan: 'beta',
          credits: data.creditBalance || 0
        },
        privacy: {
          deleteAfterProcessing: data.settings?.privacy?.deleteAfterProcessing ?? true,
          allowAnalytics: data.settings?.privacy?.allowAnalytics ?? true,
          shareAnonymousData: data.settings?.privacy?.shareAnonymousData ?? false
        },
        notifications: {
          emailReports: data.settings?.notifications?.emailReports ?? true,
          marketingEmails: data.settings?.notifications?.marketingEmails ?? false,
          productUpdates: data.settings?.notifications?.productUpdates ?? true,
          securityAlerts: data.settings?.notifications?.securityAlerts ?? true
        }
      });
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, [supabase, apiBase, router]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Map persona from API format to local format
  function mapPersonaFromApi(persona?: string): 'employee' | 'contractor' | 'creative' | 'business' {
    switch (persona) {
      case 'EMPLOYEE': return 'employee';
      case 'CONTRACTOR': return 'contractor';
      case 'FREELANCER': return 'contractor';
      case 'ACTOR': return 'creative';
      default: return 'employee';
    }
  }

  // Map persona to API format
  function mapPersonaToApi(persona: string): string {
    switch (persona) {
      case 'employee': return 'EMPLOYEE';
      case 'contractor': return 'CONTRACTOR';
      case 'creative': return 'ACTOR';
      case 'business': return 'CONTRACTOR';
      default: return 'EMPLOYEE';
    }
  }

  const tabs = [
    { id: 'profile' as TabType, label: 'Profile' },
    { id: 'billing' as TabType, label: 'Billing & Credits' },
    { id: 'privacy' as TabType, label: 'Privacy & Security' },
    { id: 'notifications' as TabType, label: 'Notifications' }
  ];

  const handleSave = async () => {
    if (!supabase) return;

    try {
      setSaving(true);
      setError(null);

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        router.push('/auth/signin');
        return;
      }

      const response = await fetch(`${apiBase}/users/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          profile: {
            name: settings.profile.name,
            company: settings.profile.company,
            role: settings.profile.role,
            defaultPersona: mapPersonaToApi(settings.profile.persona),
            defaultJurisdiction: settings.profile.defaultJurisdiction
          },
          privacy: {
            deleteAfterProcessing: settings.privacy.deleteAfterProcessing,
            allowAnalytics: settings.privacy.allowAnalytics,
            shareAnonymousData: settings.privacy.shareAnonymousData
          },
          notifications: {
            emailReports: settings.notifications.emailReports,
            marketingEmails: settings.notifications.marketingEmails,
            productUpdates: settings.notifications.productUpdates,
            securityAlerts: settings.notifications.securityAlerts
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save settings');
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const renderProfileTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-black mb-2">Full Name</label>
            <input
              type="text"
              value={settings.profile.name}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, name: e.target.value }
              })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">Email Address</label>
            <input
              type="email"
              value={settings.profile.email}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, email: e.target.value }
              })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">Company (Optional)</label>
            <input
              type="text"
              value={settings.profile.company}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, company: e.target.value }
              })}
              placeholder="Your company name"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">Role (Optional)</label>
            <input
              type="text"
              value={settings.profile.role}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, role: e.target.value }
              })}
              placeholder="Your job title"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">Default Persona</label>
            <select
              value={settings.profile.persona}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, persona: e.target.value as UserSettings['profile']['persona'] }
              })}
              className="input"
            >
              <option value="employee">Employee</option>
              <option value="contractor">Contractor/Freelancer</option>
              <option value="creative">Actor/Creative</option>
              <option value="business">Business Owner</option>
            </select>
            <p className="text-xs text-black/40 mt-1">
              This helps us tailor contract analysis to your needs
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-black/10 pt-6">
        <h3 className="text-lg font-semibold text-black mb-4">Account Actions</h3>
        <div className="space-y-3">
          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            Change Password
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export My Data
          </button>
          <button className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl font-medium hover:bg-red-50 transition-colors flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );

  const renderBillingTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black mb-4">Current Plan</h3>
        <div className="p-6 border-2 border-emerald-200 rounded-xl bg-emerald-50">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold text-black">Beta Access</span>
                <span className="px-2 py-1 text-xs rounded-full bg-emerald-100 text-emerald-700 font-medium">
                  Free
                </span>
              </div>
              <p className="text-black/50 mt-1">
                Unlimited analyses during beta period
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-emerald-200">
            <div>
              <p className="text-sm text-black/50">Credit Balance</p>
              <p className="text-2xl font-semibold text-black">{settings.billing.credits}</p>
              <p className="text-xs text-black/40 mt-1">Credits are not consumed during beta</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border border-black/10 rounded-xl bg-black/[0.02]">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-black/40 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-medium text-black">Coming Soon: Paid Plans</p>
            <p className="text-sm text-black/60 mt-1">
              When we launch paid plans, beta users will receive special pricing and bonus credits.
              We'll give you plenty of notice before any changes.
            </p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-black mb-4">What's Included in Beta</h3>
        <div className="space-y-3">
          {[
            'Unlimited contract analyses',
            '90-second processing',
            'Full reports with recommendations',
            'Red, yellow, green flag system',
            'Plain-English explanations',
            'Lawyer directory access',
          ].map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-black/70">{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black mb-4">Data Privacy</h3>
        <div className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.privacy.deleteAfterProcessing}
              onChange={(e) => setSettings({
                ...settings,
                privacy: { ...settings.privacy, deleteAfterProcessing: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">
                Auto-delete documents after processing
              </span>
              <p className="text-xs text-black/40 mt-1">
                Your uploaded documents will be permanently deleted from our servers immediately after analysis
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.privacy.allowAnalytics}
              onChange={(e) => setSettings({
                ...settings,
                privacy: { ...settings.privacy, allowAnalytics: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">Allow usage analytics</span>
              <p className="text-xs text-black/40 mt-1">
                Help us improve CleverTerm by sharing anonymous usage data
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.privacy.shareAnonymousData}
              onChange={(e) => setSettings({
                ...settings,
                privacy: { ...settings.privacy, shareAnonymousData: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">
                Contribute to anonymous industry insights
              </span>
              <p className="text-xs text-black/40 mt-1">
                Your anonymized contract patterns help others understand what's typical
              </p>
            </div>
          </label>
        </div>
      </div>

      <div className="border-t border-black/10 pt-6">
        <h3 className="text-lg font-semibold text-black mb-4">Security</h3>
        <div className="p-4 border border-emerald-200 rounded-xl bg-emerald-50">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <div>
              <p className="font-medium text-emerald-900">Your data is secure</p>
              <ul className="text-sm text-emerald-800 mt-2 space-y-1">
                <li>Bank-level 256-bit encryption</li>
                <li>SOC 2 Type II compliant</li>
                <li>GDPR and CCPA compliant</li>
                <li>No AI training on your data</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            Enable Two-Factor Authentication
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
            Manage API Keys
          </button>
        </div>
      </div>

      <div className="border-t border-black/10 pt-6">
        <h3 className="text-lg font-semibold text-black mb-4">Data Portability</h3>
        <p className="text-black/50 mb-4">
          You own your data. Export or delete it anytime.
        </p>
        <div className="space-y-3">
          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export All My Data (JSON)
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export Reports (PDF)
          </button>
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black mb-4">Email Preferences</h3>
        <div className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifications.emailReports}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, emailReports: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">Email me completed reports</span>
              <p className="text-xs text-black/40 mt-1">
                Receive a copy of your analysis via email when processing is complete
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifications.productUpdates}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, productUpdates: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">Product updates and features</span>
              <p className="text-xs text-black/40 mt-1">
                Learn about new features and improvements to CleverTerm
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifications.securityAlerts}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, securityAlerts: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">Security alerts</span>
              <p className="text-xs text-black/40 mt-1">
                Important notifications about your account security
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifications.marketingEmails}
              onChange={(e) => setSettings({
                ...settings,
                notifications: { ...settings.notifications, marketingEmails: e.target.checked }
              })}
              className="mt-1 w-4 h-4 rounded border-black/20 text-black focus:ring-black/20"
            />
            <div>
              <span className="text-sm font-medium text-black">Tips and best practices</span>
              <p className="text-xs text-black/40 mt-1">
                Occasional emails with contract negotiation tips and industry insights
              </p>
            </div>
          </label>
        </div>
      </div>

      <div className="border-t border-black/10 pt-6">
        <h3 className="text-lg font-semibold text-black mb-4">Notification Frequency</h3>
        <div className="p-4 border border-black/10 rounded-xl bg-black/[0.02]">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-black/40 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="text-sm text-black/60">
              We respect your inbox. You'll only receive emails you've opted into,
              and you can unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile': return renderProfileTab();
      case 'billing': return renderBillingTab();
      case 'privacy': return renderPrivacyTab();
      case 'notifications': return renderNotificationsTab();
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-semibold tracking-tight text-black">
              CleverTerm
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-sm text-black/60 hover:text-black transition-colors">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Back link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black mb-8"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-black mb-2">Account Settings</h1>
          <p className="text-black/50">
            Manage your profile, billing, privacy, and notification preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full px-4 py-3 rounded-xl transition-colors text-left text-sm font-medium ${
                    activeTab === tab.id
                      ? 'bg-black text-white'
                      : 'hover:bg-black/5 text-black/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="border border-black/10 rounded-2xl p-6">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="flex items-center gap-3 text-black/50">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Loading settings...</span>
                  </div>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                      {error}
                    </div>
                  )}

                  {renderTabContent()}

                  {/* Save Button */}
                  <div className="mt-8 pt-6 border-t border-black/10 flex items-center justify-between">
                    {saved ? (
                      <div className="flex items-center gap-2 text-emerald-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Settings saved successfully!</span>
                      </div>
                    ) : (
                      <div />
                    )}
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saving ? (
                        <>
                          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Saving...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                          </svg>
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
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
