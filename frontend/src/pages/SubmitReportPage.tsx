import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { ReportCreatePayload, Priority, ReportCategory, HazardMatch } from '../types';
import { MatchingEvidenceModal } from '../components/MatchingEvidenceModal';
import {
  CheckCircle2,
  AlertCircle,
  MapPin,
  Tag,
  Layers,
  ArrowRight,
  ExternalLink,
  FileText,
  Clock,
  ShieldCheck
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

export const SubmitReportPage: React.FC = () => {
  const navigate = useNavigate();

  // Form State
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('');
  const [equipment, setEquipment] = useState('');
  const [reportCategory, setReportCategory] = useState<ReportCategory>('Unsafe Condition');
  const [hazardCategory, setHazardCategory] = useState('Oil or Chemical Leakage');
  const [description, setDescription] = useState('');
  const [observedAt, setObservedAt] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [priority, setPriority] = useState<Priority>('High');
  const [reporterName, setReporterName] = useState('Rajesh Sharma (Shift Supervisor)');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [immediateAction, setImmediateAction] = useState('');
  const [correctiveActionSuggestion, setCorrectiveActionSuggestion] = useState('');

  // UI State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    report: any;
    matches: HazardMatch[];
    message: string;
  } | null>(null);

  // Evidence modal
  const [selectedMatch, setSelectedMatch] = useState<HazardMatch | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim() || title.length < 3) {
      setErrorMsg('Please enter a descriptive report title (minimum 3 characters).');
      return;
    }
    if (!location.trim() || !area.trim()) {
      setErrorMsg('Location building/plant and specific area are required.');
      return;
    }
    if (!description.trim() || description.length < 10) {
      setErrorMsg('Please provide a detailed observation description (minimum 10 characters).');
      return;
    }
    if (!observedAt) {
      setErrorMsg('Please specify the date and time when the observation occurred.');
      return;
    }

    setSubmitting(true);

    const payload: ReportCreatePayload = {
      title: title.trim(),
      location: location.trim(),
      area: area.trim(),
      equipment: equipment.trim() || 'N/A',
      report_category: reportCategory,
      hazard_category: hazardCategory,
      description: description.trim(),
      observed_at: new Date(observedAt).toISOString(),
      priority,
      reporter_name: isAnonymous ? 'Anonymous' : reporterName.trim(),
      is_anonymous: isAnonymous,
      immediate_action: immediateAction.trim() || undefined,
      corrective_action_suggestion: correctiveActionSuggestion.trim() || undefined
    };

    try {
      const res = await api.createReport(payload);
      setSubmissionResult(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit report. Please review fields and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNewReport = () => {
    setSubmissionResult(null);
    setTitle('');
    setDescription('');
    setImmediateAction('');
    setCorrectiveActionSuggestion('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-12">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-forest">
          Submit Safety Observation Report
        </h2>
        <p className="text-[13px] text-sand-700 mt-1">
          Record unsafe acts, conditions, or near-misses. The engine will evaluate lexical & spatial signals against historical observations.
        </p>
      </div>

      {/* SUCCESS & AI MATCHING RESULTS VIEW */}
      {submissionResult && (
        <div className="space-y-6">
          <div className="bg-forest-50 border border-forest-200 rounded-xl p-6 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-lg bg-forest text-sand flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-forest">
                    Observation Saved Successfully — ID:{' '}
                    <span className="font-mono">{submissionResult.report.id}</span>
                  </h3>
                  <p className="text-xs text-forest-700 mt-0.5 leading-relaxed">
                    {submissionResult.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleStartNewReport}
                  className="px-3.5 py-2 text-xs fs-btn-secondary"
                >
                  Submit Another Report
                </button>
                <button
                  onClick={() => navigate(`/incidents?search=${submissionResult.report.id}`)}
                  className="px-4 py-2 text-xs fs-btn-primary inline-flex items-center space-x-1.5"
                >
                  <span>View in Incident Table</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Post-submission Similarity Candidate Matching Card */}
          <div className="fs-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-sand-200">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-electric-50 border border-electric-200 text-electric-700 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-forest">
                    AI Similarity Analysis — Historical Match Candidates ({submissionResult.matches.length})
                  </h3>
                  <p className="text-xs text-sand-600 mt-0.5">
                    Cross-referenced against historical reports using TF-IDF text vectorization and multi-signal heuristics.
                  </p>
                </div>
              </div>
            </div>

            {submissionResult.matches.length === 0 ? (
              <div className="bg-sand-100 rounded-lg p-6 text-center text-xs text-sand-700 border border-sand-300">
                No historical records exceeded the similarity threshold for this observation. It appears to be an isolated incident.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-ochre-50 border border-ochre-200 rounded-lg p-3.5 text-xs text-ochre-700">
                  <span className="font-semibold text-forest">Notice:</span> Similarity score indicates semantic and entity correlation. It does not calculate accident risk probability. Human review is required.
                </div>

                {submissionResult.matches.map((m) => (
                  <div
                    key={m.id}
                    className="border border-sand-300 rounded-lg p-4 bg-white/70 hover:bg-white hover:border-electric-400 transition space-y-2.5 shadow-card"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-forest bg-sand-100 px-2 py-0.5 rounded border border-sand-300">
                          {m.matched_report_id}
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded font-semibold bg-electric-50 text-electric-700 border border-electric-200 font-mono">
                          {(m.similarity_score * 100).toFixed(0)}% Similarity
                        </span>
                        <span className="text-[11px] text-sand-600">
                          {m.matching_evidence?.day_interval} days apart
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedMatch(m)}
                        className="text-xs font-semibold text-forest hover:text-electric-700 inline-flex items-center space-x-1 transition"
                      >
                        <span>Examine Evidence & Decide</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="text-[13px] font-bold text-forest">
                      {m.matched_report?.title}
                    </h4>

                    <p className="text-xs text-sand-700 line-clamp-2 leading-relaxed">
                      {m.matched_report?.description}
                    </p>

                    <div className="pt-2.5 border-t border-sand-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sand-600">
                      <span className="italic">{m.matching_evidence?.explanation_summary}</span>
                      <span className="capitalize font-semibold text-forest">
                        Decision: {m.reviewer_decision}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FORM INPUT CONTAINER */}
      {!submissionResult && (
        <form onSubmit={handleSubmit} className="fs-card p-6 sm:p-8 space-y-7">
          {errorMsg && (
            <div className="bg-rust-50 border border-rust-200 text-rust-700 px-4 py-3 rounded-lg text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Classification & Core Identifiers */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest flex items-center pb-2 border-b border-sand-200">
              <Tag className="w-3.5 h-3.5 mr-2 text-forest" />
              Incident Classification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Report Category <span className="text-rust-600">*</span>
                </label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
                  className="w-full text-[13px] px-3.5 py-2.5 font-medium fs-input"
                  required
                >
                  {REPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Hazard Classification <span className="text-rust-600">*</span>
                </label>
                <select
                  value={hazardCategory}
                  onChange={(e) => setHazardCategory(e.target.value)}
                  className="w-full text-[13px] px-3.5 py-2.5 font-medium fs-input"
                  required
                >
                  {HAZARD_CATEGORIES.map((hz) => (
                    <option key={hz} value={hz}>{hz}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Report Title */}
            <div>
              <label className="text-xs font-semibold text-forest block mb-1.5">
                Report Title / Brief Summary <span className="text-rust-600">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Hydraulic oil leak discovered around Pump M-03 casing seal"
                className="w-full text-[13px] px-3.5 py-2.5 font-medium fs-input"
                required
              />
            </div>
          </div>

          {/* Section 2: Spatial & Equipment Context */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest flex items-center pb-2 border-b border-sand-200">
              <MapPin className="w-3.5 h-3.5 mr-2 text-forest" />
              Location & Equipment Context
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Location / Department <span className="text-rust-600">*</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Building A - Compressor Hall"
                  className="w-full text-[13px] px-3.5 py-2.5 fs-input"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Specific Area / Bay <span className="text-rust-600">*</span>
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. North Pump Bay 2"
                  className="w-full text-[13px] px-3.5 py-2.5 fs-input"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Equipment / Machine Tag
                </label>
                <input
                  type="text"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  placeholder="e.g. Pump M-03 (or N/A)"
                  className="w-full text-[13px] px-3.5 py-2.5 font-mono fs-input"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Detailed Description */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest flex items-center pb-2 border-b border-sand-200">
              <FileText className="w-3.5 h-3.5 mr-2 text-forest" />
              Observation Details
            </h3>
            <label className="text-xs font-semibold text-forest block pt-2">
              Detailed Observation Description <span className="text-rust-600">*</span>
            </label>
            <p className="text-[11.5px] text-sand-600">
              Be specific regarding leak rate, surface condition, equipment behavior, and proximity to walkways.
            </p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact details: e.g. During shift inspection at 09:30, observed oil dripping from the flange seal of Pump M-03 onto the walkway. Floor is slick and poses immediate slip risk..."
              rows={4}
              className="w-full text-[13px] p-3.5 leading-relaxed fs-input"
              required
            />
          </div>

          {/* Section 4: Date, Priority, Reporter */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest flex items-center pb-2 border-b border-sand-200">
              <Clock className="w-3.5 h-3.5 mr-2 text-forest" />
              Timing, Priority & Reporter
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Date & Time Observed <span className="text-rust-600">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={observedAt}
                  onChange={(e) => setObservedAt(e.target.value)}
                  className="w-full text-[13px] px-3.5 py-2.5 fs-input"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Initial Priority <span className="text-rust-600">*</span>
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full text-[13px] px-3.5 py-2.5 font-medium fs-input"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-forest">Reporter Name</label>
                  <label className="text-[11.5px] text-forest font-medium flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="mr-1.5 rounded border-sand-400 text-electric-600 accent-electric-500 focus:ring-electric-500/30"
                    />
                    Anonymous
                  </label>
                </div>
                <input
                  type="text"
                  disabled={isAnonymous}
                  value={isAnonymous ? 'Anonymous Observer' : reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Full Name / Designation"
                  className={`w-full text-[13px] px-3.5 py-2.5 rounded-lg border outline-none transition ${
                    isAnonymous
                      ? 'bg-sand-100 text-sand-600 border-sand-300 cursor-not-allowed'
                      : 'fs-input'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Section 5: Containment & Remediation Suggestions */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest flex items-center pb-2 border-b border-sand-200">
              <ShieldCheck className="w-3.5 h-3.5 mr-2 text-forest" />
              Immediate & Suggested Actions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Immediate Action Taken
                </label>
                <textarea
                  value={immediateAction}
                  onChange={(e) => setImmediateAction(e.target.value)}
                  placeholder="e.g. Placed caution wet floor cone, wiped oil puddle, closed auxiliary valve..."
                  rows={2}
                  className="w-full text-[13px] p-3 fs-input"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-forest block mb-1.5">
                  Suggested Corrective Action
                </label>
                <textarea
                  value={correctiveActionSuggestion}
                  onChange={(e) => setCorrectiveActionSuggestion(e.target.value)}
                  placeholder="e.g. Schedule mechanical seal rebuild on Pump M-03 before next run cycle..."
                  rows={2}
                  className="w-full text-[13px] p-3 fs-input"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-5 border-t border-sand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-[11.5px] text-sand-600">
              * Required fields. Submissions are saved persistently and cross-analyzed.
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => navigate('/incidents')}
                className="px-4 py-2.5 text-xs fs-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-[13px] fs-btn-primary"
              >
                {submitting ? 'Analyzing & Saving...' : 'Save & Run AI Match Analysis'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Candidate Evidence Modal */}
      {selectedMatch && (
        <MatchingEvidenceModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onDecisionUpdated={(updated) => {
            if (submissionResult) {
              setSubmissionResult({
                ...submissionResult,
                matches: submissionResult.matches.map((m) => (m.id === updated.id ? updated : m))
              });
            }
          }}
        />
      )}
    </div>
  );
};
