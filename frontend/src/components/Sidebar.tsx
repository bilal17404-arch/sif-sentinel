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
  Shield
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/submit', label: 'Submit Safety Report', icon: <PlusCircle className="w-4 h-4" /> },
    { to: '/incidents', label: 'Incident History', icon: <History className="w-4 h-4" /> },
    { to: '/chains', label: 'Safety Escalation Chain', icon: <Link2 className="w-4 h-4" /> },
    { to: '/intelligence', label: 'Hazard Intelligence', icon: <BrainCircuit className="w-4 h-4" /> },
    { to: '/actions', label: 'Corrective Actions', icon: <CheckSquare className="w-4 h-4" /> },
    { to: '/analytics', label: 'Analytics & Trends', icon: <TrendingUp className="w-4 h-4" /> },
    { to: '/settings', label: 'Settings / About', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-white text-neutral-700 flex flex-col shrink-0 border-r border-neutral-200 min-h-screen">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-neutral-200 bg-white">
        <div className="w-9 h-9 rounded-xl bg-neutral-900 flex items-center justify-center text-white shadow-xs mr-3 shrink-0">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-1.5">
            <span className="font-bold text-neutral-900 tracking-tight text-sm">SIF SENTINEL</span>
            <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 bg-neutral-100 text-neutral-600 border border-neutral-200 rounded">
              v1.0
            </span>
          </div>
          <span className="text-[11px] text-neutral-500 block font-normal">Safety Intelligence</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Core Platform
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-neutral-100 text-neutral-950 font-semibold border border-neutral-200/80 shadow-2xs'
                  : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50 border border-transparent'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* System Status in footer */}
      <div className="p-4 m-3 rounded-xl bg-neutral-50 border border-neutral-200 text-[11px]">
        <div className="flex items-center justify-between text-neutral-800 font-semibold mb-1">
          <span>Decision Support</span>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-mono">ONLINE</span>
        </div>
        <p className="text-neutral-500 text-[10px] leading-tight">
          Industrial Safety Intelligence
        </p>
        <p className="text-neutral-400 text-[10px] mt-1 italic">
          NLP Weak-Signal Engine
        </p>
      </div>
    </aside>
  );
};
