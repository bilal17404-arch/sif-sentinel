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
          bg: 'bg-rust-100 text-rust-700 border-rust-200 font-semibold',
          icon: <Flame className="w-3 h-3 mr-1 text-rust-600" />
        };
      case 'High':
        return {
          bg: 'bg-rust-50 text-rust-700 border-rust-200',
          icon: <AlertCircle className="w-3 h-3 mr-1 text-rust-600" />
        };
      case 'Medium':
        return {
          bg: 'bg-ochre-50 text-ochre-700 border-ochre-200',
          icon: <AlertTriangle className="w-3 h-3 mr-1 text-ochre-600" />
        };
      case 'Low':
      default:
        return {
          bg: 'bg-sand-100 text-sand-700 border-sand-300',
          icon: <Info className="w-3 h-3 mr-1 text-sand-600" />
        };
    }
  };

  const { bg, icon } = getBadgeConfig();
  const px = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-md border whitespace-nowrap ${bg} ${px}`}>
      {icon}
      {priority}
    </span>
  );
};
