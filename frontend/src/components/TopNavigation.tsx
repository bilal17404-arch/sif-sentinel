import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Calendar } from 'lucide-react';

interface TopNavigationProps {
  onSearchGlobal?: (query: string) => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchVal, setSearchVal] = useState('');

  const getPageInfo = () => {
    switch (location.pathname) {
      case '/':
        return { title: 'Industrial Safety Dashboard', breadcrumb: 'Platform / Overview' };
      case '/submit':
        return { title: 'Submit Safety Observation', breadcrumb: 'Reports / New Observation' };
      case '/incidents':
        return { title: 'Incident Management & Records', breadcrumb: 'Reports / Incident History' };
      case '/chains':
        return { title: 'Safety Escalation Chains', breadcrumb: 'Intelligence / Escalation Patterns' };
      case '/intelligence':
        return { title: 'Hazard Intelligence & Patterns', breadcrumb: 'Intelligence / Pattern Discovery' };
      case '/actions':
        return { title: 'Corrective Action Management', breadcrumb: 'Remediation / Corrective Actions' };
      case '/analytics':
        return { title: 'Safety Analytics & Trends', breadcrumb: 'Analytics / Incident Metrics' };
      case '/settings':
        return { title: 'System Settings & Configuration', breadcrumb: 'System / Configuration' };
      default:
        return { title: 'SIF Sentinel', breadcrumb: 'Platform' };
    }
  };

  const { title, breadcrumb } = getPageInfo();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/incidents?search=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  const todayStr = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="h-16 bg-white border-b border-neutral-200 px-8 flex items-center justify-between sticky top-0 z-30">
      {/* Title & Breadcrumbs */}
      <div>
        <div className="text-[11px] font-medium text-slate-400 tracking-wide uppercase">
          {breadcrumb}
        </div>
        <h1 className="text-base font-bold text-slate-900 tracking-tight leading-tight">
          {title}
        </h1>
      </div>

      {/* Global Actions Bar */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Global Search */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search equipment, hazard, report ID..."
            className="w-64 pl-9 pr-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 placeholder-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:border-neutral-400 transition"
          />
        </form>

        {/* Date Display */}
        <div className="hidden lg:flex items-center space-x-1.5 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/70">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{todayStr}</span>
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/chains')}
          title="Active Escalation Chains"
          className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>

        {/* User Profile */}
        <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800 font-bold text-xs">
            SR
          </div>
          <div className="hidden sm:block text-left">
            <span className="block text-xs font-semibold text-slate-800 leading-none">Safety Reviewer</span>
            <span className="block text-[10px] text-slate-400 leading-none mt-1">Industrial EHS Portal</span>
          </div>
        </div>
      </div>
    </header>
  );
};
