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
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Under Review':
      case 'Under Investigation':
      case 'In Progress':
        return 'bg-neutral-100 text-neutral-800 border-neutral-300';
      case 'Action Assigned':
      case 'Mitigation In Progress':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Resolved':
      case 'Verified Resolved':
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Closed':
      case 'Dismissed':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Overdue':
        return 'bg-rose-50 text-rose-700 border-rose-200 font-semibold animate-pulse';
      case 'Pending':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const px = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${getStyles()} ${px}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 fill-current bg-current opacity-70" />
      {status}
    </span>
  );
};
