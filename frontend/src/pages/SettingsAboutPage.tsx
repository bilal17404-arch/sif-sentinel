import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AuditLogItem } from '../types';
import {
  Shield,
  Sliders,
  History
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
    <div className="max-w-4xl mx-auto space-y-7 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-forest">
          System Settings & Preferences
        </h2>
        <p className="text-[13px] text-sand-700 mt-1">
          Configure NLP similarity sensitivity cutoff and review operational audit logs.
        </p>
      </div>

      {/* Prototype Configuration Card */}
      <div className="fs-card p-6 space-y-5">
        <div className="flex items-center space-x-3 pb-4 border-b border-sand-200">
          <div className="w-9 h-9 rounded-lg bg-sand-100 border border-sand-300 text-forest flex items-center justify-center shrink-0">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-forest">
              Similarity Matching Engine Configuration
            </h3>
            <p className="text-xs text-sand-600 mt-0.5">
              Adjust NLP vectorization sensitivity cutoff for candidate hazard detection.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveThreshold} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-forest">
                TF-IDF Cosine Similarity Threshold:{' '}
                <span className="font-mono font-bold text-electric-700 bg-electric-50 border border-electric-200 px-2 py-0.5 rounded ml-1">
                  {threshold}
                </span>
              </label>
              <span className="text-[11px] font-mono text-sand-600">Default: 0.35</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="0.80"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full h-2 bg-sand-200 rounded-lg appearance-none cursor-pointer accent-electric-500"
            />
            <div className="flex justify-between text-[10.5px] text-sand-600 mt-1.5">
              <span>0.10 (High Recall / More Matches)</span>
              <span>0.40 (Balanced)</span>
              <span>0.80 (High Precision / Strict Overlap)</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sand-200">
            <span className="text-xs text-forest-600 font-semibold">
              {thresholdSuccess && 'Configuration updated successfully.'}
            </span>
            <button
              type="submit"
              disabled={savingThreshold}
              className="px-4 py-2 text-xs fs-btn-primary"
            >
              {savingThreshold ? 'Saving...' : 'Update Threshold Setting'}
            </button>
          </div>
        </form>
      </div>

      {/* Responsible Design & Scope Boundaries */}
      <div className="fs-card p-6 space-y-4">
        <div className="flex items-center space-x-3 pb-4 border-b border-sand-200">
          <div className="w-9 h-9 rounded-lg bg-ochre-50 border border-ochre-200 text-ochre-600 flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-forest">
              Responsible Design & Scope Boundaries
            </h3>
            <p className="text-xs text-sand-600 mt-0.5">
              Ethical transparency and operational boundaries of the decision-support system.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-sand-700 leading-relaxed">
          <div className="p-4 bg-sand-100/70 rounded-lg border border-sand-300">
            <strong className="text-forest block mb-1">1. Decision-Support Only</strong>
            SIF Sentinel assists safety reviewers by organizing observations and highlighting lexical overlaps. It is not an autonomous safety authority and does not predict future accidents.
          </div>

          <div className="p-4 bg-sand-100/70 rounded-lg border border-sand-300">
            <strong className="text-forest block mb-1">2. Software-Only Scope</strong>
            This platform is software-based. Physical IoT hardware, temperature probes, vibration sensors, and CCTV streams are outside the current implementation and represent possible future enhancements.
          </div>

          <div className="p-4 bg-sand-100/70 rounded-lg border border-sand-300">
            <strong className="text-forest block mb-1">3. Human Review Requirement</strong>
            Text similarity can yield both false positives (unrelated issues sharing a common word) and false negatives (different descriptions of the same hazard). Every candidate match requires human validation.
          </div>

          <div className="p-4 bg-sand-100/70 rounded-lg border border-sand-300">
            <strong className="text-forest block mb-1">4. Demonstration Scenario Data</strong>
            Baseline records (such as Pump M-03 hydraulic leaks) are synthetic scenario observations created solely for technical evaluation and verification.
          </div>
        </div>
      </div>

      {/* Audit Log Stream */}
      <div className="fs-card p-6 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-sand-200">
          <div className="flex items-center space-x-2.5">
            <History className="w-4 h-4 text-forest-500" />
            <h3 className="text-sm font-bold text-forest">System Audit Trail</h3>
          </div>
          <span className="text-[11px] text-sand-600 font-mono">Last 25 entries</span>
        </div>

        {loading ? (
          <div className="py-6 text-center text-xs text-sand-600">Loading audit logs...</div>
        ) : (
          <div className="divide-y divide-sand-200 max-h-60 overflow-y-auto text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] text-forest bg-sand-100 border border-sand-300 px-1.5 py-0.5 rounded font-semibold mr-2">
                    {log.entity_type.toUpperCase()}:{log.entity_id}
                  </span>
                  <span className="text-sand-700">{log.details}</span>
                </div>
                <span className="text-[10.5px] font-mono text-sand-600 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
