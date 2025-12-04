'use client';

import React from 'react';
import { FileText, MessageSquare, Users } from 'lucide-react';

interface ActionButtonsProps {
  onAddRider?: () => void;
  onNegotiate?: () => void;
  onTalkToLawyer?: () => void;
  showRider?: boolean;
  showNegotiate?: boolean;
  showLawyer?: boolean;
  variant?: 'inline' | 'stacked';
  className?: string;
}

export function ActionButtons({
  onAddRider,
  onNegotiate,
  onTalkToLawyer,
  showRider = true,
  showNegotiate = true,
  showLawyer = true,
  variant = 'inline',
  className = ''
}: ActionButtonsProps) {
  type ButtonDef = {
    show: boolean;
    onClick?: () => void;
    icon: React.ElementType;
    label: string;
    description: string;
    primary: boolean;
  };

  const buttons: ButtonDef[] = [
    {
      show: showRider,
      onClick: onAddRider,
      icon: FileText,
      label: 'Add Rider',
      description: 'Generate a contract amendment',
      primary: true
    },
    {
      show: showNegotiate,
      onClick: onNegotiate,
      icon: MessageSquare,
      label: 'Negotiate',
      description: 'Get negotiation scripts',
      primary: false
    },
    {
      show: showLawyer,
      onClick: onTalkToLawyer,
      icon: Users,
      label: 'Talk to a Lawyer',
      description: 'Find legal help',
      primary: false
    }
  ].filter(button => button.show && button.onClick);

  if (buttons.length === 0) return null;

  if (variant === 'stacked') {
    return (
      <div className={`space-y-3 ${className}`}>
        {buttons.map((button, index) => {
          const Icon = button.icon;
          return (
            <button
              key={index}
              onClick={button.onClick}
              className={`
                w-full flex items-start gap-3 p-4 rounded-lg border transition-all
                ${button.primary
                  ? 'border-cyan-200 bg-gradient-to-r from-cyan-50 to-emerald-50 hover:from-cyan-100 hover:to-emerald-100'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
                }
              `}
            >
              <Icon className={`w-5 h-5 mt-0.5 ${button.primary ? 'text-cyan-600' : 'text-gray-600'}`} />
              <div className="text-left">
                <div className={`font-semibold text-sm ${button.primary ? 'text-cyan-900' : 'text-gray-900'}`}>
                  {button.label}
                </div>
                <div className="text-xs text-gray-600 mt-0.5">
                  {button.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Inline variant (default)
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {buttons.map((button, index) => {
        const Icon = button.icon;
        return (
          <button
            key={index}
            onClick={button.onClick}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all
              ${button.primary
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white hover:from-cyan-600 hover:to-emerald-600'
                : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
              }
            `}
          >
            <Icon className="w-4 h-4" />
            {button.label}
          </button>
        );
      })}
    </div>
  );
}
