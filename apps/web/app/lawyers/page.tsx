'use client';

import { useState } from 'react';
import Link from 'next/link';

interface LawyerResource {
  id: string;
  name: string;
  type: 'directory' | 'pro-bono' | 'legal-aid' | 'bar-association';
  jurisdiction: string[];
  description: string;
  website: string;
  phone?: string;
  cost: 'free' | 'low-cost' | 'varies';
  specialties?: string[];
}

const lawyerResources: LawyerResource[] = [
  {
    id: 'lsbc',
    name: 'Law Society of British Columbia - Lawyer Referral Service',
    type: 'bar-association',
    jurisdiction: ['CA-BC'],
    description: 'Get a 30-minute consultation with a lawyer for $25 + tax.',
    website: 'https://www.lawsociety.bc.ca/lrs',
    phone: '604-687-3221',
    cost: 'low-cost',
    specialties: ['contracts', 'employment', 'business']
  },
  {
    id: 'access-justice-bc',
    name: 'Access Pro Bono BC',
    type: 'pro-bono',
    jurisdiction: ['CA-BC'],
    description: 'Free legal advice for people who cannot afford a lawyer.',
    website: 'https://accessprobono.ca',
    phone: '604-878-7400',
    cost: 'free',
    specialties: ['civil', 'employment', 'human-rights']
  },
  {
    id: 'lso',
    name: 'Law Society of Ontario - Referral Service',
    type: 'bar-association',
    jurisdiction: ['CA-ON'],
    description: 'Free 30-minute consultation with a lawyer or paralegal.',
    website: 'https://lsrs.lso.ca',
    phone: '1-855-947-5255',
    cost: 'free',
    specialties: ['contracts', 'employment', 'business']
  },
  {
    id: 'ca-bar',
    name: 'State Bar of California - Lawyer Referral Service',
    type: 'bar-association',
    jurisdiction: ['US-CA'],
    description: '30-minute consultation for no more than $50.',
    website: 'https://www.calbar.ca.gov/lrs',
    phone: '866-442-2529',
    cost: 'low-cost',
    specialties: ['contracts', 'employment', 'business', 'entertainment']
  },
  {
    id: 'legal-aid-ca',
    name: 'Legal Aid Foundation of Los Angeles',
    type: 'legal-aid',
    jurisdiction: ['US-CA'],
    description: 'Free legal services for low-income residents.',
    website: 'https://lafla.org',
    phone: '800-399-4529',
    cost: 'free',
    specialties: ['employment', 'consumer', 'civil']
  },
  {
    id: 'ny-bar',
    name: 'New York State Bar Association - Lawyer Referral',
    type: 'bar-association',
    jurisdiction: ['US-NY'],
    description: 'Initial consultation for $35 for up to half an hour.',
    website: 'https://nysba.org/lawyerreferral',
    phone: '800-342-3661',
    cost: 'low-cost',
    specialties: ['contracts', 'employment', 'business', 'entertainment']
  },
  {
    id: 'vla',
    name: 'Volunteer Lawyers for the Arts',
    type: 'pro-bono',
    jurisdiction: ['US-NY', 'US-CA'],
    description: 'Pro bono legal services for artists and arts organizations.',
    website: 'https://vlany.org',
    phone: '212-319-2787',
    cost: 'free',
    specialties: ['contracts', 'copyright', 'entertainment', 'arts']
  },
  {
    id: 'lawhelp',
    name: 'LawHelp.org',
    type: 'legal-aid',
    jurisdiction: ['US-CA', 'US-NY'],
    description: 'Find free legal aid programs in your area.',
    website: 'https://www.lawhelp.org',
    cost: 'free',
    specialties: ['civil', 'employment', 'consumer']
  }
];

