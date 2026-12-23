import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ChartSkeleton } from '../components/LoadingSkeleton';
import {
  Filter,
  RefreshCw,
  Calendar
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#1F3D2B', '#417155', '#8E6215', '#96342A', '#8B5CF6', '#A99672', '#628B72'];

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FBF8F2',
  border: '1px solid #D9CBB0',
  borderRadius: '8px',
  color: '#1F3D2B',
  boxShadow: '0 6px 18px rgba(31, 61, 43, 0.12)',
  fontSize: '12px',
};

export const AnalyticsTrendsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [daysWindow, setDaysWindow] = useState(90);
  const [reportCategory, setReportCategory] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.getAnalytics(daysWindow, reportCategory || undefined);
      setData(res);
    } catch (err: any) {
      alert(`Failed to load analytics: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [daysWindow, reportCategory]);

  return (
    <div className="space-y-7 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-forest">
            Safety Analytics & Trends
          </h2>
          <p className="text-[13px] text-sand-700 mt-1">
            Statistical aggregation of workplace safety observations, resolution velocity, and hazard patterns.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center space-x-2 text-xs text-forest bg-sand-50 border border-sand-300 rounded-lg px-3 py-2 shadow-card">
            <Calendar className="w-3.5 h-3.5 text-forest-500" />
            <select
              value={daysWindow}
              onChange={(e) => setDaysWindow(Number(e.target.value))}
              className="bg-transparent font-semibold outline-none text-forest"
            >
              <option value={30}>Past 30 Days</option>
              <option value={60}>Past 60 Days</option>
              <option value={90}>Past 90 Days</option>
              <option value={180}>Past 6 Months</option>
              <option value={365}>Past 1 Year</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 text-xs text-forest bg-sand-50 border border-sand-300 rounded-lg px-3 py-2 shadow-card">
            <Filter className="w-3.5 h-3.5 text-forest-500" />
            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value)}
              className="bg-transparent font-semibold outline-none text-forest"
            >
              <option value="">All Categories</option>
              <option value="Unsafe Condition">Unsafe Condition</option>
              <option value="Unsafe Act">Unsafe Act</option>
              <option value="Near Miss">Near Miss</option>
              <option value="Other Observation">Other Observation</option>
            </select>
          </div>

          <button
            onClick={loadAnalytics}
            className="p-2.5 fs-btn-secondary"
            title="Refresh analytics"
          >
            <RefreshCw className="w-3.5 h-3.5 text-forest-500" />
          </button>
        </div>
      </div>

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="fs-card p-5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-sand-700">
            Analyzed Reports
          </span>
          <div className="text-3xl font-bold text-forest mt-2 font-mono">
            {data?.total_analyzed_reports ?? 0}
          </div>
          <span className="text-[11.5px] text-sand-600 block mt-1">
            In selected {daysWindow}-day period
          </span>
        </div>

        <div className="bg-sand-50 border border-forest-200 rounded-xl p-5 shadow-card">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-forest-600">
            Action Resolution Rate
          </span>
          <div className="text-3xl font-bold text-forest mt-2 font-mono">
            {data?.action_metrics?.completion_rate ?? 0}%
          </div>
          <span className="text-[11.5px] text-sand-600 block mt-1">
            {data?.action_metrics?.completed ?? 0} of {data?.action_metrics?.total_actions ?? 0} remediated
          </span>
        </div>

        <div className="bg-sand-50 border border-rust-200 rounded-xl p-5 shadow-card">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-rust-700">
            Overdue Remediations
          </span>
          <div className="text-3xl font-bold text-rust-600 mt-2 font-mono">
            {data?.action_metrics?.overdue ?? 0}
          </div>
          <span className="text-[11.5px] text-sand-600 block mt-1">Past target date</span>
        </div>

        <div className="bg-sand-50 border border-electric-200 rounded-xl p-5 shadow-card">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-electric-700">
            Pending Actions
          </span>
          <div className="text-3xl font-bold text-forest mt-2 font-mono">
            {data?.action_metrics?.pending ?? 0}
          </div>
          <span className="text-[11.5px] text-sand-600 block mt-1">Queued for completion</span>
        </div>
      </div>

      {loading ? (
        <ChartSkeleton />
      ) : (
        <>
          {/* Weekly Trend Line Chart */}
          <div className="fs-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-5">
              <div>
                <h3 className="text-sm font-bold text-forest">
                  Weekly Incident Observation Velocity
                </h3>
                <p className="text-xs text-sand-600 mt-0.5">
                  Total weekly submissions compared with high/critical severity observations
                </p>
              </div>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-sand-700 bg-sand-100 px-2.5 py-1 rounded border border-sand-300">
                Weekly Aggregation
              </span>
            </div>

            <div className="h-72 w-full">
              {data?.weekly_trends && data.weekly_trends.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.weekly_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DDD0B5" />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#5A4F3B' }} tickLine={false} axisLine={{ stroke: '#D9CBB0' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#5A4F3B' }} allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px', color: '#1F3D2B' }} />
                    <Line
                      type="monotone"
                      dataKey="total"
                      name="Total Reports"
                      stroke="#1F3D2B"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#1F3D2B' }}
                      activeDot={{ r: 6, fill: '#8B5CF6' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="high_priority"
                      name="High / Critical"
                      stroke="#96342A"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 3, fill: '#96342A' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-sand-600">
                  No observations recorded in this window.
                </div>
              )}
            </div>
          </div>

          {/* Hazard Distribution & Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Hazard Categories Bar Chart */}
            <div className="fs-card p-6">
              <div className="mb-5">
                <h3 className="text-sm font-bold text-forest">
                  Incident Distribution by Hazard Classification
                </h3>
                <p className="text-xs text-sand-600 mt-0.5">Root-cause hazard taxonomy comparison</p>
              </div>

              <div className="h-64 w-full">
                {data?.top_hazards && data.top_hazards.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.top_hazards.slice(0, 7)} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#DDD0B5" />
                      <XAxis type="number" tick={{ fontSize: 10, fill: '#5A4F3B' }} allowDecimals={false} axisLine={{ stroke: '#D9CBB0' }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10.5, fill: '#1F3D2B' }} width={128} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="count" fill="#1F3D2B" radius={[0, 4, 4, 0]} name="Reports">
                        {data.top_hazards.map((_: any, idx: number) => (
                          <Cell key={`bar-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            </div>

            {/* Incident Resolution Status Pie */}
            <div className="fs-card p-6">
              <div className="mb-5">
                <h3 className="text-sm font-bold text-forest">
                  Incident Resolution Lifecycle
                </h3>
                <p className="text-xs text-sand-600 mt-0.5">
                  Proportion of Open, Review, Assigned, and Resolved incidents
                </p>
              </div>

              <div className="h-64 w-full">
                {data?.status_distribution && data.status_distribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.status_distribution}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                      >
                        {data.status_distribution.map((_: any, idx: number) => (
                          <Cell key={`stat-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '11px', color: '#5A4F3B' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
