import React from 'react';
import { IncidentStatus, ActionStatus, ChainReviewStatus } from '../types';

interface StatusBadgeProps {
  status: IncidentStatus | ActionStatus | ChainReviewStatus | string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getStyles = () => {
    switch (status) {
      case 'Open':
      case 'Requires Review':
        return 'bg-ochre-50 text-ochre-700 border-ochre-200';
      case 'Under Review':
      case 'Under Investigation':
      case 'In Progress':
        return 'bg-electric-50 text-electric-700 border-electric-200';
      case 'Action Assigned':
      case 'Mitigation In Progress':
        return 'bg-sand-100 text-forest border-sand-400';
      case 'Resolved':
      case 'Verified Resolved':
      case 'Completed':
        return 'bg-forest-50 text-forest border-forest-200';
      case 'Closed':
      case 'Dismissed':
        return 'bg-sand-100 text-sand-700 border-sand-300';
      case 'Overdue':
        return 'bg-rust-50 text-rust-700 border-rust-200 font-semibold';
      case 'Pending':
        return 'bg-ochre-50 text-ochre-700 border-ochre-200';
      default:
        return 'bg-sand-100 text-forest border-sand-300';
    }
  };

  const px = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-md border whitespace-nowrap ${getStyles()} ${px}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-80" />
      {status}
    </span>
  );
};
