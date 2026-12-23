import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Calendar, Menu, Shield } from 'lucide-react';

interface TopNavigationProps {
  onSearchGlobal?: (query: string) => void;
  onOpenMobileMenu?: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({ onOpenMobileMenu }) => {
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
    <header className="h-[72px] bg-forest text-sand border-b border-forest-700/80 px-4 sm:px-6 lg:px-10 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Mobile Menu + Page Title & Breadcrumb */}
      <div className="flex items-center space-x-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-sand/85 hover:text-sand hover:bg-forest-700 transition"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Mobile compact emblem */}
        <div className="hidden sm:flex lg:hidden w-8 h-8 rounded-lg bg-forest-700 border border-sand/25 items-center justify-center text-sand shrink-0">
          <Shield className="w-4 h-4" />
        </div>

        <div className="min-w-0">
          <div className="text-[10.5px] font-medium text-sand/55 tracking-[0.12em] uppercase truncate">
            {breadcrumb}
          </div>
          <h1 className="text-[15px] sm:text-base font-bold text-sand tracking-tight leading-snug truncate">
            {title}
          </h1>
        </div>
      </div>

      {/* Right: Search, Date, Notifications & Profile */}
      <div className="flex items-center space-x-2.5 sm:space-x-3.5 shrink-0">
        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <Search className="w-4 h-4 text-sand/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search equipment, hazard, report ID..."
            className="w-56 xl:w-72 pl-9 pr-3.5 py-2 text-xs bg-forest-900/65 border border-sand/25 rounded-lg text-sand placeholder-sand/50 focus:bg-forest-900 focus:outline-none focus:border-electric-500 focus:ring-2 focus:ring-electric-500/25 transition-all"
          />
        </form>

        {/* Current Date Pill */}
        <div className="hidden xl:flex items-center space-x-2 text-xs font-medium text-sand/85 bg-forest-900/50 px-3 py-2 rounded-lg border border-sand/20">
          <Calendar className="w-3.5 h-3.5 text-sand/65" />
          <span>{todayStr}</span>
        </div>

        {/* Notifications */}
        <button
          onClick={() => navigate('/chains')}
          title="Active Escalation Chains"
          className="relative p-2.5 rounded-lg text-sand/85 hover:text-sand bg-forest-900/40 hover:bg-forest-700 border border-sand/20 transition-all focus:outline-none focus:ring-2 focus:ring-electric-500/35"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-electric-500 ring-2 ring-forest" />
        </button>

        {/* User Profile */}
        <div className="flex items-center space-x-2.5 pl-3 border-l border-sand/20">
          <div className="w-9 h-9 rounded-lg bg-forest-700 border border-sand/30 flex items-center justify-center text-sand font-semibold text-xs tracking-wide shrink-0">
            SR
          </div>
          <div className="hidden sm:block text-left leading-tight">
            <span className="block text-xs font-semibold text-sand">Safety Reviewer</span>
            <span className="block text-[10.5px] text-sand/60 mt-0.5">Industrial EHS Portal</span>
          </div>
        </div>
      </div>
    </header>
  );
};
