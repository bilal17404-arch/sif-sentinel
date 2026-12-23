import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Link2,
  BrainCircuit,
  CheckSquare,
  TrendingUp,
  Settings,
  Shield,
  X
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/submit', label: 'Submit Safety Report', icon: <PlusCircle className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/incidents', label: 'Incident History', icon: <History className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/chains', label: 'Safety Escalation Chain', icon: <Link2 className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/intelligence', label: 'Hazard Intelligence', icon: <BrainCircuit className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/actions', label: 'Corrective Actions', icon: <CheckSquare className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/analytics', label: 'Analytics & Trends', icon: <TrendingUp className="w-[17px] h-[17px] shrink-0" /> },
    { to: '/settings', label: 'Settings / About', icon: <Settings className="w-[17px] h-[17px] shrink-0" /> },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-forest text-sand flex flex-col shrink-0 border-r border-forest-700/70 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
        mobileOpen ? 'translate-x-0 shadow-modal' : '-translate-x-full'
      }`}
    >
      {/* Prominent Brand / Logo Area */}
      <div className="h-[72px] flex items-center justify-between px-5 border-b border-sand/15 bg-forest-900/50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-forest-700 border border-sand/30 flex items-center justify-center text-sand shrink-0 shadow-sm">
            <Shield className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-sand tracking-[0.06em] text-[14px]">
                SIF SENTINEL
              </span>
            </div>
            <span className="text-[10.5px] uppercase tracking-[0.12em] text-sand/65 block font-medium mt-0.5">
              Safety Intelligence
            </span>
          </div>
        </div>

        {/* Mobile close button */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-sand/70 hover:text-sand hover:bg-forest-700 transition"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto sidebar-scroll">
        <div className="px-3 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sand/45">
          Safety Operations
        </div>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `relative flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-[13px] transition-all duration-150 ${
                isActive
                  ? 'bg-forest-700 text-sand font-semibold'
                  : 'text-sand/75 font-medium hover:text-sand hover:bg-forest-700/50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-electric-500"
                    aria-hidden="true"
                  />
                )}
                <span className={isActive ? 'text-sand' : 'text-sand/70'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer Status Card */}
      <div className="p-4 m-3 rounded-lg bg-forest-900/60 border border-sand/15 text-[11px]">
        <div className="flex items-center justify-between text-sand font-semibold mb-1.5">
          <span className="tracking-wide">EHS Portal v1.0</span>
          <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono text-sand/90 bg-forest-700/80 border border-sand/20 px-2 py-0.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>ACTIVE</span>
          </span>
        </div>
        <p className="text-sand/60 text-[10.5px] leading-relaxed">
          Decision-support platform for industrial safety observation analysis.
        </p>
      </div>
    </aside>
  );
};
