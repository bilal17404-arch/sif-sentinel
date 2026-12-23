import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { SafetyReport, ReportCategory } from '../types';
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
  Wrench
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
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-forest">
            Incident Management Records
          </h2>
          <p className="text-[13px] text-sand-700 mt-1">
            Searchable, audit-logged archive of all workplace observations with full lifecycle tracking.
          </p>
        </div>
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs fs-btn-secondary"
          >
            <Download className="w-3.5 h-3.5 text-forest-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => fetchReports()}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs fs-btn-secondary"
          >
            <RefreshCw className="w-3.5 h-3.5 text-forest-500" />
            <span>Reload</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="fs-card p-5 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Free Text Search */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-sand-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, equipment (e.g. Pump M-03), location, report ID..."
              className="w-full pl-9 pr-3 py-2 text-xs fs-input"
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
              className="w-full py-2 px-3 text-xs fs-input"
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
              className="w-full py-2 px-3 text-xs fs-input"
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
              className="w-full py-2 px-3 text-xs fs-input"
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

        {/* Secondary Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-sand-200 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 text-sand-700">
              <Filter className="w-3.5 h-3.5 text-forest-500" />
              <span className="font-semibold text-forest">Hazard:</span>
              <select
                value={hazardCategory}
                onChange={(e) => {
                  setHazardCategory(e.target.value);
                  setPage(1);
                }}
                className="py-1.5 px-2.5 text-xs fs-input"
              >
                <option value="">All Hazard Classifications</option>
                {HAZARD_CATEGORIES.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2 text-sand-700">
              <span className="font-semibold text-forest">Sort:</span>
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [sb, so] = e.target.value.split('-');
                  setSortBy(sb);
                  setSortOrder(so);
                }}
                className="py-1.5 px-2.5 text-xs fs-input"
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
              className="text-xs text-electric-700 hover:text-electric-600 font-semibold flex items-center space-x-1 transition"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Data Table Container */}
      <div className="fs-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} />
        ) : reports.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Incident Records Found"
              description="No safety reports match your active search and filter criteria."
              action={
                hasActiveFilters ? (
                  <button
                    onClick={handleClearFilters}
                    className="px-4 py-2 text-xs fs-btn-primary"
                  >
                    Clear All Filters
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sand-100 text-sand-700 uppercase tracking-[0.08em] font-semibold text-[10px] border-b border-sand-300">
                <tr>
                  <th className="py-3 px-4">Report ID</th>
                  <th className="py-3 px-3">Title & Description</th>
                  <th className="py-3 px-3">Location / Area</th>
                  <th className="py-3 px-3">Equipment</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Observed</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200 text-forest">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-sand-100/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-forest whitespace-nowrap">
                      {r.id}
                      {r.is_synthetic && (
                        <span className="block text-[9.5px] text-ochre-700 font-sans font-semibold mt-0.5">
                          Demo
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 max-w-[220px]">
                      <span className="font-semibold text-forest block truncate">{r.title}</span>
                      <p className="text-[11px] text-sand-600 line-clamp-1 mt-0.5">{r.description}</p>
                    </td>
                    <td className="py-3 px-3 max-w-[140px]">
                      <span className="text-forest font-medium block truncate">{r.location}</span>
                      <span className="text-[11px] text-sand-600 block truncate">{r.area}</span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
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
                      <span className="text-forest font-medium block">{r.report_category}</span>
                      <span className="text-[11px] text-sand-600 block">{r.hazard_category}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={r.priority} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-sand-700 whitespace-nowrap">
                      {new Date(r.observed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={r.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedReportId(r.id)}
                          className="px-2.5 py-1 text-xs fs-btn-secondary flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5 text-forest-500" />
                          <span>Details</span>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(r.id)}
                          title="Archive/Delete Report"
                          className="p-1.5 rounded-lg text-sand-600 hover:text-rust-700 hover:bg-rust-50 border border-transparent hover:border-rust-200 transition"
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

        {/* Pagination Bar */}
        {!loading && reports.length > 0 && (
          <div className="px-6 py-3.5 border-t border-sand-200 bg-sand-100/60 flex flex-wrap items-center justify-between gap-3 text-xs text-sand-700">
            <div>
              Showing <span className="font-semibold text-forest">{(page - 1) * pageSize + 1}</span> to{' '}
              <span className="font-semibold text-forest">{Math.min(page * pageSize, total)}</span> of{' '}
              <span className="font-semibold text-forest">{total}</span> records
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg bg-sand-50 border border-sand-300 text-forest hover:bg-sand-100 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-semibold text-forest">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg bg-sand-50 border border-sand-300 text-forest hover:bg-sand-100 disabled:opacity-40 transition"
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
        <div className="fixed inset-0 z-50 bg-forest-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-sand-50 rounded-xl shadow-modal max-w-sm w-full p-6 space-y-4 border border-sand-300">
            <div className="w-10 h-10 rounded-lg bg-rust-50 border border-rust-200 text-rust-600 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-forest">Confirm Incident Deletion</h3>
              <p className="text-xs text-sand-700 mt-1.5 leading-relaxed">
                Are you sure you want to delete report{' '}
                <span className="font-mono font-semibold text-forest">{deleteConfirmId}</span>? An audit log entry will be preserved.
              </p>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-2 text-xs fs-btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteReport(deleteConfirmId)}
                disabled={deleting}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-rust-600 hover:bg-rust-700 text-sand-50 transition"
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
