import React from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, className }) => {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center py-12 px-6', className)}>
      <div className="p-4 bg-primary-50 rounded-2xl text-primary-600 mb-4">
        {icon}
      </div>
      <h3 className="font-display font-semibold text-lg text-surface-800 mb-1">{title}</h3>
      <p className="text-sm text-surface-500 max-w-sm mb-5">{description}</p>
      {action}
    </div>
  );
};