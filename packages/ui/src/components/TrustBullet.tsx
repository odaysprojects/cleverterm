import React from 'react';
import { cn } from '../utils/cn';

interface TrustBulletProps {
  icon: React.ReactNode;
  text: string;
  className?: string;
}

export function TrustBullet({ icon, text, className }: TrustBulletProps) {
  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <span className="flex-shrink-0 text-green-600">{icon}</span>
      <span className="text-sm text-gray-700">{text}</span>
    </div>
  );
}

interface TrustBulletsProps {
  bullets: Array<{ icon: React.ReactNode; text: string }>;
  className?: string;
}

export function TrustBullets({ bullets, className }: TrustBulletsProps) {
  return (
    <div className={cn('flex flex-wrap gap-4', className)}>
      {bullets.map((bullet, index) => (
        <TrustBullet key={index} icon={bullet.icon} text={bullet.text} />
      ))}
    </div>
  );
}