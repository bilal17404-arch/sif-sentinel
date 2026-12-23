import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { ReportCreatePayload, Priority, ReportCategory, HazardMatch } from '../types';
import { MatchingEvidenceModal } from '../components/MatchingEvidenceModal';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Wrench,
  MapPin,
  Tag,
  FileText,
  Layers,
  ArrowRight,
  ExternalLink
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

    // Validation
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
    <div className="max-w-4xl mx-auto space-y-7 pb-16">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Submit Safety Observation Report
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Record unsafe acts, conditions, or near-misses. The engine will evaluate lexical & spatial signals against historical observations.
        </p>
      </div>

      {/* SUCCESS & AI MATCHING RESULTS VIEW */}
      {submissionResult && (
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-emerald-950">
                    Observation Saved Successfully — ID: {submissionResult.report.id}
                  </h3>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    {submissionResult.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleStartNewReport}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100/70 transition"
                >
                  Submit Another Report
                </button>
                <button
                  onClick={() => navigate(`/incidents?search=${submissionResult.report.id}`)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition flex items-center space-x-1"
                >
                  <span>View in Incident Table</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Core Innovation: Post-submission Similarity Candidate Matching Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200 text-neutral-800 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    AI Similarity Analysis — Historical Match Candidates ({submissionResult.matches.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Cross-referenced against historical reports using TF-IDF text vectorization and multi-signal heuristics.
                  </p>
                </div>
              </div>
            </div>

            {submissionResult.matches.length === 0 ? (
              <div className="bg-slate-50 rounded-xl p-6 text-center text-xs text-slate-500 border border-slate-200">
                No historical records exceeded the similarity threshold for this observation. It appears to be an isolated incident.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 text-xs text-amber-900">
                  <span className="font-semibold">Notice:</span> Similarity score indicates semantic and entity correlation. It does not calculate accident risk probability. Human review is required.
                </div>

                {submissionResult.matches.map((m) => (
                  <div
                    key={m.id}
                    className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-white hover:border-neutral-400 transition space-y-2 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {m.matched_report_id}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-neutral-100 text-neutral-800">
                          {(m.similarity_score * 100).toFixed(0)}% Similarity
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {m.matching_evidence?.day_interval} days apart
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedMatch(m)}
                        className="text-xs font-semibold text-neutral-900 hover:text-neutral-950 flex items-center space-x-1"
                      >
                        <span>Examine Evidence & Decide</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900">
                      {m.matched_report?.title}
                    </h4>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {m.matched_report?.description}
                    </p>

                    <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="italic">{m.matching_evidence?.explanation_summary}</span>
                      <span className="capitalize font-semibold text-slate-700">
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
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200/90 rounded-2xl p-7 shadow-xs space-y-6">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Classification & Core Identifiers */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center">
              <Tag className="w-3.5 h-3.5 mr-1.5 text-neutral-900" />
              Incident Classification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Report Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-medium focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                >
                  {REPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Hazard Classification <span className="text-red-500">*</span>
                </label>
                <select
                  value={hazardCategory}
                  onChange={(e) => setHazardCategory(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-medium focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                >
                  {HAZARD_CATEGORIES.map((hz) => (
                    <option key={hz} value={hz}>{hz}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Report Title */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Report Title / Brief Summary <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Hydraulic oil leak discovered around Pump M-03 casing seal"
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-medium focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
              required
            />
          </div>

          {/* Section 3: Spatial & Equipment Context */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-neutral-900" />
              Location & Equipment Context
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Location / Department <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Building A - Compressor Hall"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Specific Area / Bay <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. North Pump Bay 2"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Equipment / Machine Tag
                </label>
                <input
                  type="text"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  placeholder="e.g. Pump M-03 (or N/A)"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Detailed Description */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Detailed Observation Description <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-slate-400 mb-2">
              Be specific regarding leak rate, surface condition, equipment behavior, and proximity to walkways.
            </p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact details: e.g. During shift inspection at 09:30, observed oil dripping from the flange seal of Pump M-03 onto the walkway. Floor is slick and poses immediate slip risk..."
              rows={4}
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none leading-relaxed"
              required
            />
          </div>

          {/* Section 5: Date, Priority, Reporter */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Date & Time Observed <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={observedAt}
                onChange={(e) => setObservedAt(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Initial Priority <span className="text-red-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 font-medium focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Reporter Name</label>
                <label className="text-[11px] text-neutral-900 font-medium flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="mr-1 rounded text-neutral-900 focus:ring-neutral-400"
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
                className={`w-full text-xs rounded-xl px-3 py-2.5 border outline-none ${
                  isAnonymous ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-slate-50 text-slate-800 border-slate-300 focus:bg-white'
                }`}
              />
            </div>
          </div>

          {/* Section 6: Containment & Remediation Suggestions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Immediate Action Taken
              </label>
              <textarea
                value={immediateAction}
                onChange={(e) => setImmediateAction(e.target.value)}
                placeholder="e.g. Placed caution wet floor cone, wiped oil puddle, closed auxiliary valve..."
                rows={2}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Suggested Corrective Action
              </label>
              <textarea
                value={correctiveActionSuggestion}
                onChange={(e) => setCorrectiveActionSuggestion(e.target.value)}
                placeholder="e.g. Schedule mechanical seal rebuild on Pump M-03 before next run cycle..."
                rows={2}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:ring-2 focus:ring-neutral-400 outline-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              * Required fields. Submissions are saved persistently and cross-analyzed.
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => navigate('/incidents')}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 text-xs font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white shadow-md shadow-neutral-900/10 transition disabled:opacity-50"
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
