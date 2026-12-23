import React from 'react';
import { Priority } from '../types';
import { AlertCircle, AlertTriangle, Info, Flame } from 'lucide-react';

interface PriorityBadgeProps {
  priority: Priority | string;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'md' }) => {
  const getBadgeConfig = () => {
    switch (priority) {
      case 'Critical':
        return {
          bg: 'bg-red-50 text-red-700 border-red-200',
          icon: <Flame className="w-3.5 h-3.5 mr-1 text-red-600" />
        };
      case 'High':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: <AlertCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />
        };
      case 'Medium':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
        };
      case 'Low':
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <Info className="w-3.5 h-3.5 mr-1 text-slate-500" />
        };
    }
  };

  const { bg, icon } = getBadgeConfig();
  const px = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${bg} ${px}`}>
      {icon}
      {priority}
    </span>
  );
};
