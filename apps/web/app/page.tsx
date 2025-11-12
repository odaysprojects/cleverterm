import Link from 'next/link';
import { Button, Card, CardBody } from '@lumdeal/ui';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold gradient-primary-text">Lumdeal</h1>
            <div className="flex items-center space-x-4">
              <Link href="/sample">
                <Button variant="ghost" size="sm">Try Sample</Button>
              </Link>
              <Link href="/pricing">
                <Button variant="ghost" size="sm">Pricing</Button>
              </Link>
              <Link href="/auth/signin">
                <Button variant="primary" size="sm">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 font-headline">
            Don't sign in the dark.
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Get plain-English analysis of your contracts in ~90 seconds.
            See what you're really agreeing to before you sign.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signin">
              <Button variant="primary" size="lg">
                Upload a Contract
              </Button>
            </Link>
            <Link href="/sample">
              <Button variant="secondary" size="lg">
                Try a Sample (No Sign-In)
              </Button>
            </Link>
          </div>

          {/* Trust Micro-Row */}
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1.5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              No training on your files
            </div>
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1.5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Auto-delete
            </div>
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1.5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Green Guarantee
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Upload</h3>
              <p className="text-gray-600">
                PDF, DOCX, or images. We'll extract and analyze the text in seconds.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">See the Deal</h3>
              <p className="text-gray-600">
                Get Red, Yellow, and Green flags for key contract terms with confidence ratings.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Take Action</h3>
              <p className="text-gray-600">
                Generate riders, negotiation scripts, or find lawyers in your area.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Lumdeal?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">~90 Second Analysis</h3>
                <p className="text-gray-600">
                  Our AI-powered system analyzes your entire contract in about 90 seconds.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Receipts, Not Vibes</h3>
                <p className="text-gray-600">
                  See exact clause excerpts with confidence ratings, not vague warnings.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Next-Step Engine</h3>
                <p className="text-gray-600">
                  Generate legal riders, negotiation scripts, or find qualified lawyers.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Privacy by Default</h3>
                <p className="text-gray-600">
                  Your files are never used for training. Auto-delete after 14 days.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">What's Typical?</h3>
                <p className="text-gray-600">
                  Jurisdiction-aware context on what's standard in your location.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Green Guarantee</h3>
                <p className="text-gray-600">
                  If we find no issues (all green), you pay nothing. Seriously.
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-16 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Simple, Fair Pricing</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-lg font-semibold">Starter</h3>
                <p className="text-3xl font-bold my-4">$12</p>
                <p className="text-gray-600">3 reports</p>
                <p className="text-sm text-gray-500 mt-2">Never expire</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="text-center">
                <h3 className="text-lg font-semibold">Builder</h3>
                <p className="text-3xl font-bold my-4">$35</p>
                <p className="text-gray-600">10 reports</p>
                <p className="text-sm text-gray-500 mt-2">Best value</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="text-center">
                <h3 className="text-lg font-semibold">Pro</h3>
                <p className="text-3xl font-bold my-4">$99</p>
                <p className="text-gray-600">35 reports</p>
                <p className="text-sm text-gray-500 mt-2">For teams</p>
              </CardBody>
            </Card>
          </div>
          <div className="text-center mt-8">
            <Link href="/pricing">
              <Button variant="primary">View All Pricing Options</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Who Lumdeal Helps</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Employees & Contractors</h3>
                <p className="text-gray-600 mb-4">
                  Understand non-competes, IP assignment, termination clauses, and more.
                </p>
                <Link href="/sample?persona=employee">
                  <Button variant="secondary" size="sm">View Sample</Button>
                </Link>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Actors & Creatives</h3>
                <p className="text-gray-600 mb-4">
                  Review agency agreements, usage rights, commission structures, and exclusivity.
                </p>
                <Link href="/sample?persona=actor">
                  <Button variant="secondary" size="sm">View Sample</Button>
                </Link>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <h3 className="text-lg font-semibold mb-2">Freelancers</h3>
                <p className="text-gray-600 mb-4">
                  Check payment terms, kill fees, portfolio rights, and liability caps.
                </p>
                <Link href="/sample?persona=freelancer">
                  <Button variant="secondary" size="sm">View Sample</Button>
                </Link>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-cyan-50 to-emerald-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to understand your contract?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Get started in seconds. No subscription required.
          </p>
          <Link href="/auth/signin">
            <Button variant="primary" size="lg">
              Upload Your Contract
            </Button>
          </Link>
          <p className="mt-4 text-sm text-gray-500">
            Educational information only. Not legal advice.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <div className="mb-4 sm:mb-0">
              <p className="text-sm text-gray-600">
                © 2024 Lumdeal. See your deal clearly before you sign.
              </p>
            </div>
            <div className="flex space-x-6 text-sm">
              <Link href="/pricing" className="text-gray-600 hover:text-gray-900">
                Pricing
              </Link>
              <Link href="/trust-safety" className="text-gray-600 hover:text-gray-900">
                Trust & Safety
              </Link>
              <Link href="/faq" className="text-gray-600 hover:text-gray-900">
                FAQ
              </Link>
              <a href="mailto:hello@lumdeal.com" className="text-gray-600 hover:text-gray-900">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}