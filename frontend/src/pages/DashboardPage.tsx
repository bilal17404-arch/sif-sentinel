import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  DashboardSummary,
  DashboardCharts,
  RepeatedHazardAlert,
  SafetyReport
} from '../types';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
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

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#782820',
  High: '#96342A',
  Medium: '#8E6215',
  Low: '#A99672',
};

const PIE_COLORS = ['#1F3D2B', '#417155', '#8E6215', '#8B5CF6', '#A99672', '#628B72'];

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FBF8F2',
  border: '1px solid #D9CBB0',
  borderRadius: '8px',
  color: '#1F3D2B',
  boxShadow: '0 6px 18px rgba(31, 61, 43, 0.12)',
  fontSize: '12px',
};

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
    <div className="space-y-7 pb-10">
      {/* Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-forest">
            Safety Overview & Intel
          </h2>
          <p className="text-[13px] text-sand-700 mt-1">
            Real-time industrial observation telemetry, repeated hazard clusters, and remediation metrics.
          </p>
        </div>
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs fs-btn-secondary"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-forest-500 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <button
            onClick={() => navigate('/submit')}
            className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs fs-btn-primary"
          >
            <span>+ Submit Observation</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rust-50 border border-rust-200 text-rust-700 px-4 py-3 rounded-lg text-xs flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => loadDashboardData()} className="underline font-semibold ml-3">
            Retry
          </button>
        </div>
      )}

      {/* 6 Core Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          title="Total Reports"
          value={summary?.total_reports ?? 0}
          subtitle="All recorded events"
          icon={<FileText className="w-4 h-4" />}
          variant="slate"
          loading={loading}
        />
        <MetricCard
          title="Open Incidents"
          value={summary?.open_incidents ?? 0}
          subtitle="Active investigation"
          icon={<AlertTriangle className="w-4 h-4" />}
          variant="amber"
          badge="Active"
          loading={loading}
        />
        <MetricCard
          title="High Priority"
          value={summary?.high_priority_incidents ?? 0}
          subtitle="High & Critical"
          icon={<Flame className="w-4 h-4" />}
          variant="red"
          badge="Urgent"
          loading={loading}
        />
        <MetricCard
          title="Repeated Groups"
          value={summary?.repeated_hazard_groups ?? 0}
          subtitle="Escalation patterns"
          icon={<Link2 className="w-4 h-4" />}
          variant="purple"
          badge="Cluster"
          loading={loading}
        />
        <MetricCard
          title="Pending Actions"
          value={summary?.pending_corrective_actions ?? 0}
          subtitle="Assigned tasks"
          icon={<Clock className="w-4 h-4" />}
          variant="blue"
          loading={loading}
        />
        <MetricCard
          title="Completed"
          value={summary?.completed_corrective_actions ?? 0}
          subtitle="Remediated hazards"
          icon={<CheckCircle2 className="w-4 h-4" />}
          variant="emerald"
          badge="Verified"
          loading={loading}
        />
      </div>

      {/* Repeated Hazard Alerts Section */}
      <div className="fs-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-sand-200">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-electric-50 border border-electric-200 text-electric-700 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-forest">Repeated Hazard Intelligence Alerts</h3>
              <p className="text-xs text-sand-600 mt-0.5">
                Pattern recognition identified recurring observations requiring human safety review
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/chains')}
            className="text-xs font-semibold text-forest hover:text-electric-700 inline-flex items-center space-x-1 transition self-start sm:self-auto"
          >
            <span>View All Escalation Chains</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {alerts.length === 0 ? (
          <div className="text-center py-8 text-xs text-sand-600">
            No repeated hazard clusters detected currently.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-sand-100/70 border border-sand-300 rounded-lg p-4 hover:border-forest-300 hover:bg-white/70 transition-all duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-[11px] font-semibold text-forest bg-sand-50 border border-sand-300 px-2 py-0.5 rounded">
                      {alert.id}
                    </span>
                    <StatusBadge status={alert.review_status} size="sm" />
                  </div>
                  <h4 className="text-[13px] font-bold text-forest leading-snug">
                    {alert.hazard_or_equipment}
                  </h4>
                  <p className="text-xs text-sand-700 mt-1.5 line-clamp-2 leading-relaxed">
                    {alert.explanation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-sand-300/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-3 text-sand-600 text-[11px]">
                    <span className="flex items-center">
                      <Layers className="w-3.5 h-3.5 mr-1 text-forest-500" />
                      {alert.report_count} linked reports
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-forest-500" />
                      Latest: {new Date(alert.latest_observation).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/chains')}
                    className="px-3 py-1 text-[11.5px] fs-btn-secondary"
                  >
                    View Timeline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Reports Over Time */}
        <div className="lg:col-span-2 fs-card p-6">
          <div className="flex items-start justify-between gap-2 mb-5">
            <div>
              <h3 className="text-sm font-bold text-forest">Incident Reports Over Time</h3>
              <p className="text-xs text-sand-600 mt-0.5">
                Timeline of recorded unsafe acts, conditions, and near-misses
              </p>
            </div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-sand-700 bg-sand-100 px-2.5 py-1 rounded border border-sand-300 whitespace-nowrap">
              Database Records
            </span>
          </div>

          <div className="h-64 w-full">
            {charts?.reports_over_time && charts.reports_over_time.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.reports_over_time} margin={{ top: 10, right: 24, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorForest" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1F3D2B" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1F3D2B" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DDD0B5" />
                  <XAxis dataKey="date" tick={{ fontSize: 10.5, fill: '#5A4F3B' }} tickLine={false} axisLine={{ stroke: '#D9CBB0' }} minTickGap={22} />
                  <YAxis tick={{ fontSize: 11, fill: '#5A4F3B' }} allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} itemStyle={{ color: '#1F3D2B', fontWeight: 600 }} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#1F3D2B"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#colorForest)"
                    name="Reports"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-sand-600">
                No time-series data available
              </div>
            )}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="fs-card p-6">
          <div className="mb-5">
            <h3 className="text-sm font-bold text-forest">Incidents by Priority</h3>
            <p className="text-xs text-sand-600 mt-0.5">Severity distribution across database</p>
          </div>

          <div className="h-64 w-full">
            {charts?.priority_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.priority_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DDD0B5" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5A4F3B' }} tickLine={false} axisLine={{ stroke: '#D9CBB0' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5A4F3B' }} allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]} name="Count">
                    {charts.priority_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name ?? ''] || '#1F3D2B'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-sand-600">
                Loading...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Incidents by Category */}
        <div className="fs-card p-6">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-forest">Incident Categories</h3>
            <p className="text-xs text-sand-600 mt-0.5">Unsafe acts vs unsafe conditions</p>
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
                    paddingAngle={2}
                  >
                    {charts.category_distribution.map((_, index) => (
                      <Cell key={`cat-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#5A4F3B' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Corrective Action Status */}
        <div className="fs-card p-6">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-forest">Action Completion Status</h3>
            <p className="text-xs text-sand-600 mt-0.5">Resolution lifecycle of safety actions</p>
          </div>
          <div className="h-56 w-full">
            {charts?.action_status_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.action_status_distribution} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#DDD0B5" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#5A4F3B' }} allowDecimals={false} axisLine={{ stroke: '#D9CBB0' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10.5, fill: '#1F3D2B' }} width={76} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="value" fill="#315E43" radius={[0, 4, 4, 0]} name="Actions" />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Frequently Reported Equipment */}
        <div className="fs-card p-6">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-forest">Frequent Equipment Reports</h3>
            <p className="text-xs text-sand-600 mt-0.5">Top equipment tagged in incidents</p>
          </div>
          <div className="h-56 w-full">
            {charts?.frequent_equipment && charts.frequent_equipment.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.frequent_equipment} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#DDD0B5" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#5A4F3B' }} allowDecimals={false} axisLine={{ stroke: '#D9CBB0' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10.5, fill: '#1F3D2B' }} width={84} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="value" fill="#1F3D2B" radius={[0, 4, 4, 0]} name="Incidents" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-sand-600">
                No equipment tags yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Safety Reports Table */}
      <div className="fs-card overflow-hidden">
        <div className="px-6 py-4 border-b border-sand-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-forest">Recent Safety Reports</h3>
            <p className="text-xs text-sand-600 mt-0.5">Latest recorded workplace safety observations</p>
          </div>
          <button
            onClick={() => navigate('/incidents')}
            className="text-xs font-semibold text-forest hover:text-electric-700 inline-flex items-center space-x-1 transition whitespace-nowrap"
          >
            <span>All Incidents & Filters</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sand-100 text-sand-700 uppercase tracking-[0.08em] font-semibold text-[10px] border-b border-sand-300">
              <tr>
                <th className="py-3 px-4">Report ID</th>
                <th className="py-3 px-3">Title & Hazard</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Equipment</th>
                <th className="py-3 px-3">Priority</th>
                <th className="py-3 px-3">Observed</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 text-forest">
              {recentReports.map((r) => (
                <tr key={r.id} className="hover:bg-sand-100/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-forest whitespace-nowrap">
                    {r.id}
                  </td>
                  <td className="py-3 px-3 max-w-[220px]">
                    <span className="font-semibold text-forest block truncate">{r.title}</span>
                    <span className="text-[11px] text-sand-600 block mt-0.5 truncate">{r.hazard_category}</span>
                  </td>
                  <td className="py-3 px-3 text-sand-700 truncate max-w-[140px]">
                    {r.location}
                  </td>
                  <td className="py-3 px-3 text-forest whitespace-nowrap">
                    {r.equipment && r.equipment !== 'N/A' ? (
                      <span className="inline-flex items-center font-mono text-[11px] bg-sand-100 border border-sand-300 text-forest px-2 py-0.5 rounded">
                        <Wrench className="w-3 h-3 mr-1 text-forest-500" />
                        {r.equipment}
                      </span>
                    ) : (
                      <span className="text-sand-500 italic">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PriorityBadge priority={r.priority} size="sm" />
                  </td>
                  <td className="py-3.5 px-4 text-sand-700 whitespace-nowrap">
                    {new Date(r.observed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={r.status} size="sm" />
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      onClick={() => setSelectedReportId(r.id)}
                      className="text-xs font-semibold text-forest hover:text-electric-700 hover:underline transition"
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
