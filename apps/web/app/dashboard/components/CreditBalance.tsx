'use client';

import Link from 'next/link';

interface CreditBalanceProps {
  balance: number;
}

export default function CreditBalance({ balance }: CreditBalanceProps) {
  return (
    <Link href="/pricing">
      <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer">
        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-medium text-gray-700">
          {balance} {balance === 1 ? 'Credit' : 'Credits'}
        </span>
        {balance === 0 && (
          <span className="text-xs text-red-600 font-medium">Get more</span>
        )}
      </div>
    </Link>
  );
}