export default function LawyersPage() {
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const jurisdictions = [
    { value: 'all', label: 'All Regions' },
    { value: 'CA-BC', label: 'British Columbia' },
    { value: 'CA-ON', label: 'Ontario' },
    { value: 'US-CA', label: 'California' },
    { value: 'US-NY', label: 'New York' }
  ];

  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'pro-bono', label: 'Pro Bono (Free)' },
    { value: 'legal-aid', label: 'Legal Aid' },
    { value: 'bar-association', label: 'Bar Associations' },
    { value: 'directory', label: 'Directories' }
  ];

  const filteredResources = lawyerResources.filter(resource => {
    const matchesJurisdiction = selectedJurisdiction === 'all' || resource.jurisdiction.includes(selectedJurisdiction);
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    const matchesSearch = searchTerm === '' ||
      resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesJurisdiction && matchesType && matchesSearch;
  });

  const getCostBadge = (cost: string) => {
    switch (cost) {
      case 'free': return { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Free' };
      case 'low-cost': return { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Low Cost' };
      default: return { bg: 'bg-black/5', text: 'text-black/60', label: 'Varies' };
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'pro-bono': 'Pro Bono',
      'legal-aid': 'Legal Aid',
      'bar-association': 'Bar Association',
      'directory': 'Directory'
    };
    return labels[type] || type;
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

      <main className="max-w-6xl mx-auto px-6 py-10">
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

        {/* Page Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-semibold text-black mb-2">Find Legal Help</h1>
          <p className="text-black/50 max-w-3xl">
            Connect with lawyers and legal resources in your area. These are public directories
            and services - CleverTerm does not endorse or receive referral fees from any listings.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 p-6 border border-black/10 rounded-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-2">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search resources..."
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">Region</label>
              <select
                value={selectedJurisdiction}
                onChange={(e) => setSelectedJurisdiction(e.target.value)}
                className="input"
              >
                {jurisdictions.map(j => (
                  <option key={j.value} value={j.value}>{j.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="input"
              >
                {types.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* What to Ask Section */}
        <div className="mb-8 p-6 border border-black/10 rounded-xl bg-black/[0.02]">
          <h2 className="text-lg font-semibold text-black mb-4">What to Ask Your Lawyer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-black/70">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30" />
                What are the main risks in this contract?
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30" />
                Which clauses are non-negotiable vs flexible?
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30" />
                Is this contract enforceable in my jurisdiction?
              </li>
            </ul>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30" />
                What amendments would you recommend?
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30" />
                What are typical terms for this type of agreement?
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black/30" />
                What happens if I breach this contract?
              </li>
            </ul>
          </div>
          <p className="text-xs text-black/40 mt-4">
            Bring your CleverTerm report to help your lawyer quickly understand the key issues.
          </p>
        </div>

        {/* Resources List */}
        <div className="space-y-4">
          {filteredResources.length === 0 ? (
            <div className="p-8 border border-black/10 rounded-xl text-center">
              <p className="text-black/50">No resources found matching your criteria.</p>
            </div>
          ) : (
            filteredResources.map(resource => {
              const costBadge = getCostBadge(resource.cost);
              return (
                <div key={resource.id} className="p-6 border border-black/10 rounded-xl hover:border-black/20 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-black mb-2">{resource.name}</h3>

                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${costBadge.bg} ${costBadge.text}`}>
                          {costBadge.label}
                        </span>
                        <span className="px-2 py-1 bg-black/5 text-black/60 rounded-full text-xs font-medium">
                          {getTypeLabel(resource.type)}
                        </span>
                        {resource.jurisdiction.map(j => (
                          <span key={j} className="px-2 py-1 bg-black/5 text-black/60 rounded-full text-xs font-medium">
                            {j}
                          </span>
                        ))}
                      </div>

                      <p className="text-sm text-black/60 mb-3">{resource.description}</p>

                      {resource.specialties && (
                        <div className="flex flex-wrap gap-1">
                          {resource.specialties.map(specialty => (
                            <span key={specialty} className="text-xs text-black/40 capitalize">
                              {specialty} •
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <a
                        href={resource.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary btn-sm flex items-center gap-2"
                      >
                        Visit Website
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                      {resource.phone && (
                        <a
                          href={`tel:${resource.phone}`}
                          className="btn-secondary btn-sm flex items-center gap-2"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {resource.phone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 p-6 bg-amber-50 border border-amber-200 rounded-xl">
          <h3 className="text-sm font-semibold text-amber-800 mb-2">Important Disclaimer</h3>
          <p className="text-sm text-amber-700">
            These are public resources provided for informational purposes only. CleverTerm does not
            endorse, recommend, or receive compensation from any of these services. Always verify
            credentials and fees directly with the service provider. Remember that CleverTerm provides
            educational information, not legal advice.
          </p>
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
