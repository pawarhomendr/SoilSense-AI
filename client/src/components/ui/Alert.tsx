import React from 'react';
import { cn } from '@/utils/cn';

interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error' | 'demo';
  title?: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export const Alert: React.FC<AlertProps> = ({ variant = 'info', title, children, className, icon }) => {
  const variants = {
    info: 'bg-sky-50 border-sky-200 text-sky-900',
    success: 'bg-primary-50 border-primary-200 text-primary-900',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    error: 'bg-red-50 border-red-200 text-red-900',
    demo: 'bg-purple-50 border-purple-200 text-purple-900',
  };

  return (
    <div className={cn('rounded-xl border p-4 flex gap-3', variants[variant], className)} role="alert">
      {icon && <div className="flex-shrink-0 mt-0.5">{icon}</div>}
      <div>
        {title && <p className="font-semibold text-sm mb-1">{title}</p>}
        <div className="text-sm opacity-90">{children}</div>
      </div>
    </div>
  );
};