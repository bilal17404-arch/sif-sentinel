import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import {
  BrainCircuit,
  Wrench,
  MapPin,
  Flame,
  Sparkles
} from 'lucide-react';

export const HazardIntelligencePage: React.FC = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [daysWindow, setDaysWindow] = useState(60);
  const [selectedCategory] = useState<string>('');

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
    <div className="space-y-7 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-forest">
            Hazard Intelligence & Pattern Discovery
          </h2>
          <p className="text-[13px] text-sand-700 mt-1">
            Macro-level organizational weak-signal synthesis, recurring equipment patterns, and emerging risk clusters.
          </p>
        </div>

        {/* Time Window Filter */}
        <div className="flex items-center space-x-2 text-xs shrink-0">
          <span className="text-sand-700 font-semibold">Window:</span>
          <select
            value={daysWindow}
            onChange={(e) => setDaysWindow(Number(e.target.value))}
            className="py-2 px-3 text-xs font-semibold fs-input"
          >
            <option value={30}>Past 30 Days</option>
            <option value={60}>Past 60 Days</option>
            <option value={90}>Past 90 Days</option>
            <option value={180}>Past 6 Months</option>
          </select>
        </div>
      </div>

      {/* Scientific Framework Banner — Executive Forest Green Anchor */}
      <div className="bg-forest text-sand border border-forest-700 p-6 rounded-xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start space-x-4">
          <div className="w-11 h-11 rounded-lg bg-forest-700 border border-sand/25 flex items-center justify-center text-sand shrink-0 mt-0.5">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-sand flex flex-wrap items-center gap-2">
              <span>Heinrich / Bird Safety Pyramid Weak-Signal Correlation</span>
              <span className="text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 bg-forest-900/70 text-sand border border-electric-500/60 rounded font-semibold">
                Decision Support
              </span>
            </h3>
            <p className="text-xs text-sand/75 mt-1.5 max-w-2xl leading-relaxed">
              Industrial safety literature shows that major severe events are typically preceded by numerous unaddressed unsafe conditions and near-misses. SIF Sentinel extracts and clusters these weak signals before chronic degradation deepens.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/chains')}
          className="px-4 py-2.5 bg-sand text-forest hover:bg-sand-50 rounded-lg text-xs font-bold shrink-0 transition self-start md:self-auto"
        >
          View Escalation Chains →
        </button>
      </div>

      {/* Grid: 3 Pattern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Top Recurring Hazard Categories */}
        <div className="fs-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-rust-50 border border-rust-200 text-rust-600 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-forest">
                Top Recurring Hazards
              </h3>
            </div>
            <p className="text-xs text-sand-600 mb-4 leading-relaxed">
              Most frequent hazard classifications reported over the selected time window.
            </p>

            {loading ? (
              <div className="py-6 text-center text-xs text-sand-600">Loading hazards...</div>
            ) : (
              <div className="space-y-2">
                {analytics?.top_hazards?.slice(0, 5).map((hz: any, i: number) => (
                  <div
                    key={hz.name}
                    onClick={() => navigate(`/incidents?hazard=${encodeURIComponent(hz.name)}`)}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-sand-100/70 hover:bg-sand-100 border border-sand-300 hover:border-forest-300 cursor-pointer transition"
                  >
                    <div className="flex items-center space-x-2 text-xs font-medium text-forest min-w-0">
                      <span className="font-mono text-[10.5px] text-sand-600 w-5 shrink-0">#{i + 1}</span>
                      <span className="truncate">{hz.name}</span>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-rust-50 text-rust-700 border border-rust-200 whitespace-nowrap shrink-0">
                      {hz.count} reports
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-sand-200 text-[11px] text-sand-600 flex items-center justify-between">
            <span>Traceable to database records</span>
            <button
              onClick={() => navigate('/incidents')}
              className="text-forest hover:text-electric-700 font-semibold transition"
            >
              Drill Down →
            </button>
          </div>
        </div>

        {/* Card 2: Recurring Equipment Hotspots */}
        <div className="fs-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-sand-100 border border-sand-300 text-forest flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-forest">
                Equipment Tag Patterns
              </h3>
            </div>
            <p className="text-xs text-sand-600 mb-4 leading-relaxed">
              Machinery and assets with multiple correlated unsafe condition observations.
            </p>

            {loading ? (
              <div className="py-6 text-center text-xs text-sand-600">Loading equipment...</div>
            ) : (
              <div className="space-y-2">
                {analytics?.top_equipment?.slice(0, 5).map((eq: any, i: number) => (
                  <div
                    key={eq.name}
                    onClick={() => navigate(`/incidents?search=${encodeURIComponent(eq.name)}`)}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-sand-100/70 hover:bg-sand-100 border border-sand-300 hover:border-forest-300 cursor-pointer transition"
                  >
                    <div className="flex items-center space-x-2 text-xs min-w-0">
                      <span className="font-mono text-[10.5px] text-sand-600 w-5 shrink-0">#{i + 1}</span>
                      <span className="font-mono font-semibold text-forest truncate">{eq.name}</span>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-forest-50 text-forest border border-forest-200 whitespace-nowrap shrink-0">
                      {eq.count} logs
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-sand-200 text-[11px] text-sand-600 flex items-center justify-between">
            <span>Target for preventive overhaul</span>
            <button
              onClick={() => navigate('/chains')}
              className="text-forest hover:text-electric-700 font-semibold transition"
            >
              Inspect Chains →
            </button>
          </div>
        </div>

        {/* Card 3: Location Risk Density */}
        <div className="fs-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-electric-50 border border-electric-200 text-electric-700 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-forest">
                Location Risk Density
              </h3>
            </div>
            <p className="text-xs text-sand-600 mb-4 leading-relaxed">
              Building departments and plants generating recurring safety observations.
            </p>

            {loading ? (
              <div className="py-6 text-center text-xs text-sand-600">Loading locations...</div>
            ) : (
              <div className="space-y-2">
                {analytics?.top_locations?.slice(0, 5).map((loc: any, i: number) => (
                  <div
                    key={loc.name}
                    onClick={() => navigate(`/incidents?search=${encodeURIComponent(loc.name)}`)}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-sand-100/70 hover:bg-sand-100 border border-sand-300 hover:border-electric-400 cursor-pointer transition"
                  >
                    <div className="flex items-center space-x-2 text-xs font-medium text-forest min-w-0">
                      <span className="font-mono text-[10.5px] text-sand-600 w-5 shrink-0">#{i + 1}</span>
                      <span className="truncate">{loc.name}</span>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-electric-50 text-electric-700 border border-electric-200 whitespace-nowrap shrink-0">
                      {loc.count} reports
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-sand-200 text-[11px] text-sand-600 flex items-center justify-between">
            <span>Spatial density metrics</span>
            <button
              onClick={() => navigate('/incidents')}
              className="text-forest hover:text-electric-700 font-semibold transition"
            >
              Filter Area →
            </button>
          </div>
        </div>
      </div>

      {/* Emerging Hazard Signals */}
      <div className="fs-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-sand-200">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-ochre-50 border border-ochre-200 text-ochre-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-forest">
                Recently Emerging Hazard Signals (Past 14 Days)
              </h3>
              <p className="text-xs text-sand-600 mt-0.5">
                Emerging trends that may require prompt attention before patterns become systemic.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 bg-ochre-50 text-ochre-700 border border-ochre-200 rounded-md">
            Early Warning Indicators
          </span>
        </div>

        {analytics?.emerging_hazards && analytics.emerging_hazards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {analytics.emerging_hazards.map((em: any) => (
              <div key={em.name} className="p-4 bg-sand-100/70 border border-sand-300 rounded-lg hover:border-ochre-200 transition">
                <span className="text-xs font-bold text-forest block truncate">{em.name}</span>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-ochre-700 font-mono">{em.recent_count}</span>
                  <span className="text-[10.5px] text-sand-600 font-medium">New in 14d</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-sand-600">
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
