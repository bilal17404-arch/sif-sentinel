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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-forest-950/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-sand-50 rounded-xl shadow-modal max-w-2xl w-full border border-sand-300 overflow-hidden transform transition-all">
        {/* Forest Green Header */}
        <div className="bg-forest text-sand px-6 py-4 flex items-center justify-between border-b border-forest-700">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-forest-700 border border-sand/25 flex items-center justify-center text-sand shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-sand leading-snug">
                Candidate Hazard Matching Evidence
              </h2>
              <p className="text-xs text-sand/70 mt-0.5">
                Comparing{' '}
                <span className="font-mono font-medium text-sand">{match.source_report_id}</span>
                {' '}↔{' '}
                <span className="font-mono font-medium text-sand">{match.matched_report_id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-sand/70 hover:text-sand hover:bg-forest-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Disclaimer Banner */}
          <div className="bg-ochre-50 border border-ochre-200 rounded-lg p-3.5 flex items-start space-x-3 text-xs text-ochre-700">
            <AlertTriangle className="w-4 h-4 text-ochre-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold text-forest">Prototype Decision Support: </span>
              The similarity score reflects lexical & TF-IDF vector overlap between report texts. It is{' '}
              <span className="font-semibold underline">not</span> a statistical risk probability or accident prediction. Human safety reviewer evaluation is required.
            </div>
          </div>

          {/* Similarity Score Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-sand-100/70 border border-sand-300 rounded-lg p-3.5 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-sand-700">
                Candidate Score
              </span>
              <div className="text-xl font-bold text-forest mt-1 font-mono">
                {(match.similarity_score * 100).toFixed(0)}%
              </div>
              <span className="text-[10.5px] text-sand-600">TF-IDF Cosine</span>
            </div>
            <div className="bg-sand-100/70 border border-sand-300 rounded-lg p-3.5 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-sand-700">
                Time Interval
              </span>
              <div className="text-xl font-bold text-forest mt-1 flex items-center justify-center font-mono">
                <Clock className="w-4 h-4 mr-1 text-sand-600" />
                {ev.day_interval}d
              </div>
              <span className="text-[10.5px] text-sand-600">Days Apart</span>
            </div>
            <div className="bg-sand-100/70 border border-sand-300 rounded-lg p-3.5 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-sand-700">
                Shared Equipment
              </span>
              <div className="text-xs font-bold text-forest mt-2 truncate px-1 font-mono">
                {ev.shared_equipment ? ev.shared_equipment : 'Different / N/A'}
              </div>
              <span className="text-[10.5px] text-sand-600">Tag Match</span>
            </div>
            <div className="bg-sand-100/70 border border-sand-300 rounded-lg p-3.5 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-sand-700">
                Location Match
              </span>
              <div className="text-xs font-bold mt-2 truncate px-1">
                {ev.shared_location ? (
                  <span className="text-forest-600">Same Building</span>
                ) : (
                  <span className="text-sand-600">Different Area</span>
                )}
              </div>
              <span className="text-[10.5px] text-sand-600">Spatial Proximity</span>
            </div>
          </div>

          {/* Shared Hazard Keywords */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-forest mb-2 flex items-center">
              <Tag className="w-3.5 h-3.5 mr-1.5 text-forest-500" />
              Shared Hazard Keywords Detected
            </h4>
            {ev.shared_hazard_keywords && ev.shared_hazard_keywords.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {ev.shared_hazard_keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-sand-100 text-forest border border-sand-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-sand-600 italic">No specific keyword intersection</span>
            )}
          </div>

          {/* Matched Historical Report Preview */}
          {targetReport && (
            <div className="border border-sand-300 rounded-lg p-4 bg-white/75">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-semibold text-sand-700 uppercase tracking-[0.08em] font-mono">
                  Matched Report: {targetReport.id}
                </span>
                <div className="flex items-center space-x-2">
                  <PriorityBadge priority={targetReport.priority} size="sm" />
                  <StatusBadge status={targetReport.status} size="sm" />
                </div>
              </div>
              <h3 className="text-sm font-bold text-forest">{targetReport.title}</h3>
              <p className="text-xs text-sand-700 mt-1 line-clamp-3 leading-relaxed">
                {targetReport.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sand-600 border-t border-sand-200 pt-2.5">
                <span className="flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-forest-500" />
                  {targetReport.location} ({targetReport.area})
                </span>
                {onViewReport && (
                  <button
                    onClick={() => onViewReport(targetReport.id)}
                    className="text-forest hover:text-electric-700 font-semibold inline-flex items-center space-x-1 transition"
                  >
                    <span>Inspect Full Report</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Explainable Synthesis */}
          <div className="bg-sand-100 rounded-lg p-4 border border-sand-300">
            <h4 className="text-[11px] font-semibold text-forest uppercase tracking-[0.08em] mb-1.5 flex items-center">
              <Layers className="w-3.5 h-3.5 mr-1.5 text-forest-500" />
              Explainable Match Synthesis
            </h4>
            <p className="text-xs text-sand-700 leading-relaxed">
              {ev.explanation_summary}
            </p>
          </div>

          {/* Human Reviewer Validation Section */}
          <div className="border-t border-sand-300 pt-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-forest">
                Safety Reviewer Decision & Feedback
              </h4>
              <span className="text-xs text-sand-700 font-medium">
                Current Status:{' '}
                <span className="font-semibold capitalize text-electric-700">{decision}</span>
              </span>
            </div>

            <p className="text-xs text-sand-600 mb-3.5">
              Mark whether this candidate observation represents a confirmed recurrence, a distinct incident, or needs field verification.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3.5">
              <button
                type="button"
                onClick={() => handleSaveDecision('accepted')}
                disabled={saving}
                className={`py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 border transition ${
                  decision === 'accepted'
                    ? 'bg-forest text-sand border-forest shadow-card'
                    : 'bg-white/80 text-forest border-sand-300 hover:bg-forest-50 hover:border-forest-300'
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Accept (Related)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveDecision('investigating')}
                disabled={saving}
                className={`py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 border transition ${
                  decision === 'investigating'
                    ? 'bg-electric-50 text-electric-700 border-electric-500 ring-1 ring-electric-500/30'
                    : 'bg-white/80 text-forest border-sand-300 hover:bg-electric-50/60 hover:border-electric-200'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Investigate</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveDecision('rejected')}
                disabled={saving}
                className={`py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 border transition ${
                  decision === 'rejected'
                    ? 'bg-rust-600 text-sand-50 border-rust-600 shadow-card'
                    : 'bg-white/80 text-forest border-sand-300 hover:bg-rust-50 hover:text-rust-700 hover:border-rust-200'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject (Unrelated)</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-forest">Reviewer Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document rationale, physical verification findings, or escalation actions..."
                rows={2}
                className="w-full text-xs p-2.5 fs-input"
              />
            </div>

            {feedbackSuccess && (
              <p className="mt-2.5 text-xs text-forest-600 font-semibold flex items-center">
                <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                Feedback recorded and saved to audit log.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-sand-100 px-6 py-3.5 border-t border-sand-300 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs fs-btn-secondary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
