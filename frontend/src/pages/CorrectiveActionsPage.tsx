import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CorrectiveAction, Priority, ActionStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import {
  CheckSquare,
  Clock,
  AlertTriangle,
  User,
  Plus,
  CheckCircle2,
  Calendar,
  X,
  ExternalLink,
  Filter,
  Check
} from 'lucide-react';

export const CorrectiveActionsPage: React.FC = () => {
  const [actions, setActions] = useState<CorrectiveAction[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assignedFilter, setAssignedFilter] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);

  // Modal for new action
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [desc, setDesc] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('High');
  const [reportId, setReportId] = useState('');
  const [creating, setCreating] = useState(false);

  // Complete action modal
  const [completingAction, setCompletingAction] = useState<CorrectiveAction | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');
  const [savingCompletion, setSavingCompletion] = useState(false);

  // View incident details modal
  const [viewReportId, setViewReportId] = useState<string | null>(null);

  const fetchActions = async () => {
    setLoading(true);
    try {
      const data = await api.getCorrectiveActions({
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        assigned_to: assignedFilter || undefined,
        overdue_only: overdueOnly
      });
      setActions(data);
    } catch (err: any) {
      alert(`Failed to fetch actions: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActions();
  }, [statusFilter, priorityFilter, assignedFilter, overdueOnly]);

  const handleCreateAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim() || !assignedTo.trim() || !dueDate) {
      alert('Please fill in description, assignee, and due date.');
      return;
    }
    setCreating(true);
    try {
      await api.createCorrectiveAction({
        description: desc.trim(),
        assigned_to: assignedTo.trim(),
        due_date: new Date(dueDate).toISOString(),
        priority,
        status: 'Pending',
        report_id: reportId.trim() || undefined
      });
      setShowCreateModal(false);
      setDesc('');
      setAssignedTo('');
      setDueDate('');
      setReportId('');
      await fetchActions();
    } catch (err: any) {
      alert(`Failed to create action: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleMarkCompleted = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingAction) return;

    setSavingCompletion(true);
    try {
      await api.updateCorrectiveAction(completingAction.id, {
        status: 'Completed',
        completion_notes: completionNotes.trim() || 'Remediation completed and verified.'
      });
      setCompletingAction(null);
      setCompletionNotes('');
      await fetchActions();
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setSavingCompletion(false);
    }
  };

  const handleStatusQuickChange = async (actionId: string, newStatus: ActionStatus) => {
    try {
      await api.updateCorrectiveAction(actionId, { status: newStatus });
      await fetchActions();
    } catch (err: any) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const totalOverdue = actions.filter((a) => a.is_overdue || a.status === 'Overdue').length;
  const totalCompleted = actions.filter((a) => a.status === 'Completed').length;
  const totalInProgress = actions.filter((a) => a.status === 'In Progress').length;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Corrective Action Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Assign, schedule, and track industrial remediation tasks across teams and equipment.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white shadow-xs transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Corrective Action</span>
        </button>
      </div>

      {/* Critical Principle Notice */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-xs text-amber-900 flex items-start space-x-3">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-semibold text-amber-950">Safety Architecture Principle: </span>
          An incident is <span className="underline font-semibold">not marked resolved</span> merely because a corrective action was assigned. The action must be physically completed, field-inspected, and formally verified before closing the parent safety observation.
        </div>
      </div>

      {/* Action Stat Widgets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 text-left shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Actions</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{actions.length}</div>
          <span className="text-[11px] text-slate-500">Across all departments</span>
        </div>
        <div className="bg-white border border-rose-200 rounded-xl p-4 text-left shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Overdue Remediations</span>
          <div className="text-2xl font-bold text-rose-600 mt-1">{totalOverdue}</div>
          <span className="text-[11px] text-rose-600/80 font-medium">Exceeded target SLA</span>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4 text-left shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-900">In Progress</span>
          <div className="text-2xl font-bold text-neutral-900 mt-1">{totalInProgress}</div>
          <span className="text-[11px] text-neutral-900/80 font-medium">Engineering active</span>
        </div>
        <div className="bg-white border border-emerald-200 rounded-xl p-4 text-left shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Completed & Verified</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{totalCompleted}</div>
          <span className="text-[11px] text-emerald-600/80 font-medium">Field confirmed</span>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1.5 text-slate-600">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-medium">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-medium"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 text-slate-600">
            <span className="font-medium">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none font-medium"
            >
              <option value="">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 text-slate-600">
            <span className="font-medium">Assignee:</span>
            <input
              type="text"
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              placeholder="Filter by owner..."
              className="py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none w-36"
            />
          </div>

          <label className="flex items-center space-x-1.5 text-slate-700 font-semibold cursor-pointer ml-2">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => setOverdueOnly(e.target.checked)}
              className="rounded text-red-600 focus:ring-red-500"
            />
            <span className="text-red-700">Overdue Only</span>
          </label>
        </div>

        {(statusFilter || priorityFilter || assignedFilter || overdueOnly) && (
          <button
            onClick={() => {
              setStatusFilter('');
              setPriorityFilter('');
              setAssignedFilter('');
              setOverdueOnly(false);
            }}
            className="text-neutral-900 hover:text-neutral-950 font-semibold flex items-center space-x-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* ACTIONS LIST */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading corrective actions...</div>
        ) : actions.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No corrective actions match the selected criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {actions.map((act) => (
              <div
                key={act.id}
                className="p-5 hover:bg-slate-50/70 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                      {act.id}
                    </span>
                    <PriorityBadge priority={act.priority} size="sm" />
                    <StatusBadge status={act.status} size="sm" />
                    {act.report_id && (
                      <button
                        onClick={() => setViewReportId(act.report_id!)}
                        className="text-[11px] font-mono text-neutral-900 hover:underline flex items-center space-x-1"
                      >
                        <span>Linked to {act.report_id}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-slate-900">{act.description}</h4>

                  {act.completion_notes && (
                    <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg p-2 text-[11px]">
                      <strong>Completion Signoff:</strong> {act.completion_notes}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center">
                      <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      Owner: <strong className="text-slate-700 ml-1">{act.assigned_to}</strong>
                    </span>
                    <span className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      Due Date: <strong className={`ml-1 ${act.is_overdue ? 'text-red-600 font-bold' : 'text-slate-700'}`}>{new Date(act.due_date).toLocaleDateString()}</strong>
                    </span>
                    {act.completed_at && (
                      <span className="text-emerald-700">
                        Completed on: {new Date(act.completed_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status Update & Mark Completed Action */}
                <div className="flex items-center space-x-2.5 shrink-0">
                  {act.status !== 'Completed' ? (
                    <>
                      <select
                        value={act.status}
                        onChange={(e) => handleStatusQuickChange(act.id, e.target.value as ActionStatus)}
                        className="text-xs py-1.5 px-2 bg-slate-50 border border-slate-300 rounded-lg font-medium outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                      </select>

                      <button
                        onClick={() => setCompletingAction(act)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-2xs"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Sign-off Complete</span>
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-emerald-700 flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                      Remediated
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Sign-off Completion */}
      {completingAction && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Sign Off Action Completion — {completingAction.id}
            </h3>
            <p className="text-xs text-slate-500">
              Record physical inspection findings or engineering repairs completed before formally marking this action remediated.
            </p>

            <form onSubmit={handleMarkCompleted} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Completion Notes / Verification Evidence <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="e.g. Flange rebuilt, mechanical seal kit installed, hydro-tested without leaks on Oct 28..."
                  rows={3}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCompletingAction(null)}
                  className="px-3.5 py-1.5 text-xs rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCompletion}
                  className="px-4 py-1.5 text-xs rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-xs"
                >
                  {savingCompletion ? 'Saving...' : 'Confirm Sign-off'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Action Form */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              Create New Corrective Action
            </h3>
            <p className="text-xs text-slate-500">
              Assign a dedicated task to resolve an unsafe condition, repair damaged equipment, or deliver compliance training.
            </p>

            <form onSubmit={handleCreateAction} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Action Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="e.g. Replace defective mechanical seal and install stainless steel containment pan..."
                  rows={3}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Assigned Person or Team <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    placeholder="e.g. Mechanical Reliability Team"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Due Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none font-medium"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Linked Report ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={reportId}
                    onChange={(e) => setReportId(e.target.value)}
                    placeholder="e.g. RPT-001"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white shadow-xs"
                >
                  {creating ? 'Saving...' : 'Assign Action'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Incident Modal */}
      {viewReportId && (
        <IncidentDetailModal
          reportId={viewReportId}
          onClose={() => setViewReportId(null)}
          onReportUpdated={() => fetchActions()}
        />
      )}
    </div>
  );
};
