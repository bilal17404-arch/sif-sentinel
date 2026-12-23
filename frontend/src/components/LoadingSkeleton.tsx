import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full animate-pulse divide-y divide-sand-200">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="py-4 px-5 flex items-center justify-between gap-4">
          <div className="h-4 bg-sand-200 rounded w-20" />
          <div className="h-4 bg-sand-200 rounded w-1/3" />
          <div className="h-4 bg-sand-200 rounded w-24" />
          <div className="h-4 bg-sand-200 rounded w-16" />
          <div className="h-4 bg-sand-200 rounded w-20" />
          <div className="h-6 bg-sand-200 rounded w-16" />
        </div>
      ))}
    </div>
  );
};

export const ChartSkeleton: React.FC = () => {
  return (
    <div className="w-full h-64 bg-sand-100 border border-sand-300 rounded-xl animate-pulse flex items-center justify-center text-xs font-medium text-sand-600">
      Loading chart analytics...
    </div>
  );
};
