'use client';

import React, { useState } from 'react';
import { X, Copy, Download, FileText } from 'lucide-react';
import { Button } from './Button';

interface RiderComposerProps {
  isOpen: boolean;
  onClose: () => void;
  clauseType: string;
  originalText?: string;
  suggestedRider: string;
  explanation: string;
  className?: string;
}

export function RiderComposer({
  isOpen,
  onClose,
  clauseType,
  originalText,
  suggestedRider: initialRider,
  explanation,
  className = ''
}: RiderComposerProps) {
  const [riderText, setRiderText] = useState(initialRider);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(riderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([riderText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rider-${clauseType.toLowerCase().replace(/\s+/g, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}>
        <div className="bg-card rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-headline font-semibold text-ink">
                Rider for {clauseType}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Customize this amendment to address the issue
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {/* Left side - Editable rider */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 inline mr-1" />
                  Suggested Rider Text
                </label>
                <textarea
                  value={riderText}
                  onChange={(e) => setRiderText(e.target.value)}
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="Enter your rider text here..."
                />
                <p className="text-xs text-gray-500 mt-2">
                  This text can be added as an amendment to your contract
                </p>
              </div>

              {originalText && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Original Clause</h4>
                  <p className="text-sm text-gray-600 italic">"{originalText}"</p>
                </div>
              )}
            </div>

            {/* Right side - Explanation */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  Why this rider is reasonable
                </h3>
                <div className="p-4 bg-gradient-to-br from-cyan-50 to-emerald-50 border border-cyan-200 rounded-lg">
                  <p className="text-sm text-gray-700 whitespace-pre-line">
                    {explanation}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <h4 className="text-sm font-semibold text-amber-800 mb-1">
                  How to use this rider
                </h4>
                <ol className="text-sm text-amber-700 space-y-1">
                  <li>1. Review and customize the text as needed</li>
                  <li>2. Copy or download the rider</li>
                  <li>3. Send to the other party as a proposed amendment</li>
                  <li>4. Get written agreement before signing</li>
                </ol>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 italic">
                  <strong>Note:</strong> This is a suggested template based on common practices.
                  Always consult with a lawyer before finalizing any contract amendments.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <Button
              variant="secondary"
              onClick={onClose}
            >
              Cancel
            </Button>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={handleDownload}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </Button>
              <Button
                variant="primary"
                onClick={handleCopy}
                className="flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}