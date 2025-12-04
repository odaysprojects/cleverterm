'use client';

import React, { useState } from 'react';
import {
  X,
  Copy,
  Link2,
  Clock,
  Lock,
  CheckCircle,
  Mail,
  Users
} from 'lucide-react';
import { Button } from './Button';

interface ShareLinkGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string;
  documentName: string;
  className?: string;
}

interface ShareSettings {
  expiration: '24h' | '7d' | '30d' | 'never';
  requirePassword: boolean;
  password?: string;
  allowedEmails: string[];
  message?: string;
}

export function ShareLinkGenerator({
  isOpen,
  onClose,
  documentId,
  documentName,
  className = ''
}: ShareLinkGeneratorProps) {
  const [shareSettings, setShareSettings] = useState<ShareSettings>({
    expiration: '7d',
    requirePassword: false,
    allowedEmails: [],
    message: ''
  });

  const [generatedLink, setGeneratedLink] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  if (!isOpen) return null;

  const handleGenerateLink = async () => {
    setIsGenerating(true);

    // Simulate API call to generate share link
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate a mock share token
    const token = Math.random().toString(36).substring(2, 15);
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://cleverterm.com';
    const link = `${baseUrl}/share/${token}`;

    setGeneratedLink(link);
    setIsGenerating(false);
  };

  const handleCopy = async () => {
    if (generatedLink) {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddEmail = () => {
    const email = emailInput.trim();
    if (email && email.includes('@')) {
      setShareSettings({
        ...shareSettings,
        allowedEmails: [...shareSettings.allowedEmails, email]
      });
      setEmailInput('');
    }
  };

  const handleRemoveEmail = (email: string) => {
    setShareSettings({
      ...shareSettings,
      allowedEmails: shareSettings.allowedEmails.filter(e => e !== email)
    });
  };

  const expirationOptions = [
    { value: '24h', label: '24 hours', description: 'Link expires in 1 day' },
    { value: '7d', label: '7 days', description: 'Link expires in 1 week' },
    { value: '30d', label: '30 days', description: 'Link expires in 1 month' },
    { value: 'never', label: 'Never', description: 'Link never expires' }
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}>
        <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-headline font-semibold text-ink">
                Share Report
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Create a secure link to share "{documentName}"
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
          <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {!generatedLink ? (
              <>
                {/* Expiration Settings */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    <Clock className="w-4 h-4 inline mr-1" />
                    Link Expiration
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {expirationOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setShareSettings({ ...shareSettings, expiration: option.value as ShareSettings['expiration'] })}
                        className={`
                          p-3 rounded-lg border-2 text-left transition-all
                          ${shareSettings.expiration === option.value
                            ? 'border-cyan-500 bg-cyan-50'
                            : 'border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        <div className="font-medium text-sm">{option.label}</div>
                        <div className="text-xs text-gray-500 mt-1">{option.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Password Protection */}
                <div>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={shareSettings.requirePassword}
                      onChange={(e) => setShareSettings({ ...shareSettings, requirePassword: e.currentTarget.checked })}
                      className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      <Lock className="w-4 h-4 inline mr-1" />
                      Require password to view
                    </span>
                  </label>

                  {shareSettings.requirePassword && (
                    <input
                      type="text"
                      placeholder="Enter password"
                      value={shareSettings.password || ''}
                      onChange={(e) => setShareSettings({ ...shareSettings, password: e.currentTarget.value })}
                      className="mt-3 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    />
                  )}
                </div>

                {/* Email Restrictions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="w-4 h-4 inline mr-1" />
                    Restrict to specific emails (optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.currentTarget.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddEmail()}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    />
                    <Button
                      variant="secondary"
                      onClick={handleAddEmail}
                    >
                      Add
                    </Button>
                  </div>

                  {shareSettings.allowedEmails.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {shareSettings.allowedEmails.map(email => (
                        <span
                          key={email}
                          className="px-3 py-1 bg-gray-100 text-sm rounded-full flex items-center gap-2"
                        >
                          {email}
                          <button
                            onClick={() => handleRemoveEmail(email)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Only these email addresses will be able to view the report
                  </p>
                </div>

                {/* Personal Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Add a message (optional)
                  </label>
                  <textarea
                    placeholder="Hey, please review this contract analysis..."
                    value={shareSettings.message}
                    onChange={(e) => setShareSettings({ ...shareSettings, message: e.currentTarget.value })}
                    className="w-full h-20 px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>

                {/* Privacy Notice */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800">
                    <strong>Privacy Note:</strong> The recipient will be able to view the full report
                    including all flagged issues and recommendations. They will not be able to edit
                    or download the original document.
                  </p>
                </div>
              </>
            ) : (
              /* Generated Link Display */
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>

                <h3 className="text-lg font-semibold text-ink mb-2">
                  Share Link Created!
                </h3>
                <p className="text-gray-600 mb-6">
                  Your secure share link is ready. Send it to anyone you want to share the report with.
                </p>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg mb-6">
                  <div className="flex items-center gap-3">
                    <Link2 className="w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={generatedLink}
                      readOnly
                      className="flex-1 bg-transparent text-sm font-mono text-gray-700 outline-none"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCopy}
                      className="flex items-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                </div>

                {/* Share Details Summary */}
                <div className="text-left space-y-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="text-sm font-semibold text-blue-800 mb-2">Share Settings:</h4>
                  <div className="space-y-1 text-sm text-blue-700">
                    <div>• Expires in {shareSettings.expiration === 'never' ? 'Never' : shareSettings.expiration}</div>
                    {shareSettings.requirePassword && <div>• Password protected</div>}
                    {shareSettings.allowedEmails.length > 0 && (
                      <div>• Restricted to {shareSettings.allowedEmails.length} email(s)</div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setGeneratedLink('')}
                  className="mt-6 text-cyan-600 hover:text-cyan-700 font-medium text-sm"
                >
                  Generate Another Link
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <Button
              variant="secondary"
              onClick={onClose}
            >
              {generatedLink ? 'Done' : 'Cancel'}
            </Button>

            {!generatedLink && (
              <Button
                variant="primary"
                onClick={handleGenerateLink}
                disabled={isGenerating || (shareSettings.requirePassword && !shareSettings.password)}
                className="flex items-center gap-2"
              >
                <Link2 className="w-4 h-4" />
                {isGenerating ? 'Generating...' : 'Generate Share Link'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
