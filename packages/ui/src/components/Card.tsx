import React from 'react';
import { cn } from '../utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'bordered' | 'ghost' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  interactive?: boolean;
  as?: 'div' | 'article' | 'section';
}

export function Card({
  children,
  className,
  variant = 'default',
  padding = 'none',
  hoverable = false,
  interactive = false,
  as: Component = 'div',
}: CardProps) {
  const baseStyles = 'rounded-2xl transition-all duration-300 ease-out';

  const variants = {
    default: `
      bg-white
      shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_2px_4px_rgba(0,0,0,0.02),0_8px_16px_-4px_rgba(0,0,0,0.06)]
    `,
    elevated: `
      bg-white
      shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_4px_8px_rgba(0,0,0,0.04),0_16px_32px_-8px_rgba(0,0,0,0.1)]
    `,
    bordered: `
      bg-white
      border border-border
      shadow-xs
    `,
    ghost: `
      bg-paper-sunken
    `,
    glass: `
      bg-surface-glass
      backdrop-blur-xl
      border border-white/30
      shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_8px_16px_-4px_rgba(0,0,0,0.08)]
    `,
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const hoverStyles = hoverable
    ? `
      hover:shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_4px_8px_rgba(0,0,0,0.03),0_16px_32px_-8px_rgba(0,0,0,0.1)]
      hover:-translate-y-0.5
    `
    : '';

  const interactiveStyles = interactive
    ? `
      cursor-pointer
      hover:shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_8px_16px_rgba(0,0,0,0.05),0_24px_48px_-12px_rgba(0,0,0,0.12)]
      hover:-translate-y-1
      active:-translate-y-0.5
      active:transition-[transform]
      active:duration-100
    `
    : '';

  return (
    <Component
      className={cn(
        baseStyles,
        variants[variant],
        paddings[padding],
        hoverStyles,
        interactiveStyles,
        className
      )}
    >
      {children}
    </Component>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
  bordered?: boolean;
}

export function CardHeader({ children, className, bordered = true }: CardHeaderProps) {
  return (
    <div
      className={cn(
        'px-6 py-5',
        bordered && 'border-b border-border-subtle',
        className
      )}
    >
      {children}
    </div>
  );
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  description?: string;
}

export function CardTitle({
  children,
  className,
  as: Component = 'h3',
  description,
}: CardTitleProps) {
  return (
    <div className="space-y-1">
      <Component className={cn('text-lg font-semibold text-ink', className)}>
        {children}
      </Component>
      {description && (
        <p className="text-sm text-ink-secondary">{description}</p>
      )}
    </div>
  );
}

interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

export function CardBody({ children, className }: CardBodyProps) {
  return <div className={cn('px-6 py-5', className)}>{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
  bordered?: boolean;
  align?: 'left' | 'center' | 'right' | 'between';
}

export function CardFooter({
  children,
  className,
  bordered = true,
  align = 'right',
}: CardFooterProps) {
  const alignStyles = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div
      className={cn(
        'px-6 py-4 flex items-center gap-3',
        bordered && 'border-t border-border-subtle',
        alignStyles[align],
        className
      )}
    >
      {children}
    </div>
  );
}

// Specialized card variants
interface FeatureCardProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  className?: string;
}

export function FeatureCard({ icon, title, description, className }: FeatureCardProps) {
  return (
    <Card
      variant="default"
      hoverable
      className={cn('p-6 group', className)}
    >
      {icon && (
        <div className="w-12 h-12 rounded-xl bg-gradient-primary-subtle flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
          <span className="text-accent-gradient-from">{icon}</span>
        </div>
      )}
      <h3 className="text-lg font-semibold text-ink mb-2">{title}</h3>
      <p className="text-ink-secondary text-sm leading-relaxed">{description}</p>
    </Card>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({ label, value, trend, icon, className }: StatCardProps) {
  return (
    <Card variant="default" className={cn('p-6', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-ink-secondary mb-1">{label}</p>
          <p className="text-3xl font-bold text-ink">{value}</p>
          {trend && (
            <p
              className={cn(
                'text-sm font-medium mt-2 flex items-center gap-1',
                trend.direction === 'up' ? 'text-status-success' : 'text-status-danger'
              )}
            >
              <span>{trend.direction === 'up' ? '↑' : '↓'}</span>
              <span>{trend.value}%</span>
            </p>
          )}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-paper-sunken flex items-center justify-center">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
