import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { EscalationChain, ChainReviewStatus, SafetyReport } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import {
  Link2,
  Clock,
  MapPin,
  Wrench,
  User,
  Plus,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  FileText,
  Calendar,
  ExternalLink,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

const CHAIN_STATUSES: ChainReviewStatus[] = [
  'Requires Review',
  'Under Investigation',
  'Mitigation In Progress',
  'Verified Resolved',
  'Dismissed'
];

export const EscalationChainPage: React.FC = () => {
  const [chains, setChains] = useState<EscalationChain[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChainId, setSelectedChainId] = useState<string | null>(null);

  // Modal for report inspect
  const [inspectReportId, setInspectReportId] = useState<string | null>(null);

  // Chain creation modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newEquipment, setNewEquipment] = useState('');
  const [newReviewer, setNewReviewer] = useState('Ms. Jaya Mishra');
  const [newNotes, setNewNotes] = useState('');
  const [newReportIds, setNewReportIds] = useState('');
  const [creating, setCreating] = useState(false);

  // Chain status update state
  const [updatingChainId, setUpdatingChainId] = useState<string | null>(null);

  const fetchChains = async () => {
    setLoading(true);
    try {
      const data = await api.getEscalationChains();
      setChains(data);
      if (data.length > 0 && !selectedChainId) {
        setSelectedChainId(data[0].id);
      }
    } catch (err: any) {
      alert(`Failed to load escalation chains: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChains();
  }, []);

  const selectedChain = chains.find((c) => c.id === selectedChainId) || chains[0] || null;

  const handleStatusChange = async (chainId: string, newStatus: ChainReviewStatus) => {
    setUpdatingChainId(chainId);
    try {
      await api.updateEscalationChain(chainId, { review_status: newStatus });
      await fetchChains();
    } catch (err: any) {
      alert(`Failed to update review status: ${err.message}`);
    } finally {
      setUpdatingChainId(null);
    }
  };

  const handleCreateChain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) {
      alert('Please specify a title and location for the chain.');
      return;
    }
    setCreating(true);

    const reportIdsArr = newReportIds
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      const created = await api.createEscalationChain({
        title: newTitle.trim(),
        location: newLocation.trim(),
        equipment: newEquipment.trim() || 'N/A',
        assigned_reviewer: newReviewer.trim() || 'Unassigned',
        review_status: 'Requires Review',
        notes: newNotes.trim() || undefined,
        report_ids: reportIdsArr
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewLocation('');
      setNewEquipment('');
      setNewNotes('');
      setNewReportIds('');
      await fetchChains();
      setSelectedChainId(created.id);
    } catch (err: any) {
      alert(`Failed to create chain: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Safety Escalation Chains
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Temporal progression analysis of related workplace observations. Highlights repeated hazard patterns over time.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white shadow-xs transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Escalation Chain</span>
        </button>
      </div>

      {/* Transparent Disclaimer Box */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 text-xs text-neutral-900 flex items-start space-x-3">
        <ShieldAlert className="w-4 h-4 text-neutral-900 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-semibold text-neutral-950">Decision-Support Notice: </span>
          Escalation chains visually connect repeated observations (such as recurring oil leaks or recurring egress blockages) in chronological order. They represent a <span className="font-semibold underline">recurring observation pattern requiring human review</span>, not an autonomous prediction of an accident.
        </div>
      </div>

      {/* Main Grid: Left side Chains List, Right side Active Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List of Chains (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Active Hazard Patterns ({chains.length})
          </h3>

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
              Loading escalation chains...
            </div>
          ) : chains.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
              No escalation chains found. Create one to link recurring reports.
            </div>
          ) : (
            <div className="space-y-2.5">
              {chains.map((chain) => {
                const isSelected = selectedChain?.id === chain.id;
                return (
                  <div
                    key={chain.id}
                    onClick={() => setSelectedChainId(chain.id)}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-neutral-900 shadow-md ring-2 ring-neutral-900/5'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-xs font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded">
                        {chain.id}
                      </span>
                      <StatusBadge status={chain.review_status} size="sm" />
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 leading-snug">
                      {chain.title}
                    </h4>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                      <span className="flex items-center truncate">
                        <Wrench className="w-3 h-3 mr-1 text-slate-400" />
                        {chain.equipment}
                      </span>
                      <span className="font-semibold text-slate-700">
                        {chain.linked_reports_count} reports ({chain.days_span}d span)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Detailed Timeline & Actions (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          {selectedChain ? (
            <>
              {/* Chain Summary Header */}
              <div className="border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-neutral-100 text-neutral-900 border border-neutral-200">
                      {selectedChain.id}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Reviewer: <strong className="text-slate-800">{selectedChain.assigned_reviewer}</strong>
                    </span>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium text-slate-500">Review Status:</span>
                    <select
                      value={selectedChain.review_status}
                      disabled={updatingChainId === selectedChain.id}
                      onChange={(e) => handleStatusChange(selectedChain.id, e.target.value as ChainReviewStatus)}
                      className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 focus:ring-2 focus:ring-neutral-400 outline-none"
                    >
                      {CHAIN_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  {selectedChain.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {selectedChain.notes || 'Chronological aggregation of recurring weak signals.'}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Equipment</span>
                    <span className="font-mono font-semibold text-slate-800">{selectedChain.equipment}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Location</span>
                    <span className="font-semibold text-slate-800 truncate block">{selectedChain.location}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Reports</span>
                    <span className="font-semibold text-neutral-900">{selectedChain.linked_reports_count} Observations</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Time Span</span>
                    <span className="font-semibold text-slate-800">{selectedChain.days_span} Days Total</span>
                  </div>
                </div>
              </div>

              {/* TIMELINE OF LINKED OBSERVATIONS */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1.5 text-neutral-900" />
                  Chronological Observation Timeline
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                  {selectedChain.reports.map((rep, idx) => (
                    <div key={rep.id} className="relative group">
                      {/* Timeline Dot */}
                      <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-white border-4 border-neutral-900 ring-2 ring-white"></div>

                      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 hover:bg-white hover:border-neutral-400 transition shadow-2xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-xs font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                              #{idx + 1} • {rep.id}
                            </span>
                            <PriorityBadge priority={rep.priority} size="sm" />
                            <StatusBadge status={rep.status} size="sm" />
                          </div>

                          <div className="text-[11px] text-slate-500 flex items-center space-x-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>
                              {new Date(rep.observed_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>

                        <h5 className="text-xs font-bold text-slate-900">{rep.title}</h5>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {rep.description}
                        </p>

                        <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 flex items-center">
                            <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                            {rep.area} • Reporter: {rep.reporter_name || 'Anonymous'}
                          </span>
                          <button
                            onClick={() => setInspectReportId(rep.id)}
                            className="font-semibold text-neutral-900 hover:text-neutral-950 flex items-center space-x-1"
                          >
                            <span>Inspect Report</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Remediations linked to this chain */}
              {selectedChain.actions && selectedChain.actions.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center">
                    <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                    Corrective Actions Linked to this Pattern ({selectedChain.actions.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedChain.actions.map((act) => (
                      <div key={act.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-slate-700">{act.id}</span>
                            <StatusBadge status={act.status} size="sm" />
                          </div>
                          <p className="font-medium text-slate-800">{act.description}</p>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          Due: {new Date(act.due_date).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-xs text-slate-400">
              Select an escalation chain from the left panel to inspect its timeline.
            </div>
          )}
        </div>
      </div>

      {/* Inspect Single Report Modal */}
      {inspectReportId && (
        <IncidentDetailModal
          reportId={inspectReportId}
          onClose={() => setInspectReportId(null)}
          onReportUpdated={() => fetchChains()}
        />
      )}

      {/* Create New Chain Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              Create New Safety Escalation Chain
            </h3>
            <p className="text-xs text-slate-500">
              Group recurring weak signals, similar equipment issues, or recurring location hazards into an audited chain.
            </p>

            <form onSubmit={handleCreateChain} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Pattern / Chain Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Recurring Hydraulic Leakage Pattern — Pump M-03"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Compressor Hall"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Equipment Tag
                  </label>
                  <input
                    type="text"
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value)}
                    placeholder="e.g. Pump M-03"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Assigned Safety Reviewer
                </label>
                <input
                  type="text"
                  value={newReviewer}
                  onChange={(e) => setNewReviewer(e.target.value)}
                  placeholder="e.g. Ms. Jaya Mishra"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Linked Report IDs (comma-separated)
                </label>
                <input
                  type="text"
                  value={newReportIds}
                  onChange={(e) => setNewReportIds(e.target.value)}
                  placeholder="e.g. RPT-001, RPT-002, RPT-003"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Investigation & Pattern Notes
                </label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Summarize root cause hypotheses, physical conditions, and mitigation intent..."
                  rows={2}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-neutral-400 outline-none"
                />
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
                  {creating ? 'Creating...' : 'Create Chain'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
