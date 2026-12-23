import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { EscalationChain, ChainReviewStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { IncidentDetailModal } from '../components/IncidentDetailModal';
import {
  Clock,
  MapPin,
  Wrench,
  Plus,
  CheckCircle,
  Calendar,
  ExternalLink,
  ShieldAlert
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
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-forest">
            Safety Escalation Chains
          </h2>
          <p className="text-[13px] text-sand-700 mt-1">
            Temporal progression analysis of related workplace observations. Highlights repeated hazard patterns over time.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs fs-btn-primary shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Escalation Chain</span>
        </button>
      </div>

      {/* Decision-Support Notice */}
      <div className="bg-sand-50 border border-sand-300 border-l-[3px] border-l-electric-500 rounded-lg p-4 text-xs text-sand-700 flex items-start space-x-3 shadow-card">
        <ShieldAlert className="w-4 h-4 text-electric-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-forest">Decision-Support Notice: </span>
          Escalation chains visually connect repeated observations (such as recurring oil leaks or recurring egress blockages) in chronological order. They represent a{' '}
          <span className="font-semibold text-forest underline">recurring observation pattern requiring human review</span>, not an autonomous prediction of an accident.
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Chains List */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest px-0.5">
            Active Hazard Patterns ({chains.length})
          </h3>

          {loading ? (
            <div className="fs-card p-8 text-center text-xs text-sand-600">
              Loading escalation chains...
            </div>
          ) : chains.length === 0 ? (
            <div className="fs-card p-8 text-center text-xs text-sand-600">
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
                    className={`relative p-4 rounded-xl border text-left cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'bg-sand-50 border-forest shadow-card-hover'
                        : 'bg-sand-50/85 border-sand-300 hover:border-sand-400 hover:bg-sand-50 shadow-card'
                    }`}
                  >
                    {isSelected && (
                      <span
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r bg-electric-500"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-[11px] font-semibold text-forest bg-sand-100 border border-sand-300 px-2 py-0.5 rounded">
                        {chain.id}
                      </span>
                      <StatusBadge status={chain.review_status} size="sm" />
                    </div>

                    <h4 className="text-[13px] font-bold text-forest leading-snug">
                      {chain.title}
                    </h4>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-sand-600 pt-2.5 border-t border-sand-200">
                      <span className="flex items-center truncate font-mono">
                        <Wrench className="w-3 h-3 mr-1 text-forest-500" />
                        {chain.equipment}
                      </span>
                      <span className="font-semibold text-forest whitespace-nowrap ml-2">
                        {chain.linked_reports_count} reports ({chain.days_span}d)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Detailed Timeline */}
        <div className="lg:col-span-8 fs-card p-6 space-y-6">
          {selectedChain ? (
            <>
              {/* Chain Summary Header */}
              <div className="border-b border-sand-200 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-forest text-sand">
                      {selectedChain.id}
                    </span>
                    <span className="text-xs text-sand-700 font-medium">
                      Reviewer: <strong className="text-forest">{selectedChain.assigned_reviewer}</strong>
                    </span>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium text-sand-700">Review Status:</span>
                    <select
                      value={selectedChain.review_status}
                      disabled={updatingChainId === selectedChain.id}
                      onChange={(e) => handleStatusChange(selectedChain.id, e.target.value as ChainReviewStatus)}
                      className="text-xs font-semibold px-3 py-1.5 fs-input"
                    >
                      {CHAIN_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-forest leading-tight">
                  {selectedChain.title}
                </h3>
                <p className="text-xs text-sand-700 mt-1.5 leading-relaxed">
                  {selectedChain.notes || 'Chronological aggregation of recurring weak signals.'}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-sand-200 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-semibold tracking-[0.08em] text-sand-600 block">
                      Equipment
                    </span>
                    <span className="font-mono font-bold text-forest mt-0.5 block">
                      {selectedChain.equipment}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold tracking-[0.08em] text-sand-600 block">
                      Location
                    </span>
                    <span className="font-semibold text-forest truncate block mt-0.5">
                      {selectedChain.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold tracking-[0.08em] text-sand-600 block">
                      Total Reports
                    </span>
                    <span className="font-semibold text-forest mt-0.5 block">
                      {selectedChain.linked_reports_count} Observations
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold tracking-[0.08em] text-sand-600 block">
                      Time Span
                    </span>
                    <span className="font-semibold text-forest mt-0.5 block">
                      {selectedChain.days_span} Days Total
                    </span>
                  </div>
                </div>
              </div>

              {/* Chronological Observation Timeline */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest mb-5 flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-2 text-forest" />
                  Chronological Observation Timeline
                </h4>

                <div className="relative pl-7 space-y-5 before:absolute before:left-[9px] before:top-3 before:bottom-3 before:w-[2px] before:bg-sand-300">
                  {selectedChain.reports.map((rep, idx) => {
                    const isLatest = idx === selectedChain.reports.length - 1;
                    return (
                      <div key={rep.id} className="relative">
                        {/* Timeline Node */}
                        <div
                          className={`absolute -left-7 top-2 w-4 h-4 rounded-full bg-sand-50 border-[3px] ring-4 ring-sand-50 ${
                            isLatest ? 'border-electric-500' : 'border-forest'
                          }`}
                        />

                        <div className="border border-sand-300 rounded-lg p-4 bg-white/75 hover:bg-white hover:border-forest-300 transition shadow-card">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-forest bg-sand-100 px-2 py-0.5 rounded border border-sand-300">
                                #{idx + 1} • {rep.id}
                              </span>
                              <PriorityBadge priority={rep.priority} size="sm" />
                              <StatusBadge status={rep.status} size="sm" />
                            </div>

                            <div className="text-[11px] text-sand-600 flex items-center space-x-1">
                              <Calendar className="w-3 h-3 text-forest-500" />
                              <span>
                                {new Date(rep.observed_at).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                          </div>

                          <h5 className="text-[13px] font-bold text-forest">{rep.title}</h5>
                          <p className="text-xs text-sand-700 mt-1 line-clamp-2 leading-relaxed">
                            {rep.description}
                          </p>

                          <div className="mt-3 pt-2.5 border-t border-sand-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="text-sand-600 flex items-center">
                              <MapPin className="w-3 h-3 mr-1 text-forest-500" />
                              {rep.area} • Reporter: {rep.reporter_name || 'Anonymous'}
                            </span>
                            <button
                              onClick={() => setInspectReportId(rep.id)}
                              className="font-semibold text-forest hover:text-electric-700 inline-flex items-center space-x-1 transition"
                            >
                              <span>Inspect Report</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Linked Remediations */}
              {selectedChain.actions && selectedChain.actions.length > 0 && (
                <div className="pt-5 border-t border-sand-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest mb-3 flex items-center">
                    <CheckCircle className="w-3.5 h-3.5 mr-2 text-forest-600" />
                    Corrective Actions Linked to this Pattern ({selectedChain.actions.length})
                  </h4>
                  <div className="space-y-2.5">
                    {selectedChain.actions.map((act) => (
                      <div
                        key={act.id}
                        className="p-3.5 bg-sand-100/70 border border-sand-300 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-semibold text-forest">{act.id}</span>
                            <StatusBadge status={act.status} size="sm" />
                          </div>
                          <p className="font-medium text-forest">{act.description}</p>
                        </div>
                        <span className="text-[11px] text-sand-700 whitespace-nowrap">
                          Due: {new Date(act.due_date).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-xs text-sand-600">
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
        <div className="fixed inset-0 z-50 bg-forest-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-sand-50 rounded-xl shadow-modal max-w-lg w-full border border-sand-300 overflow-hidden">
            <div className="bg-forest text-sand px-6 py-4 border-b border-forest-700">
              <h3 className="text-base font-bold text-sand">
                Create New Safety Escalation Chain
              </h3>
              <p className="text-xs text-sand/70 mt-0.5">
                Group recurring weak signals, equipment issues, or location hazards into an audited chain.
              </p>
            </div>

            <form onSubmit={handleCreateChain} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Pattern / Chain Title <span className="text-rust-600">*</span>
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Recurring Hydraulic Leakage Pattern — Pump M-03"
                  className="w-full text-xs p-2.5 fs-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-forest block mb-1.5">
                    Location <span className="text-rust-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Compressor Hall"
                    className="w-full text-xs p-2.5 fs-input"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-forest block mb-1.5">
                    Equipment Tag
                  </label>
                  <input
                    type="text"
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value)}
                    placeholder="e.g. Pump M-03"
                    className="w-full text-xs p-2.5 font-mono fs-input"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Assigned Safety Reviewer
                </label>
                <input
                  type="text"
                  value={newReviewer}
                  onChange={(e) => setNewReviewer(e.target.value)}
                  placeholder="e.g. Ms. Jaya Mishra"
                  className="w-full text-xs p-2.5 fs-input"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Linked Report IDs (comma-separated)
                </label>
                <input
                  type="text"
                  value={newReportIds}
                  onChange={(e) => setNewReportIds(e.target.value)}
                  placeholder="e.g. RPT-001, RPT-002, RPT-003"
                  className="w-full text-xs p-2.5 font-mono fs-input"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Investigation & Pattern Notes
                </label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Summarize root cause hypotheses, physical conditions, and mitigation intent..."
                  rows={2}
                  className="w-full text-xs p-2.5 fs-input"
                />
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
