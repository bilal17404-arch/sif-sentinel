import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ChartSkeleton } from '../components/LoadingSkeleton';
import {
  TrendingUp,
  BarChart2,
  PieChart as PieChartIcon,
  Filter,
  RefreshCw,
  Layers,
  Calendar,
  CheckCircle,
  AlertCircle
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

const COLORS = ['#171717', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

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
    <div className="space-y-7 pb-16">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Safety Analytics & Trends
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Statistical aggregation of workplace safety observations, resolution velocity, and hazard patterns.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1.5 text-xs text-slate-600 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={daysWindow}
              onChange={(e) => setDaysWindow(Number(e.target.value))}
              className="bg-transparent font-semibold outline-none"
            >
              <option value={30}>Past 30 Days</option>
              <option value={60}>Past 60 Days</option>
              <option value={90}>Past 90 Days</option>
              <option value={180}>Past 6 Months</option>
              <option value={365}>Past 1 Year</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-slate-600 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value)}
              className="bg-transparent font-semibold outline-none"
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
            className="p-2 bg-white border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 transition shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Analyzed Reports</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{data?.total_analyzed_reports ?? 0}</div>
          <span className="text-[11px] text-slate-500">In selected {daysWindow}-day period</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Action Resolution Rate</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{data?.action_metrics?.completion_rate ?? 0}%</div>
          <span className="text-[11px] text-slate-500">
            {data?.action_metrics?.completed ?? 0} of {data?.action_metrics?.total_actions ?? 0} remediated
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Overdue Remediations</span>
          <div className="text-2xl font-bold text-rose-600 mt-1">{data?.action_metrics?.overdue ?? 0}</div>
          <span className="text-[11px] text-slate-500">Past target date</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pending Actions</span>
          <div className="text-2xl font-bold text-neutral-900 mt-1">{data?.action_metrics?.pending ?? 0}</div>
          <span className="text-[11px] text-slate-500">Queued for completion</span>
        </div>
      </div>

      {loading ? (
        <ChartSkeleton />
      ) : (
        <>
          {/* Chart Section 1: Weekly Trend Line Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Weekly Incident Observation Velocity</h3>
                <p className="text-xs text-slate-500">Total weekly submissions compared with high/critical severity observations</p>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                Weekly Aggregation
              </span>
            </div>

            <div className="h-72 w-full">
              {data?.weekly_trends && data.weekly_trends.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.weekly_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Line type="monotone" dataKey="total" name="Total Reports" stroke="#171717" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="high_priority" name="High / Critical" stroke="#ef4444" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No observations recorded in this window.
                </div>
              )}
            </div>
          </div>

          {/* Chart Section 2: Hazard Distribution & Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Hazard Categories Bar Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-900">Incident Distribution by Hazard Classification</h3>
                <p className="text-xs text-slate-500">Root-cause hazard taxonomy comparison</p>
              </div>

              <div className="h-64 w-full">
                {data?.top_hazards && data.top_hazards.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.top_hazards.slice(0, 7)} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={120} />
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '11px' }} />
                      <Bar dataKey="count" fill="#404040" radius={[0, 4, 4, 0]} name="Reports">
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
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-900">Incident Resolution Lifecycle</h3>
                <p className="text-xs text-slate-500">Proportion of Open, Review, Assigned, and Resolved incidents</p>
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
                        paddingAngle={3}
                      >
                        {data.status_distribution.map((_: any, idx: number) => (
                          <Cell key={`stat-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e5e5', borderRadius: '8px', color: '#171717', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '11px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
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
