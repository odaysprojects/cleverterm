import React, { forwardRef } from 'react';
import { cn } from '../utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      relative inline-flex items-center justify-center font-medium
      transition-all duration-200 ease-out
      focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
      disabled:pointer-events-none disabled:opacity-50
      active:scale-[0.98]
    `;

    const variants = {
      primary: `
        text-white
        bg-gradient-to-br from-accent-gradient-from via-accent-gradient-via to-accent-gradient-to
        bg-[length:200%_200%] bg-[position:0%_0%]
        hover:bg-[position:100%_100%]
        shadow-[0_2px_4px_rgba(0,180,216,0.2),0_4px_12px_rgba(0,180,216,0.15),inset_0_1px_1px_rgba(255,255,255,0.2)]
        hover:shadow-[0_4px_8px_rgba(0,180,216,0.25),0_8px_24px_rgba(0,180,216,0.2),inset_0_1px_1px_rgba(255,255,255,0.2)]
        hover:-translate-y-0.5
        focus-visible:ring-accent-cyan/50
      `,
      secondary: `
        text-ink bg-white
        border border-border-strong
        shadow-[0_1px_2px_rgba(0,0,0,0.04)]
        hover:bg-paper-sunken
        hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]
        hover:-translate-y-0.5
        focus-visible:ring-ink/20
      `,
      ghost: `
        text-ink-secondary bg-transparent
        hover:text-ink hover:bg-paper-sunken
        focus-visible:ring-ink/20
      `,
      danger: `
        text-white
        bg-gradient-to-br from-status-danger to-[#FF6B6B]
        shadow-[0_2px_4px_rgba(255,59,48,0.2),0_4px_12px_rgba(255,59,48,0.15)]
        hover:shadow-[0_4px_8px_rgba(255,59,48,0.25),0_8px_24px_rgba(255,59,48,0.2)]
        hover:-translate-y-0.5
        focus-visible:ring-status-danger/50
      `,
      success: `
        text-white
        bg-gradient-to-br from-status-success to-[#34D399]
        shadow-[0_2px_4px_rgba(48,209,88,0.2),0_4px_12px_rgba(48,209,88,0.15)]
        hover:shadow-[0_4px_8px_rgba(48,209,88,0.25),0_8px_24px_rgba(48,209,88,0.2)]
        hover:-translate-y-0.5
        focus-visible:ring-status-success/50
      `,
    };

    const sizes = {
      sm: 'h-8 px-3 text-sm rounded-lg gap-1.5',
      md: 'h-10 px-4 text-sm rounded-xl gap-2',
      lg: 'h-12 px-6 text-base rounded-xl gap-2',
      xl: 'h-14 px-8 text-lg rounded-2xl gap-3',
    };

    const iconSizes = {
      sm: 'w-3.5 h-3.5',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
      xl: 'w-6 h-6',
    };

    const Spinner = () => (
      <svg
        className={cn('animate-spin', iconSizes[size])}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Spinner />
        ) : (
          icon && iconPosition === 'left' && (
            <span className={cn(iconSizes[size], 'flex-shrink-0')}>{icon}</span>
          )
        )}
        <span className={cn(loading && 'opacity-0')}>{children}</span>
        {!loading && icon && iconPosition === 'right' && (
          <span className={cn(iconSizes[size], 'flex-shrink-0')}>{icon}</span>
        )}
        {loading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

// Icon Button variant for compact icon-only buttons
export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'icon' | 'iconPosition'> {
  icon: React.ReactNode;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, size = 'md', icon, ...props }, ref) => {
    const sizes = {
      sm: 'w-8 h-8',
      md: 'w-10 h-10',
      lg: 'w-12 h-12',
      xl: 'w-14 h-14',
    };

    return (
      <Button
        ref={ref}
        className={cn(sizes[size], 'px-0', className)}
        size={size}
        {...props}
      >
        {icon}
      </Button>
    );
  }
);

IconButton.displayName = 'IconButton';
