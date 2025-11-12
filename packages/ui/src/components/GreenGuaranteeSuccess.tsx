'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle, Shield, Sparkles } from 'lucide-react';

interface GreenGuaranteeSuccessProps {
  documentName?: string;
  showConfetti?: boolean;
  className?: string;
}

export function GreenGuaranteeSuccess({
  documentName,
  showConfetti = true,
  className = ''
}: GreenGuaranteeSuccessProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation after mount
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Simple confetti effect using CSS animations
  const confettiColors = ['#4CC9F0', '#34D399', '#FCD34D', '#F87171', '#A78BFA'];

  return (
    <div className={`relative ${className}`}>
      {/* Confetti Animation */}
      {showConfetti && isVisible && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              <div
                className="w-2 h-2 rounded-full animate-spin"
                style={{
                  backgroundColor: confettiColors[i % confettiColors.length],
                  animationDuration: `${1 + Math.random()}s`
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Success Card */}
      <div className={`
        relative bg-gradient-to-br from-green-50 via-emerald-50 to-cyan-50
        border-2 border-green-200 rounded-xl p-8 text-center
        transform transition-all duration-500 ease-out
        ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
      `}>
        {/* Success Icon */}
        <div className="mx-auto w-20 h-20 mb-4 relative">
          <div className="absolute inset-0 bg-green-100 rounded-full animate-pulse" />
          <div className="relative flex items-center justify-center w-full h-full bg-gradient-to-br from-green-500 to-emerald-500 rounded-full">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-headline font-bold text-green-900 mb-2">
          All Green! No Issues Found
        </h2>

        {/* Subtitle */}
        <p className="text-lg text-green-700 mb-6">
          {documentName ? `"${documentName}"` : 'Your document'} looks good to sign!
        </p>

        {/* Green Guarantee Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur rounded-full border border-green-300 mb-6">
          <Shield className="w-5 h-5 text-green-600" />
          <span className="text-green-800 font-semibold">Green Guarantee Applied</span>
          <Sparkles className="w-5 h-5 text-green-600" />
        </div>

        {/* Message */}
        <div className="max-w-md mx-auto space-y-3 text-sm text-gray-700">
          <p className="font-medium">
            ✨ You weren't charged for this analysis!
          </p>
          <p>
            Our Green Guarantee means you only pay when we find issues that need your attention.
            Since this document has no red or yellow flags, this analysis is on us.
          </p>
        </div>

        {/* Still be careful message */}
        <div className="mt-6 p-4 bg-white/60 backdrop-blur rounded-lg border border-green-200">
          <p className="text-xs text-gray-600 italic">
            <strong>Remember:</strong> Even though we found no issues, this is educational information, not legal advice.
            Always read contracts carefully and consult with an attorney if you have any doubts.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall linear;
        }
      `}</style>
    </div>
  );
}