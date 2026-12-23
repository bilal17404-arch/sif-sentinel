import React, { useState, useEffect } from 'react';
import { SafetyReport, HazardMatch, CorrectiveAction, Priority, IncidentStatus } from '../types';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge } from './StatusBadge';
import { MatchingEvidenceModal } from './MatchingEvidenceModal';
import { api } from '../services/api';
import {
  X,
  MapPin,
  Wrench,
  Clock,
  User,
  Shield,
  Layers,
  CheckCircle,
  Plus,
  AlertTriangle,
  FileText,
  Activity
} from 'lucide-react';

interface IncidentDetailModalProps {
  reportId: string | null;
  onClose: () => void;
  onReportUpdated?: () => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  reportId,
  onClose,
  onReportUpdated
}) => {
  if (!reportId) return null;

  const [report, setReport] = useState<SafetyReport | null>(null);
  const [matches, setMatches] = useState<HazardMatch[]>([]);
  const [actions, setActions] = useState<CorrectiveAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'matches' | 'actions'>('overview');
  const [selectedMatch, setSelectedMatch] = useState<HazardMatch | null>(null);

  // Form for new action
  const [showActionForm, setShowActionForm] = useState(false);
  const [actionDesc, setActionDesc] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [actionPriority, setActionPriority] = useState<Priority>('High');
  const [submittingAction, setSubmittingAction] = useState(false);

  // Status/Priority updates
  const [currentStatus, setCurrentStatus] = useState<IncidentStatus>('Open');
  const [currentPriority, setCurrentPriority] = useState<Priority>('Medium');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const data = await api.getReportById(reportId);
      setReport(data.report);
      setMatches(data.matches || []);
      setActions(data.corrective_actions || []);
      setCurrentStatus(data.report.status);
      setCurrentPriority(data.report.priority);
    } catch (err: any) {
      alert(`Failed to load report: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [reportId]);

  const handleUpdateStatusAndPriority = async () => {
    setUpdatingStatus(true);
    try {
      await api.updateReport(reportId, {
        status: currentStatus,
        priority: currentPriority
      });
      if (onReportUpdated) onReportUpdated();
      alert('Report status and priority updated successfully.');
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCreateAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionDesc || !assignedTo || !dueDate) {
      alert('Please fill in all action fields.');
      return;
    }
    setSubmittingAction(true);
    try {
      await api.createCorrectiveAction({
        report_id: reportId,
        description: actionDesc,
        assigned_to: assignedTo,
        due_date: new Date(dueDate).toISOString(),
        priority: actionPriority,
        status: 'Pending'
      });
      setActionDesc('');
      setAssignedTo('');
      setDueDate('');
      setShowActionForm(false);
      await fetchDetails();
      if (onReportUpdated) onReportUpdated();
    } catch (err: any) {
      alert(`Failed to create action: ${err.message}`);
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 overflow-y-auto bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-white border-b border-neutral-200 text-neutral-900 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-sm px-2.5 py-1 rounded bg-neutral-100 text-neutral-800 border border-neutral-200 font-bold">
                {reportId}
              </span>
              <div>
                <h2 className="text-base font-semibold leading-tight truncate max-w-md text-neutral-900">
                  {report?.title || 'Safety Report Details'}
                </h2>
                {report?.is_synthetic && (
                  <span className="text-[11px] text-amber-700 font-medium">Demonstration Baseline Record</span>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400">Loading incident details...</div>
          ) : report ? (
            <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
              {/* Tab Navigation */}
              <div className="flex border-b border-slate-200 space-x-6 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-3 flex items-center space-x-1.5 border-b-2 transition ${
                    activeTab === 'overview'
                      ? 'border-neutral-900 text-neutral-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Overview & Evidence</span>
                </button>
                <button
                  onClick={() => setActiveTab('matches')}
                  className={`pb-3 flex items-center space-x-1.5 border-b-2 transition ${
                    activeTab === 'matches'
                      ? 'border-neutral-900 text-neutral-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Candidate Matches ({matches.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('actions')}
                  className={`pb-3 flex items-center space-x-1.5 border-b-2 transition ${
                    activeTab === 'actions'
                      ? 'border-neutral-900 text-neutral-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  <span>Corrective Actions ({actions.length})</span>
                </button>
              </div>

              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Metadata Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">Classification</span>
                      <div className="text-xs font-semibold text-slate-800 mt-0.5">{report.report_category}</div>
                      <div className="text-[11px] text-neutral-900 font-medium">{report.hazard_category}</div>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">Location / Equipment</span>
                      <div className="text-xs font-semibold text-slate-800 mt-0.5 truncate">{report.location}</div>
                      <div className="text-[11px] text-slate-500 truncate">{report.equipment || 'No Tag'} ({report.area})</div>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">Observed</span>
                      <div className="text-xs font-semibold text-slate-800 mt-0.5">
                        {new Date(report.observed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {new Date(report.observed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider">Reporter</span>
                      <div className="text-xs font-semibold text-slate-800 mt-0.5 truncate">
                        {report.is_anonymous ? 'Anonymous' : (report.reporter_name || 'Anonymous')}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {report.is_anonymous ? 'Identity protected' : 'Verified Staff'}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Observation Description
                    </h4>
                    <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed">
                      {report.description}
                    </div>
                  </div>

                  {/* Immediate & Suggested Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50">
                      <span className="text-[11px] font-semibold uppercase text-slate-500 block mb-1">
                        Immediate Containment Taken
                      </span>
                      <p className="text-xs text-slate-700">
                        {report.immediate_action || 'None recorded at time of submission.'}
                      </p>
                    </div>
                    <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50">
                      <span className="text-[11px] font-semibold uppercase text-slate-500 block mb-1">
                        Suggested Corrective Action
                      </span>
                      <p className="text-xs text-slate-700">
                        {report.corrective_action_suggestion || 'None proposed by observer.'}
                      </p>
                    </div>
                  </div>

                  {/* Status & Priority Management Bar */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-neutral-50/80 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Priority</label>
                        <select
                          value={currentPriority}
                          onChange={(e) => setCurrentPriority(e.target.value as Priority)}
                          className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-neutral-400 outline-none"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Incident Status</label>
                        <select
                          value={currentStatus}
                          onChange={(e) => setCurrentStatus(e.target.value as IncidentStatus)}
                          className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-neutral-400 outline-none"
                        >
                          <option value="Open">Open</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Action Assigned">Action Assigned</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleUpdateStatusAndPriority}
                      disabled={updatingStatus}
                      className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg shadow-xs transition"
                    >
                      {updatingStatus ? 'Updating...' : 'Save Status Update'}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: CANDIDATE MATCHES */}
              {activeTab === 'matches' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">Prototype TF-IDF Matching Engine: </span>
                    Identified {matches.length} candidate historical reports sharing hazard keywords, equipment identifiers, or spatial proximity.
                  </div>

                  {matches.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400">
                      No candidate historical matches met the similarity threshold.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {matches.map((m) => (
                        <div
                          key={m.id}
                          className="border border-slate-200 rounded-xl p-4 bg-white hover:border-neutral-400 transition shadow-2xs"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-xs font-bold text-slate-800">
                                {m.matched_report_id}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-neutral-100 text-neutral-800 border border-neutral-200">
                                {(m.similarity_score * 100).toFixed(0)}% Similarity
                              </span>
                              <span className="text-[11px] capitalize px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                Status: {m.reviewer_decision}
                              </span>
                            </div>
                            <button
                              onClick={() => setSelectedMatch(m)}
                              className="text-xs font-semibold text-neutral-900 hover:text-neutral-950"
                            >
                              Inspect Evidence & Decide →
                            </button>
                          </div>

                          <h4 className="text-xs font-semibold text-slate-800">
                            {m.matched_report?.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                            {m.matched_report?.description}
                          </p>

                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {m.matching_evidence?.shared_hazard_keywords?.map((k, idx) => (
                              <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                #{k}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: CORRECTIVE ACTIONS */}
              {activeTab === 'actions' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      Assigned Remediation Actions ({actions.length})
                    </span>
                    <button
                      onClick={() => setShowActionForm(!showActionForm)}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Assign Corrective Action</span>
                    </button>
                  </div>

                  {showActionForm && (
                    <form onSubmit={handleCreateAction} className="border border-neutral-200 bg-neutral-50/80 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-bold text-neutral-900">New Corrective Action</h4>
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 block mb-1">Action Description</label>
                        <textarea
                          value={actionDesc}
                          onChange={(e) => setActionDesc(e.target.value)}
                          placeholder="Specific mitigation step, equipment repair, or training..."
                          rows={2}
                          className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">Assignee / Team</label>
                          <input
                            type="text"
                            value={assignedTo}
                            onChange={(e) => setAssignedTo(e.target.value)}
                            placeholder="e.g. Mechanical Team"
                            className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">Due Date</label>
                          <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-600 block mb-1">Priority</label>
                          <select
                            value={actionPriority}
                            onChange={(e) => setActionPriority(e.target.value as Priority)}
                            className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowActionForm(false)}
                          className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submittingAction}
                          className="px-4 py-1.5 text-xs font-semibold bg-neutral-900 text-white rounded-lg hover:bg-neutral-800"
                        >
                          {submittingAction ? 'Creating...' : 'Save Action'}
                        </button>
                      </div>
                    </form>
                  )}

                  {actions.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400">
                      No corrective actions assigned to this incident yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {actions.map((act) => (
                        <div key={act.id} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-xs font-bold text-slate-700">{act.id}</span>
                              <StatusBadge status={act.status} size="sm" />
                              <PriorityBadge priority={act.priority} size="sm" />
                            </div>
                            <p className="text-xs font-medium text-slate-800">{act.description}</p>
                            <p className="text-[11px] text-slate-500">
                              Assigned: <span className="text-slate-700 font-medium">{act.assigned_to}</span> • Due: {new Date(act.due_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Nested Matching Evidence Modal */}
      {selectedMatch && (
        <MatchingEvidenceModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onDecisionUpdated={() => fetchDetails()}
        />
      )}
    </>
  );
};
