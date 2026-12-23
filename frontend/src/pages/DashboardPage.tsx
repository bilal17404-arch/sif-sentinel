import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  DashboardSummary,
  DashboardCharts,
  RepeatedHazardAlert,
  SafetyReport,
  HazardMatch
} from '../types';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import { MatchingEvidenceModal } from '../components/MatchingEvidenceModal';
import {
  FileText,
  AlertTriangle,
  Flame,
  Link2,
  Clock,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
  TrendingUp,
  MapPin,
  Wrench,
  Layers,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const PRIORITY_COLORS = {
  Critical: '#ef4444',
  High: '#f43f5e',
  Medium: '#f59e0b',
  Low: '#64748b'
};

const PIE_COLORS = ['#404040', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [charts, setCharts] = useState<DashboardCharts | null>(null);
  const [alerts, setAlerts] = useState<RepeatedHazardAlert[]>([]);
  const [recentReports, setRecentReports] = useState<SafetyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [selectedAlertForChain, setSelectedAlertForChain] = useState<string | null>(null);

  const loadDashboardData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [sumData, chartData, alertData, rptData] = await Promise.all([
        api.getDashboardSummary(),
        api.getDashboardCharts(),
        api.getRepeatedAlerts(),
        api.getReports({ page: 1, page_size: 6, sort_by: 'observed_at', sort_order: 'desc' })
      ]);

      setSummary(sumData);
      setCharts(chartData);
      setAlerts(alertData);
      setRecentReports(rptData.items);
    } catch (err: any) {
      setError(err.message || 'Failed to load safety dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <div className="space-y-7 pb-12">
      {/* Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Safety Overview & Intel</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time industrial observation telemetry, repeated hazard clusters, and remediation metrics.
          </p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <button
            onClick={() => navigate('/submit')}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white shadow-xs transition"
          >
            <span>+ Submit Observation</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => loadDashboardData()} className="underline font-semibold ml-3">
            Retry
          </button>
        </div>
      )}

      {/* 6 Core Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard
          title="Total Reports"
          value={summary?.total_reports ?? 0}
          subtitle="All recorded events"
          icon={<FileText className="w-5 h-5" />}
          variant="slate"
          loading={loading}
        />
        <MetricCard
          title="Open Incidents"
          value={summary?.open_incidents ?? 0}
          subtitle="Active investigation"
          icon={<AlertTriangle className="w-5 h-5" />}
          variant="amber"
          badge="In Progress"
          loading={loading}
        />
        <MetricCard
          title="High Priority"
          value={summary?.high_priority_incidents ?? 0}
          subtitle="High & Critical"
          icon={<Flame className="w-5 h-5" />}
          variant="red"
          badge="Urgent"
          loading={loading}
        />
        <MetricCard
          title="Repeated Groups"
          value={summary?.repeated_hazard_groups ?? 0}
          subtitle="Escalation patterns"
          icon={<Link2 className="w-5 h-5" />}
          variant="purple"
          badge="AI Cluster"
          loading={loading}
        />
        <MetricCard
          title="Pending Actions"
          value={summary?.pending_corrective_actions ?? 0}
          subtitle="Assigned tasks"
          icon={<Clock className="w-5 h-5" />}
          variant="blue"
          loading={loading}
        />
        <MetricCard
          title="Completed"
          value={summary?.completed_corrective_actions ?? 0}
          subtitle="Remediated hazards"
          icon={<CheckCircle2 className="w-5 h-5" />}
          variant="emerald"
          badge="Verified"
          loading={loading}
        />
      </div>

      {/* REPEATED HAZARD ALERTS SECTION */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Repeated Hazard Intelligence Alerts</h3>
              <p className="text-xs text-slate-500">
                Pattern recognition identified recurring observations requiring human safety review
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/chains')}
            className="text-xs font-semibold text-neutral-900 hover:text-neutral-950 flex items-center space-x-1"
          >
            <span>View All Escalation Chains</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {alerts.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400">
            No repeated hazard clusters detected currently.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 hover:border-purple-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                      {alert.id}
                    </span>
                    <StatusBadge status={alert.review_status} size="sm" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">
                    {alert.hazard_or_equipment}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {alert.explanation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3 text-slate-500 text-[11px]">
                    <span className="flex items-center">
                      <Layers className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      {alert.report_count} linked reports
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      Latest: {new Date(alert.latest_observation).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/chains')}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition shadow-2xs"
                  >
                    View Timeline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Reports Over Time */}
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Incident Reports Over Time</h3>
              <p className="text-xs text-slate-500">Timeline of recorded unsafe acts, conditions, and near-misses</p>
            </div>
            <span className="text-[11px] font-medium text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
              Database Records
            </span>
          </div>

          <div className="h-64 w-full">
            {charts?.reports_over_time && charts.reports_over_time.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.reports_over_time} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#404040" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#404040" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '12px' }}
                    itemStyle={{ color: '#171717' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#171717" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" name="Reports" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No time-series data available</div>
            )}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Incidents by Priority</h3>
            <p className="text-xs text-slate-500">Severity distribution across database</p>
          </div>

          <div className="h-64 w-full">
            {charts?.priority_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.priority_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Count">
                    {charts.priority_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name as keyof typeof PRIORITY_COLORS] || '#404040'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading...</div>
            )}
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2: Categories & Frequent Locations / Equipment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Incidents by Category */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">Incident Categories</h3>
            <p className="text-xs text-slate-500">Unsafe acts vs unsafe conditions</p>
          </div>
          <div className="h-56 w-full">
            {charts?.category_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.category_distribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {charts.category_distribution.map((_, index) => (
                      <Cell key={`cat-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Corrective Action Status */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">Action Completion Status</h3>
            <p className="text-xs text-slate-500">Resolution lifecycle of safety actions</p>
          </div>
          <div className="h-56 w-full">
            {charts?.action_status_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.action_status_distribution} layout="vertical" margin={{ top: 5, right: 15, left: 15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={75} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '11px' }} />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} name="Actions" />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Frequently Reported Equipment */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">Frequent Equipment Reports</h3>
            <p className="text-xs text-slate-500">Top equipment tagged in incidents</p>
          </div>
          <div className="h-56 w-full">
            {charts?.frequent_equipment && charts.frequent_equipment.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.frequent_equipment} layout="vertical" margin={{ top: 5, right: 15, left: 15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={80} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '11px' }} />
                  <Bar dataKey="value" fill="#525252" radius={[0, 4, 4, 0]} name="Incidents" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No equipment tags yet</div>
            )}
          </div>
        </div>
      </div>

      {/* RECENT REPORTS DATA TABLE */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Safety Reports</h3>
            <p className="text-xs text-slate-500">Latest recorded workplace safety observations</p>
          </div>
          <button
            onClick={() => navigate('/incidents')}
            className="text-xs font-semibold text-neutral-900 hover:text-neutral-950 flex items-center space-x-1"
          >
            <span>All Incidents & Filters</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Report ID</th>
                <th className="py-3 px-4">Title & Hazard</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Equipment</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Observed</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {recentReports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {r.id}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <span className="font-semibold text-slate-900 block truncate">{r.title}</span>
                    <span className="text-[11px] text-neutral-900 block">{r.hazard_category}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 truncate max-w-[150px]">
                    {r.location}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {r.equipment && r.equipment !== 'N/A' ? (
                      <span className="inline-flex items-center font-mono text-[11px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        <Wrench className="w-3 h-3 mr-1 text-slate-400" />
                        {r.equipment}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <PriorityBadge priority={r.priority} size="sm" />
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                    {new Date(r.observed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={r.status} size="sm" />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedReportId(r.id)}
                      className="text-xs font-semibold text-neutral-900 hover:text-neutral-950 hover:underline"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incident Detail Modal */}
      {selectedReportId && (
        <IncidentDetailModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
          onReportUpdated={() => loadDashboardData(true)}
        />
      )}
    </div>
  );
};
