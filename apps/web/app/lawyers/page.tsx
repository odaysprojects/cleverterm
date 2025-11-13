'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Phone,
  Globe,
  DollarSign,
  Users,
  Scale,
  Search,
  Filter
} from 'lucide-react';
import { Button, Card } from '@lumdeal/ui';

interface LawyerResource {
  id: string;
  name: string;
  type: 'directory' | 'pro-bono' | 'legal-aid' | 'bar-association';
  jurisdiction: string[];
  description: string;
  website: string;
  phone?: string;
  email?: string;
  cost: 'free' | 'low-cost' | 'varies';
  specialties?: string[];
}

const lawyerResources: LawyerResource[] = [
  // Canada
  {
    id: 'lsbc',
    name: 'Law Society of British Columbia - Lawyer Referral Service',
    type: 'bar-association',
    jurisdiction: ['CA-BC'],
    description: 'Get a 30-minute consultation with a lawyer for $25 + tax. They\'ll help you understand your rights and options.',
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
    description: 'Free legal advice for people who cannot afford a lawyer. Income qualification required.',
    website: 'https://accessprobono.ca',
    phone: '604-878-7400',
    cost: 'free',
    specialties: ['civil', 'employment', 'human-rights']
  },
  {
    id: 'lso',
    name: 'Law Society of Ontario - Law Society Referral Service',
    type: 'bar-association',
    jurisdiction: ['CA-ON'],
    description: 'Free 30-minute consultation with a lawyer or paralegal.',
    website: 'https://lsrs.lso.ca',
    phone: '1-855-947-5255',
    cost: 'free',
    specialties: ['contracts', 'employment', 'business']
  },

  // United States
  {
    id: 'ca-bar',
    name: 'State Bar of California - Lawyer Referral Service',
    type: 'bar-association',
    jurisdiction: ['US-CA'],
    description: '30-minute consultation for no more than $50. Certified lawyer referral service.',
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
    description: 'Free legal services for low-income residents of Los Angeles County.',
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
    description: 'Pro bono legal services for artists and arts organizations with limited incomes.',
    website: 'https://vlany.org',
    phone: '212-319-2787',
    cost: 'free',
    specialties: ['contracts', 'copyright', 'entertainment', 'arts']
  },
  {
    id: 'tx-bar',
    name: 'State Bar of Texas - Lawyer Referral Service',
    type: 'bar-association',
    jurisdiction: ['US-TX'],
    description: '$20 for 30-minute consultation with a qualified lawyer.',
    website: 'https://www.texasbar.com/lrs',
    phone: '1-877-984-3627',
    cost: 'low-cost',
    specialties: ['contracts', 'employment', 'business']
  },

  // General/Online Resources
  {
    id: 'avvo',
    name: 'Avvo Legal Services',
    type: 'directory',
    jurisdiction: ['US-CA', 'US-NY', 'US-TX'],
    description: 'Find lawyers by specialty and location. Read reviews and get free Q&A.',
    website: 'https://www.avvo.com',
    cost: 'varies',
    specialties: ['all']
  },
  {
    id: 'justia',
    name: 'Justia Lawyer Directory',
    type: 'directory',
    jurisdiction: ['US-CA', 'US-NY', 'US-TX'],
    description: 'Free directory of lawyers by practice area and location.',
    website: 'https://lawyers.justia.com',
    cost: 'varies',
    specialties: ['all']
  },
  {
    id: 'lawhelp',
    name: 'LawHelp.org',
    type: 'legal-aid',
    jurisdiction: ['US-CA', 'US-NY', 'US-TX'],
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
    { value: 'US-NY', label: 'New York' },
    { value: 'US-TX', label: 'Texas' }
  ];

  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'pro-bono', label: 'Pro Bono (Free)' },
    { value: 'legal-aid', label: 'Legal Aid' },
    { value: 'bar-association', label: 'Bar Associations' },
    { value: 'directory', label: 'Directories' }
  ];

  const filteredResources = lawyerResources.filter(resource => {
    const matchesJurisdiction = selectedJurisdiction === 'all' ||
      resource.jurisdiction.includes(selectedJurisdiction);
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    const matchesSearch = searchTerm === '' ||
      resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesJurisdiction && matchesType && matchesSearch;
  });

  const getCostBadge = (cost: string) => {
    const styles = {
      free: 'bg-green-100 text-green-700',
      'low-cost': 'bg-amber-100 text-amber-700',
      varies: 'bg-gray-100 text-gray-700'
    };
    return styles[cost as keyof typeof styles] || styles.varies;
  };

  const getTypeBadge = (type: string) => {
    const labels = {
      'pro-bono': 'Pro Bono',
      'legal-aid': 'Legal Aid',
      'bar-association': 'Bar Association',
      'directory': 'Directory'
    };
    return labels[type as keyof typeof labels] || type;
  };

  return (
    <div className="min-h-screen bg-paper">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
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
            Find Legal Help
          </h1>
          <p className="text-gray-600 max-w-3xl">
            Connect with lawyers and legal resources in your area. These are public directories
            and services - Lumdeal does not endorse or receive referral fees from any listings.
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-1" />
                Search
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search resources..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
            </div>

            {/* Jurisdiction Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Region
              </label>
              <select
                value={selectedJurisdiction}
                onChange={(e) => setSelectedJurisdiction(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                {jurisdictions.map(j => (
                  <option key={j.value} value={j.value}>{j.label}</option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-1" />
                Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                {types.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* What to Ask Section */}
        <Card className="mb-8 bg-gradient-to-br from-cyan-50 to-emerald-50 border-cyan-200">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-cyan-900 mb-3 flex items-center gap-2">
              <Scale className="w-5 h-5" />
              What to Ask Your Lawyer
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-cyan-800">
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span>
                  <span>What are the main risks in this contract?</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span>
                  <span>Which clauses are non-negotiable vs flexible?</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span>
                  <span>Is this contract enforceable in my jurisdiction?</span>
                </li>
              </ul>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span>
                  <span>What amendments would you recommend?</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span>
                  <span>What are typical terms for this type of agreement?</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span>
                  <span>What happens if I breach this contract?</span>
                </li>
              </ul>
            </div>
            <p className="text-xs text-cyan-700 mt-4 italic">
              Bring your Lumdeal report to help your lawyer quickly understand the key issues.
            </p>
          </div>
        </Card>

        {/* Resources List */}
        <div className="space-y-4">
          {filteredResources.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-gray-500">No resources found matching your criteria.</p>
            </Card>
          ) : (
            filteredResources.map(resource => (
              <Card key={resource.id} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-ink">
                        {resource.name}
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCostBadge(resource.cost)}`}>
                        <DollarSign className="w-3 h-3 inline mr-1" />
                        {resource.cost === 'free' ? 'Free' :
                         resource.cost === 'low-cost' ? 'Low Cost' : 'Varies'}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        <Users className="w-3 h-3 inline mr-1" />
                        {getTypeBadge(resource.type)}
                      </span>
                      {resource.jurisdiction.map(j => (
                        <span key={j} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                          <MapPin className="w-3 h-3 inline mr-1" />
                          {j}
                        </span>
                      ))}
                    </div>

                    <p className="text-sm text-gray-600 mb-4">
                      {resource.description}
                    </p>

                    {resource.specialties && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {resource.specialties.map(specialty => (
                          <span key={specialty} className="text-xs text-gray-500 capitalize">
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
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-lg text-sm font-medium hover:from-cyan-600 hover:to-emerald-600 transition-all"
                    >
                      <Globe className="w-4 h-4" />
                      Visit Website
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {resource.phone && (
                      <a
                        href={`tel:${resource.phone}`}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        {resource.phone}
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 p-6 bg-amber-50 border border-amber-200 rounded-lg">
          <h3 className="text-sm font-semibold text-amber-800 mb-2">Important Disclaimer</h3>
          <p className="text-sm text-amber-700">
            These are public resources provided for informational purposes only. Lumdeal does not
            endorse, recommend, or receive compensation from any of these services. Always verify
            credentials and fees directly with the service provider. The availability and cost of
            services may vary. Remember that Lumdeal provides educational information, not legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}