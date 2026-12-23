import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CorrectiveAction, Priority, ActionStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import {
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
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-forest">
            Corrective Action Management
          </h2>
          <p className="text-[13px] text-sand-700 mt-1">
            Assign, schedule, and track industrial remediation tasks across teams and equipment.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs fs-btn-primary shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Corrective Action</span>
        </button>
      </div>

      {/* Critical Principle Notice */}
      <div className="bg-ochre-50 border border-ochre-200 rounded-lg p-4 text-xs text-ochre-700 flex items-start space-x-3">
        <AlertTriangle className="w-4 h-4 text-ochre-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-forest">Safety Architecture Principle: </span>
          An incident is <span className="underline font-semibold text-forest">not marked resolved</span> merely because a corrective action was assigned. The action must be physically completed, field-inspected, and formally verified before closing the parent safety observation.
        </div>
      </div>

      {/* Stat Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="fs-card p-5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-sand-700">
            Total Actions
          </span>
          <div className="text-3xl font-bold text-forest mt-2 font-mono">{actions.length}</div>
          <span className="text-[11.5px] text-sand-600 block mt-1">Across all departments</span>
        </div>
        <div className="bg-sand-50 border border-rust-200 rounded-xl p-5 shadow-card">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-rust-700">
            Overdue Remediations
          </span>
          <div className="text-3xl font-bold text-rust-600 mt-2 font-mono">{totalOverdue}</div>
          <span className="text-[11.5px] text-rust-600 font-medium block mt-1">Exceeded target SLA</span>
        </div>
        <div className="bg-sand-50 border border-electric-200 rounded-xl p-5 shadow-card">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-electric-700">
            In Progress
          </span>
          <div className="text-3xl font-bold text-forest mt-2 font-mono">{totalInProgress}</div>
          <span className="text-[11.5px] text-sand-600 font-medium block mt-1">Engineering active</span>
        </div>
        <div className="bg-sand-50 border border-forest-200 rounded-xl p-5 shadow-card">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-forest-600">
            Completed & Verified
          </span>
          <div className="text-3xl font-bold text-forest mt-2 font-mono">{totalCompleted}</div>
          <span className="text-[11.5px] text-forest-600 font-medium block mt-1">Field confirmed</span>
        </div>
      </div>

      {/* Filters */}
      <div className="fs-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 text-sand-700">
            <Filter className="w-3.5 h-3.5 text-forest-500" />
            <span className="font-semibold text-forest">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-1.5 px-2.5 text-xs font-medium fs-input"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 text-sand-700">
            <span className="font-semibold text-forest">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="py-1.5 px-2.5 text-xs font-medium fs-input"
            >
              <option value="">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 text-sand-700">
            <span className="font-semibold text-forest">Assignee:</span>
            <input
              type="text"
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              placeholder="Filter by owner..."
              className="py-1.5 px-2.5 text-xs w-40 fs-input"
            />
          </div>

          <label className="flex items-center space-x-1.5 text-rust-700 font-semibold cursor-pointer ml-1 select-none">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => setOverdueOnly(e.target.checked)}
              className="rounded border-sand-400 accent-electric-500 focus:ring-electric-500/30"
            />
            <span>Overdue Only</span>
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
            className="text-electric-700 hover:text-electric-600 font-semibold flex items-center space-x-1 transition"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Actions List */}
      <div className="fs-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sand-600">Loading corrective actions...</div>
        ) : actions.length === 0 ? (
          <div className="p-12 text-center text-xs text-sand-600">
            No corrective actions match the selected criteria.
          </div>
        ) : (
          <div className="divide-y divide-sand-200">
            {actions.map((act) => (
              <div
                key={act.id}
                className="p-5 hover:bg-sand-100/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-forest bg-sand-100 border border-sand-300 px-2 py-0.5 rounded">
                      {act.id}
                    </span>
                    <PriorityBadge priority={act.priority} size="sm" />
                    <StatusBadge status={act.status} size="sm" />
                    {act.report_id && (
                      <button
                        onClick={() => setViewReportId(act.report_id!)}
                        className="text-[11px] font-mono font-semibold text-forest hover:text-electric-700 hover:underline inline-flex items-center space-x-1 transition"
                      >
                        <span>Linked to {act.report_id}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <h4 className="text-[13px] font-bold text-forest leading-snug">{act.description}</h4>

                  {act.completion_notes && (
                    <div className="bg-forest-50 text-forest-700 border border-forest-200 rounded-lg p-2.5 text-[11.5px]">
                      <strong className="text-forest">Completion Signoff:</strong> {act.completion_notes}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-sand-700 pt-0.5">
                    <span className="flex items-center">
                      <User className="w-3.5 h-3.5 mr-1 text-forest-500" />
                      Owner: <strong className="text-forest ml-1">{act.assigned_to}</strong>
                    </span>
                    <span className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-1 text-forest-500" />
                      Due Date:{' '}
                      <strong className={`ml-1 ${act.is_overdue ? 'text-rust-600 font-bold' : 'text-forest'}`}>
                        {new Date(act.due_date).toLocaleDateString()}
                      </strong>
                    </span>
                    {act.completed_at && (
                      <span className="text-forest-600 font-medium">
                        Completed on: {new Date(act.completed_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status Update & Completion */}
                <div className="flex items-center space-x-2.5 shrink-0">
                  {act.status !== 'Completed' ? (
                    <>
                      <select
                        value={act.status}
                        onChange={(e) => handleStatusQuickChange(act.id, e.target.value as ActionStatus)}
                        className="text-xs py-1.5 px-2.5 font-medium fs-input"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                      </select>

                      <button
                        onClick={() => setCompletingAction(act)}
                        className="px-3.5 py-1.5 text-xs fs-btn-primary inline-flex items-center space-x-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Sign-off Complete</span>
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-forest-600 inline-flex items-center bg-forest-50 border border-forest-200 px-3 py-1.5 rounded-lg">
                      <CheckCircle2 className="w-4 h-4 mr-1.5 text-forest" />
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
        <div className="fixed inset-0 z-50 bg-forest-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-sand-50 rounded-xl shadow-modal max-w-md w-full border border-sand-300 overflow-hidden">
            <div className="bg-forest text-sand px-6 py-4 border-b border-forest-700">
              <h3 className="text-sm font-bold text-sand">
                Sign Off Action Completion — {completingAction.id}
              </h3>
              <p className="text-xs text-sand/70 mt-0.5">
                Record physical verification findings before marking remediated.
              </p>
            </div>

            <form onSubmit={handleMarkCompleted} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Completion Notes / Verification Evidence <span className="text-rust-600">*</span>
                </label>
                <textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="e.g. Flange rebuilt, mechanical seal kit installed, hydro-tested without leaks on Oct 28..."
                  rows={3}
                  className="w-full text-xs p-2.5 fs-input"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-sand-200">
                <button
                  type="button"
                  onClick={() => setCompletingAction(null)}
                  className="px-3.5 py-2 text-xs fs-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCompletion}
                  className="px-4 py-2 text-xs fs-btn-primary"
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
        <div className="fixed inset-0 z-50 bg-forest-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-sand-50 rounded-xl shadow-modal max-w-lg w-full border border-sand-300 overflow-hidden">
            <div className="bg-forest text-sand px-6 py-4 border-b border-forest-700">
              <h3 className="text-base font-bold text-sand">
                Create New Corrective Action
              </h3>
              <p className="text-xs text-sand/70 mt-0.5">
                Assign a task to resolve an unsafe condition, repair equipment, or deliver training.
              </p>
            </div>

            <form onSubmit={handleCreateAction} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Action Description <span className="text-rust-600">*</span>
                </label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="e.g. Replace defective mechanical seal and install stainless steel containment pan..."
                  rows={3}
                  className="w-full text-xs p-2.5 fs-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-forest block mb-1.5">
                    Assigned Person or Team <span className="text-rust-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    placeholder="e.g. Mechanical Reliability Team"
                    className="w-full text-xs p-2.5 fs-input"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-forest block mb-1.5">
                    Due Date <span className="text-rust-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-xs p-2.5 fs-input"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-forest block mb-1.5">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full text-xs p-2.5 font-medium fs-input"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-forest block mb-1.5">
                    Linked Report ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={reportId}
                    onChange={(e) => setReportId(e.target.value)}
                    placeholder="e.g. RPT-001"
                    className="w-full text-xs p-2.5 font-mono fs-input"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-sand-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs fs-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 text-xs fs-btn-primary"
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
