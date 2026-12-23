import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import {
  BrainCircuit,
  Wrench,
  MapPin,
  Clock,
  Layers,
  ArrowRight,
  ShieldAlert,
  Flame,
  AlertTriangle,
  Calendar,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';

export const HazardIntelligencePage: React.FC = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [daysWindow, setDaysWindow] = useState(60);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const [inspectReportId, setInspectReportId] = useState<string | null>(null);

  const fetchIntelligence = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalytics(daysWindow, selectedCategory || undefined);
      setAnalytics(data);
    } catch (err: any) {
      alert(`Failed to load hazard intelligence: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntelligence();
  }, [daysWindow, selectedCategory]);

  return (
    <div className="space-y-7 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Hazard Intelligence & Pattern Discovery
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Macro-level organizational weak-signal synthesis, recurring equipment patterns, and emerging risk clusters.
          </p>
        </div>

        {/* Time Window Filter */}
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-500 font-medium">Window:</span>
          <select
            value={daysWindow}
            onChange={(e) => setDaysWindow(Number(e.target.value))}
            className="py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-neutral-400 outline-none shadow-2xs"
          >
            <option value={30}>Past 30 Days</option>
            <option value={60}>Past 60 Days</option>
            <option value={90}>Past 90 Days</option>
            <option value={180}>Past 6 Months</option>
          </select>
        </div>
      </div>

      {/* Scientific Framework Banner */}
      <div className="bg-white border border-neutral-200 text-neutral-900 p-5 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0 mt-0.5">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 flex items-center space-x-2">
              <span>Heinrich / Bird Safety Pyramid Weak-Signal Correlation</span>
              <span className="text-[10px] px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded border border-neutral-200 font-medium">
                Decision Support
              </span>
            </h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-2xl leading-relaxed">
              Industrial safety literature shows that major severe events are typically preceded by numerous unaddressed unsafe conditions and near-misses. SIF Sentinel extracts and clusters these weak signals before chronic degradation deepens.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/chains')}
          className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shrink-0 transition"
        >
          View Escalation Chains →
        </button>
      </div>

      {/* Grid: 3 Pattern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Top Recurring Hazard Categories */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Top Recurring Hazards
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Most frequent hazard classifications reported over the selected time window.
            </p>

            <div className="space-y-2.5">
              {analytics?.top_hazards?.slice(0, 5).map((hz: any, i: number) => (
                <div
                  key={hz.name}
                  onClick={() => navigate(`/incidents?hazard=${encodeURIComponent(hz.name)}`)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-neutral-100 border border-slate-200/80 cursor-pointer transition"
                >
                  <div className="flex items-center space-x-2 text-xs font-medium text-slate-800 truncate">
                    <span className="font-mono text-[10px] text-slate-400 w-4">#{i + 1}</span>
                    <span className="truncate">{hz.name}</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                    {hz.count} reports
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Traceable to database records</span>
            <span className="text-neutral-900 font-semibold cursor-pointer" onClick={() => navigate('/incidents')}>
              Drill Down →
            </span>
          </div>
        </div>

        {/* Card 2: Recurring Equipment Hotspots */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-900 flex items-center justify-center">
                <Wrench className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Equipment Tag Patterns
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Machinery and assets with multiple correlated unsafe condition observations.
            </p>

            <div className="space-y-2.5">
              {analytics?.top_equipment?.slice(0, 5).map((eq: any, i: number) => (
                <div
                  key={eq.name}
                  onClick={() => navigate(`/incidents?search=${encodeURIComponent(eq.name)}`)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-neutral-100 border border-slate-200/80 cursor-pointer transition"
                >
                  <div className="flex items-center space-x-2 text-xs font-medium text-slate-800 truncate">
                    <span className="font-mono text-[10px] text-slate-400 w-4">#{i + 1}</span>
                    <span className="font-mono font-semibold text-slate-900 truncate">{eq.name}</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-800">
                    {eq.count} logs
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Target for preventive overhaul</span>
            <span className="text-neutral-900 font-semibold cursor-pointer" onClick={() => navigate('/chains')}>
              Inspect Chains →
            </span>
          </div>
        </div>

        {/* Card 3: Location Clustered Risk */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Location Risk Density
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Building departments and plants generating recurring safety observations.
            </p>

            <div className="space-y-2.5">
              {analytics?.top_locations?.slice(0, 5).map((loc: any, i: number) => (
                <div
                  key={loc.name}
                  onClick={() => navigate(`/incidents?search=${encodeURIComponent(loc.name)}`)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-purple-50/70 border border-slate-200/80 cursor-pointer transition"
                >
                  <div className="flex items-center space-x-2 text-xs font-medium text-slate-800 truncate">
                    <span className="font-mono text-[10px] text-slate-400 w-4">#{i + 1}</span>
                    <span className="truncate">{loc.name}</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                    {loc.count} reports
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Spatial density metrics</span>
            <span className="text-neutral-900 font-semibold cursor-pointer" onClick={() => navigate('/incidents')}>
              Filter Area →
            </span>
          </div>
        </div>
      </div>

      {/* Emerging Hazard Patterns (Last 14 Days) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Recently Emerging Hazard Signals (Past 14 Days)
              </h3>
              <p className="text-xs text-slate-500">
                Emerging trends that may require prompt attention before patterns become systemic.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full">
            Early Warning Indicators
          </span>
        </div>

        {analytics?.emerging_hazards && analytics.emerging_hazards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {analytics.emerging_hazards.map((em: any) => (
              <div key={em.name} className="p-3.5 bg-amber-50/40 border border-amber-200/80 rounded-xl">
                <span className="text-xs font-bold text-slate-800 block truncate">{em.name}</span>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-lg font-bold text-amber-700">{em.recent_count}</span>
                  <span className="text-[10px] text-slate-500 font-medium">New in 14d</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-slate-400">
            No anomalous emerging signals in the past 14 days.
          </div>
        )}
      </div>

      {/* Inspect Single Report Modal */}
      {inspectReportId && (
        <IncidentDetailModal
          reportId={inspectReportId}
          onClose={() => setInspectReportId(null)}
          onReportUpdated={() => fetchIntelligence()}
        />
      )}
    </div>
  );
};
