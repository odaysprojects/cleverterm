'use client';

import Link from 'next/link';
import { useState } from 'react';

interface NavProps {
  showAuth?: boolean;
  user?: { email: string } | null;
  onSignOut?: () => void;
}

export function Nav({ showAuth = true, user, onSignOut }: NavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-black/5">
      <div className="max-w-5xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-xl font-semibold tracking-tight text-black">
            CleverTerm
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/sample" className="text-sm text-black/50 hover:text-black transition-colors">
              Sample
            </Link>
            <Link href="/pricing" className="text-sm text-black/50 hover:text-black transition-colors">
              Pricing
            </Link>
            <Link href="/faq" className="text-sm text-black/50 hover:text-black transition-colors">
              FAQ
            </Link>
            {showAuth && (
              user ? (
                <div className="flex items-center gap-4">
                  <Link href="/dashboard" className="text-sm text-black/50 hover:text-black transition-colors">
                    Dashboard
                  </Link>
                  <button
                    onClick={onSignOut}
                    className="text-sm text-black/50 hover:text-black transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/signin"
                  className="text-sm font-medium bg-black text-white px-5 py-2.5 rounded-full hover:bg-black/80 transition-colors"
                >
                  Sign In
                </Link>
              )
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 -mr-2"
            aria-label="Menu"
          >
            <svg className="w-6 h-6 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pt-4 pb-2 border-t border-black/5 mt-4 space-y-4">
            <Link href="/sample" className="block text-black/50 hover:text-black">Sample</Link>
            <Link href="/pricing" className="block text-black/50 hover:text-black">Pricing</Link>
            <Link href="/faq" className="block text-black/50 hover:text-black">FAQ</Link>
            {showAuth && (
              user ? (
                <>
                  <Link href="/dashboard" className="block text-black/50 hover:text-black">Dashboard</Link>
                  <button onClick={onSignOut} className="block text-black/50 hover:text-black">Sign Out</button>
                </>
              ) : (
                <Link href="/auth/signin" className="block font-medium text-black">Sign In →</Link>
              )
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
