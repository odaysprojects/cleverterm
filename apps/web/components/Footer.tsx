import Link from 'next/link';

export function Footer() {
  return (
    <footer className="py-8 px-6 border-t border-black/5 bg-white">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-black/30">
            © {new Date().getFullYear()} CleverTerm
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-black/40">
            <Link href="/pricing" className="hover:text-black transition-colors">Pricing</Link>
            <Link href="/faq" className="hover:text-black transition-colors">FAQ</Link>
            <Link href="/trust-safety" className="hover:text-black transition-colors">Trust</Link>
            <Link href="/legal/privacy" className="hover:text-black transition-colors">Privacy</Link>
            <Link href="/legal/terms" className="hover:text-black transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
