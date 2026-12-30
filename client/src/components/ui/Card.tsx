import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, hoverable = false, className, ...props }) => {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl shadow-card border border-surface-100',
        hoverable && 'hover:shadow-elevated transition-shadow duration-300',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ title: string; subtitle?: string; icon?: React.ReactNode; className?: string }> = ({
  title,
  subtitle,
  icon,
  className,
}) => (
  <div className={cn('flex items-start gap-3 p-5 pb-0', className)}>
    {icon && <div className="p-2 bg-primary-50 rounded-xl text-primary-700">{icon}</div>}
    <div>
      <h3 className="font-display font-semibold text-lg text-surface-900">{title}</h3>
      {subtitle && <p className="text-sm text-surface-500 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('p-5 pt-4', className)}>{children}</div>
);