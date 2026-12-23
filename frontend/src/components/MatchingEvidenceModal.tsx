import React, { useState } from 'react';
import { HazardMatch, ReviewDecision } from '../types';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge } from './StatusBadge';
import {
  X,
  AlertTriangle,
  CheckCircle,
  XCircle,
  HelpCircle,
  Layers,
  MapPin,
  Wrench,
  Clock,
  ExternalLink,
  ShieldAlert,
  Tag
} from 'lucide-react';
import { api } from '../services/api';

interface MatchingEvidenceModalProps {
  match: HazardMatch | null;
  onClose: () => void;
  onDecisionUpdated?: (updatedMatch: HazardMatch) => void;
  onViewReport?: (reportId: string) => void;
}

export const MatchingEvidenceModal: React.FC<MatchingEvidenceModalProps> = ({
  match,
  onClose,
  onDecisionUpdated,
  onViewReport
}) => {
  if (!match) return null;

  const [decision, setDecision] = useState<ReviewDecision>(match.reviewer_decision);
  const [notes, setNotes] = useState(match.reviewer_notes || '');
  const [saving, setSaving] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const ev = match.matching_evidence;
  const targetReport = match.matched_report;

  const handleSaveDecision = async (newDecision: ReviewDecision) => {
    setSaving(true);
    try {
      await api.submitMatchFeedback(match.id, newDecision, notes);
      setDecision(newDecision);
      setFeedbackSuccess(true);
      setTimeout(() => setFeedbackSuccess(false), 3000);
      if (onDecisionUpdated) {
        onDecisionUpdated({
          ...match,
          reviewer_decision: newDecision,
          reviewer_notes: notes
        });
      }
    } catch (err: any) {
      alert(`Failed to save feedback: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden transform transition-all">
        {/* Header */}
        <div className="bg-white border-b border-neutral-200 text-neutral-900 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-neutral-900">Candidate Hazard Matching Evidence</h2>
              <p className="text-xs text-neutral-500">
                Comparing <span className="font-mono font-semibold text-neutral-800">{match.source_report_id}</span> ↔ <span className="font-mono font-semibold text-neutral-800">{match.matched_report_id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Important Scientific Disclaimer Banner */}
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-3.5 flex items-start space-x-3 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-950">Prototype Decision Support: </span>
              The similarity score reflects lexical & TF-IDF vector overlap between report texts. It is <span className="font-semibold underline">not</span> a statistical risk probability or accident prediction. Human safety reviewer evaluation is required.
            </div>
          </div>

          {/* Similarity Score Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Candidate Score</span>
              <div className="text-xl font-bold text-neutral-900 mt-1">
                {(match.similarity_score * 100).toFixed(0)}%
              </div>
              <span className="text-[10px] text-slate-400">TF-IDF Cosine</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Time Interval</span>
              <div className="text-xl font-bold text-slate-800 mt-1 flex items-center justify-center">
                <Clock className="w-4 h-4 mr-1 text-slate-400" />
                {ev.day_interval}d
              </div>
              <span className="text-[10px] text-slate-400">Days Apart</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Shared Equipment</span>
              <div className="text-xs font-bold text-slate-800 mt-2 truncate px-1">
                {ev.shared_equipment ? ev.shared_equipment : 'Different / N/A'}
              </div>
              <span className="text-[10px] text-slate-400">Tag Match</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Location Match</span>
              <div className="text-xs font-bold mt-2 truncate px-1">
                {ev.shared_location ? (
                  <span className="text-emerald-700">Same Building</span>
                ) : (
                  <span className="text-slate-500">Different Area</span>
                )}
              </div>
              <span className="text-[10px] text-slate-400">Spatial Proximity</span>
            </div>
          </div>

          {/* Shared Hazard Keywords */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center">
              <Tag className="w-3.5 h-3.5 mr-1.5 text-neutral-900" />
              Shared Hazard Keywords Detected
            </h4>
            {ev.shared_hazard_keywords && ev.shared_hazard_keywords.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {ev.shared_hazard_keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-neutral-100 text-neutral-800 border border-neutral-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-400 italic">No specific keyword intersection</span>
            )}
          </div>

          {/* Matched Historical Report Preview */}
          {targetReport && (
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Matched Report: {targetReport.id}
                </span>
                <div className="flex items-center space-x-2">
                  <PriorityBadge priority={targetReport.priority} size="sm" />
                  <StatusBadge status={targetReport.status} size="sm" />
                </div>
              </div>
              <h3 className="text-sm font-semibold text-slate-900">{targetReport.title}</h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">
                {targetReport.description}
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200/80 pt-2">
                <span className="flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  {targetReport.location} ({targetReport.area})
                </span>
                {onViewReport && (
                  <button
                    onClick={() => onViewReport(targetReport.id)}
                    className="text-neutral-900 hover:text-neutral-950 font-medium inline-flex items-center space-x-1"
                  >
                    <span>Inspect Full Report</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* AI Evidence Explanation Summary */}
          <div className="bg-slate-100/70 rounded-xl p-4 border border-slate-200">
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center">
              <Layers className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              Explainable Match Synthesis
            </h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              {ev.explanation_summary}
            </p>
          </div>

          {/* Human Reviewer Validation Section */}
          <div className="border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Safety Reviewer Decision & Feedback
              </h4>
              <span className="text-xs font-medium">
                Current Status: <span className="font-semibold capitalize text-neutral-800">{decision}</span>
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Mark whether this candidate observation represents a confirmed recurrence, a distinct incident, or needs field verification.
            </p>

            <div className="grid grid-cols-3 gap-2.5 mb-3">
              <button
                type="button"
                onClick={() => handleSaveDecision('accepted')}
                disabled={saving}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 border transition ${
                  decision === 'accepted'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Accept (Related)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveDecision('investigating')}
                disabled={saving}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 border transition ${
                  decision === 'investigating'
                    ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Investigate</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveDecision('rejected')}
                disabled={saving}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 border transition ${
                  decision === 'rejected'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject (Unrelated)</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-600">Reviewer Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document rationale, physical verification findings, or escalation actions..."
                rows={2}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-neutral-400 focus:border-neutral-400 outline-none"
              />
            </div>

            {feedbackSuccess && (
              <p className="mt-2 text-xs text-emerald-600 font-medium flex items-center">
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                Feedback recorded and saved to audit log.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
