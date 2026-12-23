import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { SafetyReport, Priority, IncidentStatus, ReportCategory } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  AlertCircle,
  Wrench,
  MapPin,
  Calendar
} from 'lucide-react';

const REPORT_CATEGORIES: ReportCategory[] = [
  'Unsafe Condition',
  'Unsafe Act',
  'Near Miss',
  'Other Observation'
];

const HAZARD_CATEGORIES = [
  'Slippery Surface',
  'Oil or Chemical Leakage',
  'Blocked Emergency Exit',
  'Missing Personal Protective Equipment',
  'Electrical Hazard',
  'Housekeeping Issue',
  'Equipment Damage',
  'Working at Height',
  'Fire or Emergency Access',
  'Other'
];

export const IncidentHistoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [reportCategory, setReportCategory] = useState(searchParams.get('category') || '');
  const [hazardCategory, setHazardCategory] = useState(searchParams.get('hazard') || '');
  const [priority, setPriority] = useState(searchParams.get('priority') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sortBy, setSortBy] = useState('observed_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Data state
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modals & confirmation
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.getReports({
        search: search.trim() || undefined,
        report_category: reportCategory || undefined,
        hazard_category: hazardCategory || undefined,
        priority: priority || undefined,
        status: status || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
        page,
        page_size: pageSize
      });
      setReports(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err: any) {
      alert(`Failed to fetch incident reports: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [search, reportCategory, hazardCategory, priority, status, sortBy, sortOrder, page]);

  const handleClearFilters = () => {
    setSearch('');
    setReportCategory('');
    setHazardCategory('');
    setPriority('');
    setStatus('');
    setSortBy('observed_at');
    setSortOrder('desc');
    setPage(1);
    setSearchParams({});
  };

  const handleExportCSV = () => {
    const filters: Record<string, string> = {};
    if (search) filters.search = search;
    if (reportCategory) filters.report_category = reportCategory;
    if (hazardCategory) filters.hazard_category = hazardCategory;
    if (priority) filters.priority = priority;
    if (status) filters.status = status;

    const url = api.getExportCsvUrl(filters);
    window.open(url, '_blank');
  };

  const handleDeleteReport = async (id: string) => {
    setDeleting(true);
    try {
      await api.deleteReport(id);
      setDeleteConfirmId(null);
      await fetchReports();
    } catch (err: any) {
      alert(`Deletion failed: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(
    search || reportCategory || hazardCategory || priority || status
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Incident Management Records</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Searchable, audit-logged archive of all workplace observations with full lifecycle tracking.
          </p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-2xs transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => fetchReports()}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reload</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Free Text Search */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, equipment (e.g. Pump M-03), location, report ID..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
            />
          </div>

          {/* Report Category */}
          <div>
            <select
              value={reportCategory}
              onChange={(e) => {
                setReportCategory(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
            >
              <option value="">All Categories</option>
              {REPORT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
            >
              <option value="">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Under Review">Under Review</option>
              <option value="Action Assigned">Action Assigned</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Secondary Filter Row: Hazard Category, Sort, Clear */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-1.5 text-slate-500">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-medium">Hazard:</span>
              <select
                value={hazardCategory}
                onChange={(e) => {
                  setHazardCategory(e.target.value);
                  setPage(1);
                }}
                className="py-1 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none"
              >
                <option value="">All Hazard Classifications</option>
                {HAZARD_CATEGORIES.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-1.5 text-slate-500">
              <span className="font-medium">Sort:</span>
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [sb, so] = e.target.value.split('-');
                  setSortBy(sb);
                  setSortOrder(so);
                }}
                className="py-1 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none"
              >
                <option value="observed_at-desc">Observed: Newest First</option>
                <option value="observed_at-asc">Observed: Oldest First</option>
                <option value="priority-desc">Priority: High to Low</option>
                <option value="created_at-desc">Created Date</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="text-xs text-neutral-900 hover:text-neutral-950 font-semibold flex items-center space-x-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* DATA TABLE CONTAINER */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No Incident Records Found"
            description="No safety reports match your active search and filter criteria."
            action={
              hasActiveFilters ? (
                <button
                  onClick={handleClearFilters}
                  className="px-4 py-1.5 bg-neutral-900 text-white rounded-lg text-xs font-semibold"
                >
                  Clear All Filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Report ID</th>
                  <th className="py-3 px-4">Title & Description</th>
                  <th className="py-3 px-4">Location / Area</th>
                  <th className="py-3 px-4">Equipment</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Observed</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {r.id}
                      {r.is_synthetic && (
                        <span className="block text-[9px] text-amber-600 font-sans font-medium">Demo</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <span className="font-semibold text-slate-900 block truncate">{r.title}</span>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{r.description}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-[160px]">
                      <span className="text-slate-800 font-medium block truncate">{r.location}</span>
                      <span className="text-[11px] text-slate-400 block truncate">{r.area}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {r.equipment && r.equipment !== 'N/A' ? (
                        <span className="inline-flex items-center font-mono text-[11px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                          <Wrench className="w-3 h-3 mr-1 text-slate-400" />
                          {r.equipment}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-slate-800 block">{r.report_category}</span>
                      <span className="text-[11px] text-neutral-900 block">{r.hazard_category}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={r.priority} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(r.observed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={r.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedReportId(r.id)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-neutral-100 text-neutral-800 hover:bg-neutral-100 transition flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(r.id)}
                          title="Archive/Delete Report"
                          className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION BAR */}
        {!loading && reports.length > 0 && (
          <div className="px-6 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-800">{(page - 1) * pageSize + 1}</span> to{' '}
              <span className="font-semibold text-slate-800">{Math.min(page * pageSize, total)}</span> of{' '}
              <span className="font-semibold text-slate-800">{total}</span> records
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-medium text-slate-700">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Incident Detail Modal */}
      {selectedReportId && (
        <IncidentDetailModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
          onReportUpdated={() => fetchReports()}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 border border-slate-200">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Confirm Incident Deletion</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete report <span className="font-mono font-semibold">{deleteConfirmId}</span>? An audit log entry will be preserved.
              </p>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteReport(deleteConfirmId)}
                disabled={deleting}
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
