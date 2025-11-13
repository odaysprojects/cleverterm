import { createClient } from '../../lib/supabase/server';
import { redirect } from 'next/navigation';
import { Button, Card, CardBody, EmptyState } from '@lumdeal/ui';
import Link from 'next/link';
import UploadSection from './components/UploadSection';
import ReportsList from './components/ReportsList';
import CreditBalance from './components/CreditBalance';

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
    .eq('userId', user.id);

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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold gradient-primary-text">Lumdeal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <CreditBalance balance={creditBalance} />
              <Link href="/settings">
                <Button variant="ghost" size="sm">Settings</Button>
              </Link>
              <form action="/auth/signout" method="post">
                <Button variant="ghost" size="sm" type="submit">Sign Out</Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardBody>
                <h2 className="text-xl font-semibold mb-4">Upload a Contract</h2>
                <UploadSection userId={user.id} creditBalance={creditBalance} />
              </CardBody>
            </Card>

            {/* Recent Reports */}
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Your Reports</h2>
              {reports && reports.length > 0 ? (
                <ReportsList reports={reports} />
              ) : (
                <Card>
                  <CardBody>
                    <EmptyState
                      title="No reports yet"
                      description="Upload your first contract to get started"
                      icon={
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      }
                    />
                  </CardBody>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardBody>
                <h3 className="font-semibold mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Link href="/sample" className="block">
                    <Button variant="secondary" size="sm" className="w-full">
                      View Sample Report
                    </Button>
                  </Link>
                  <Link href="/pricing" className="block">
                    <Button variant="secondary" size="sm" className="w-full">
                      Buy More Credits
                    </Button>
                  </Link>
                </div>
              </CardBody>
            </Card>

            {/* Help & Resources */}
            <Card>
              <CardBody>
                <h3 className="font-semibold mb-3">Help & Resources</h3>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="/faq" className="text-cyan-600 hover:text-cyan-700">
                      Frequently Asked Questions
                    </Link>
                  </li>
                  <li>
                    <Link href="/trust-safety" className="text-cyan-600 hover:text-cyan-700">
                      Privacy & Trust
                    </Link>
                  </li>
                  <li>
                    <a href="mailto:hello@lumdeal.com" className="text-cyan-600 hover:text-cyan-700">
                      Contact Support
                    </a>
                  </li>
                </ul>
              </CardBody>
            </Card>

            {/* Trust Signals */}
            <div className="text-xs text-gray-500 space-y-1">
              <div className="flex items-center">
                <svg className="w-3 h-3 mr-1 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                No training on your files
              </div>
              <div className="flex items-center">
                <svg className="w-3 h-3 mr-1 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Auto-delete after 14 days
              </div>
              <div className="flex items-center">
                <svg className="w-3 h-3 mr-1 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Green Guarantee
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}