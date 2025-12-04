import { createClient } from '../../lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import UploadSection from './components/UploadSection';
import ReportsList from './components/ReportsList';
import SignOutButton from './components/SignOutButton';
import DashboardClient from './components/DashboardClient';

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/signin');
  }

  // Fetch user's credit balance
  const { data: credits } = await supabase
    .from('credits_ledger')
    .select('delta')
    .eq('user_id', user.id);

  const creditBalance = credits?.reduce((sum, c) => sum + c.delta, 0) || 0;

  // Fetch user's recent reports
  const { data: reports } = await supabase
    .from('reports')
    .select(`
      id,
      dealScore:deal_score,
      createdAt:created_at,
      persona,
      jurisdiction,
      processingState:processing_state,
      allGreenFlag:all_green_flag,
      documents!inner(
        fileName:file_name
      )
    `)
    .eq('userId', user.id)
    .order('created_at', { ascending: false })
    .limit(10);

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
              {/* Credit Balance */}
              <div className="flex items-center gap-2 text-sm">
                <span className="text-black/50">Credits:</span>
                <span className="font-semibold text-black">{creditBalance}</span>
              </div>
              <div className="h-4 w-px bg-black/10" />
              <Link href="/settings" className="text-sm text-black/50 hover:text-black transition-colors">
                Settings
              </Link>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Welcome */}
        <div className="mb-10">
          <h1 className="text-2xl font-semibold text-black mb-1">
            Welcome back
          </h1>
          <p className="text-black/50">
            Upload a contract to get started.
          </p>
        </div>

        <DashboardClient>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Upload Section */}
              <div className="border border-black/5 rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-black mb-1">Upload a Contract</h2>
                <p className="text-sm text-black/40 mb-6">PDF, DOCX, or images up to 20MB</p>
                <UploadSection userId={user.id} creditBalance={creditBalance} />
              </div>

              {/* Recent Reports */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-black">Your Reports</h2>
                  {reports && reports.length > 0 && (
                    <span className="text-sm text-black/40">
                      {reports.length} report{reports.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <ReportsList reports={reports || []} />
              </div>
            </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="border border-black/5 rounded-2xl p-5">
              <h3 className="font-semibold text-black mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link
                  href="/sample"
                  className="flex items-center justify-between p-3 rounded-xl bg-black/[0.02] hover:bg-black/[0.05] transition-colors text-sm"
                >
                  <span className="text-black">View Sample Report</span>
                  <svg className="w-4 h-4 text-black/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
                <Link
                  href="/pricing"
                  className="flex items-center justify-between p-3 rounded-xl bg-black/[0.02] hover:bg-black/[0.05] transition-colors text-sm"
                >
                  <span className="text-black">Buy More Credits</span>
                  <svg className="w-4 h-4 text-black/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Help */}
            <div className="border border-black/5 rounded-2xl p-5">
              <h3 className="font-semibold text-black mb-4">Help</h3>
              <ul className="space-y-3 text-sm">
                {[
                  { label: 'FAQ', href: '/faq' },
                  { label: 'Trust & Safety', href: '/trust-safety' },
                  { label: 'Contact Support', href: 'mailto:hello@cleverterm.com' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between text-black/50 hover:text-black transition-colors"
                    >
                      {item.label}
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Trust Signals */}
            <div className="rounded-2xl bg-black/[0.02] p-5">
              <h4 className="text-sm font-medium text-black mb-3">Your Privacy</h4>
              <ul className="space-y-2 text-sm">
                {[
                  'No training on your files',
                  'Auto-delete after 14 days',
                  'Green Guarantee included',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-black/50">
                    <svg className="w-4 h-4 text-black/30" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          </div>
        </DashboardClient>
      </main>
    </div>
  );
}
