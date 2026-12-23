import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AuditLogItem } from '../types';
import {
  Shield,
  Sliders,
  History,
  CheckCircle
} from 'lucide-react';

export const SettingsAboutPage: React.FC = () => {
  const [threshold, setThreshold] = useState('0.35');
  const [savingThreshold, setSavingThreshold] = useState(false);
  const [thresholdSuccess, setThresholdSuccess] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settings, logs] = await Promise.all([
        api.getSettings(),
        api.getAuditLogs()
      ]);
      const thSetting = settings.find((s) => s.key === 'similarity_threshold');
      if (thSetting) {
        setThreshold(thSetting.value);
      }
      setAuditLogs(logs);
    } catch (err: any) {
      alert(`Failed to load system settings: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingThreshold(true);
    try {
      await api.updateSetting('similarity_threshold', threshold);
      setThresholdSuccess(true);
      setTimeout(() => setThresholdSuccess(false), 3000);
    } catch (err: any) {
      alert(`Failed to update threshold: ${err.message}`);
    } finally {
      setSavingThreshold(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-16">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          System Settings & Preferences
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure NLP similarity sensitivity cutoff and review operational audit logs.
        </p>
      </div>

      {/* PROTOTYPE CONFIGURATION CARD */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Similarity Matching Engine Configuration
            </h3>
            <p className="text-xs text-slate-500">
              Adjust NLP vectorization sensitivity cutoff for candidate hazard detection.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveThreshold} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                TF-IDF Cosine Similarity Threshold: <span className="text-neutral-900 font-bold">{threshold}</span>
              </label>
              <span className="text-[11px] text-slate-400">Default: 0.35</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="0.80"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>0.10 (High Recall / More Matches)</span>
              <span>0.40 (Balanced)</span>
              <span>0.80 (High Precision / Strict Overlap)</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-emerald-600 font-medium">
              {thresholdSuccess && 'Configuration updated successfully.'}
            </span>
            <button
              type="submit"
              disabled={savingThreshold}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-xs transition"
            >
              {savingThreshold ? 'Saving...' : 'Update Threshold Setting'}
            </button>
          </div>
        </form>
      </div>

      {/* RESPONSIBLE DESIGN & SCOPE LIMITATIONS */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Responsible Design & Scope Boundaries
            </h3>
            <p className="text-xs text-slate-500">
              Ethical transparency and operational boundaries of the decision-support system.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <strong className="text-slate-900 block mb-0.5">1. Decision-Support Only</strong>
            SIF Sentinel assists safety reviewers by organizing observations and highlighting lexical overlaps. It is not an autonomous safety authority and does not predict future accidents.
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <strong className="text-slate-900 block mb-0.5">2. Software-Only Scope</strong>
            This platform is software-based. Physical IoT hardware, temperature probes, vibration sensors, and CCTV streams are outside the current implementation and represent possible future enhancements.
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <strong className="text-slate-900 block mb-0.5">3. Human Review Requirement</strong>
            Text similarity can yield both false positives (unrelated issues sharing a common word) and false negatives (different descriptions of the same hazard). Every candidate match requires human validation.
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <strong className="text-slate-900 block mb-0.5">4. Demonstration Scenario Data</strong>
            Baseline records (such as Pump M-03 hydraulic leaks) are synthetic scenario observations created solely for technical evaluation and verification.
          </div>
        </div>
      </div>

      {/* AUDIT LOG PREVIEW */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <History className="w-4 h-4 text-slate-500" />
            <h3 className="text-sm font-bold text-slate-900">System Audit Trail</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Last 25 entries</span>
        </div>

        <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex items-start justify-between">
              <div>
                <span className="font-mono text-[11px] text-neutral-900 font-semibold mr-2">
                  [{log.entity_type.toUpperCase()}:{log.entity_id}]
                </span>
                <span className="text-slate-700">{log.details}</span>
              </div>
              <span className="text-[10px] text-slate-400 whitespace-nowrap ml-4">
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
