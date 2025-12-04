'use client';

import React, { useState } from 'react';
import { X, Copy, Mail, MessageSquare } from 'lucide-react';
import { Button } from './Button';

type ToneType = 'friendly' | 'firm' | 'last-ask';

interface NegotiationScript {
  tone: ToneType;
  subject: string;
  body: string;
}

interface NegotiationComposerProps {
  isOpen: boolean;
  onClose: () => void;
  clauseType: string;
  issue: string;
  originalText?: string;
  className?: string;
}

const generateScript = (tone: ToneType, clauseType: string, issue: string): NegotiationScript => {
  const scripts: Record<ToneType, NegotiationScript> = {
    friendly: {
      tone: 'friendly',
      subject: `Friendly Question About ${clauseType}`,
      body: `Hi [Name],

I hope you're doing well! I've been reviewing the agreement and I'm really excited about moving forward.

I noticed the section about ${clauseType} and wanted to chat about it. ${issue}

I'm wondering if we could adjust this slightly to find something that works well for both of us. Perhaps we could discuss some alternatives that would address your needs while also giving me a bit more flexibility?

I'm confident we can find a solution that makes us both happy. Would you be open to a quick call to discuss?

Thanks so much for your understanding!

Best regards,
[Your Name]`
    },
    firm: {
      tone: 'firm',
      subject: `Concerns Regarding ${clauseType}`,
      body: `Dear [Name],

Thank you for sending the agreement. Upon review, I have significant concerns about the ${clauseType} section that need to be addressed before we can proceed.

Specifically: ${issue}

This provision as written creates unacceptable risk for me and is not in line with industry standards. I need this section modified to reflect a more balanced approach.

I propose the following changes:
1. [Specific change 1]
2. [Specific change 2]
3. [Specific change 3]

These modifications are essential for me to move forward with this agreement. I believe they represent a fair compromise that protects both parties' interests.

Please let me know if you can accommodate these changes. If not, I'm happy to discuss alternative solutions, but the current terms are not acceptable.

I look forward to your response.

Sincerely,
[Your Name]`
    },
    'last-ask': {
      tone: 'last-ask',
      subject: `Final Request on ${clauseType} - Ready to Sign`,
      body: `Hi [Name],

I really appreciate all the work we've done to get to this point, and I'm eager to finalize our agreement. There's just one last item I need to address.

The ${clauseType} clause: ${issue}

I understand you may have reasons for this provision, but it's the only thing preventing me from signing today. If we can find middle ground here, I'm ready to move forward immediately.

Could we consider:
- Option A: [Compromise suggestion]
- Option B: [Alternative approach]
- Option C: [Minimal change that would work]

Any of these would work for me, and then we can get this signed and start working together.

This is really important to me, but I'm also committed to making this work. What do you think?

Ready to close this out,
[Your Name]`
    }
  };

  return scripts[tone];
};

export function NegotiationComposer({
  isOpen,
  onClose,
  clauseType,
  issue,
  originalText,
  className = ''
}: NegotiationComposerProps) {
  const [selectedTone, setSelectedTone] = useState<ToneType>('friendly');
  const [script, setScript] = useState(generateScript('friendly', clauseType, issue));
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleToneChange = (tone: ToneType) => {
    setSelectedTone(tone);
    setScript(generateScript(tone, clauseType, issue));
  };

  const handleCopy = async () => {
    const fullText = `Subject: ${script.subject}\n\n${script.body}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toneDescriptions = {
    friendly: {
      label: 'Friendly',
      description: 'Collaborative and positive',
      icon: '😊',
      color: 'bg-green-50 border-green-200 text-green-700'
    },
    firm: {
      label: 'Firm',
      description: 'Professional and assertive',
      icon: '💼',
      color: 'bg-amber-50 border-amber-200 text-amber-700'
    },
    'last-ask': {
      label: 'Last Ask',
      description: 'Final compromise attempt',
      icon: '🤝',
      color: 'bg-cyan-50 border-cyan-200 text-cyan-700'
    }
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
                Negotiation Script for {clauseType}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Choose your tone and customize the message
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
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {/* Tone Selector */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Select your tone</h3>
              <div className="grid grid-cols-3 gap-3">
                {(Object.keys(toneDescriptions) as ToneType[]).map((tone) => {
                  const desc = toneDescriptions[tone];
                  return (
                    <button
                      key={tone}
                      onClick={() => handleToneChange(tone)}
                      className={`
                        p-4 rounded-lg border-2 transition-all text-left
                        ${selectedTone === tone
                          ? `${desc.color} border-current`
                          : 'bg-white border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <div className="text-2xl mb-1">{desc.icon}</div>
                      <div className="font-semibold text-sm">{desc.label}</div>
                      <div className="text-xs text-gray-600 mt-1">{desc.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Script Preview */}
            <div className="space-y-4">
              {/* Subject Line */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Subject Line
                </label>
                <input
                  type="text"
                  value={script.subject}
                  onChange={(e) => setScript({ ...script, subject: e.currentTarget.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>

              {/* Email Body */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MessageSquare className="w-4 h-4 inline mr-1" />
                  Message
                </label>
                <textarea
                  value={script.body}
                  onChange={(e) => setScript({ ...script, body: e.currentTarget.value })}
                  className="w-full h-80 p-4 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>

              {/* Original Clause Reference */}
              {originalText && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Reference: Original Clause
                  </h4>
                  <p className="text-sm text-gray-600 italic">"{originalText}"</p>
                </div>
              )}

              {/* Tips */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">
                  Negotiation Tips
                </h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Always maintain a professional tone</li>
                  <li>• Be specific about what changes you need</li>
                  <li>• Offer alternatives to show flexibility</li>
                  <li>• Set a deadline if time-sensitive</li>
                  <li>• Follow up if you don't hear back in 2-3 days</li>
                </ul>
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
