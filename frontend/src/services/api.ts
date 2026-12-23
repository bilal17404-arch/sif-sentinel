import {
  SafetyReport,
  ReportCreatePayload,
  DashboardSummary,
  DashboardCharts,
  RepeatedHazardAlert,
  EscalationChain,
  CorrectiveAction,
  ProjectInfo,
  AuditLogItem,
  ReviewDecision
} from '../types';

const API_ROOT = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const API_BASE = `${API_ROOT}/api`;

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errDetail = 'An unexpected server error occurred';
    try {
      const errJson = await response.json();
      errDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errDetail = response.statusText || `HTTP ${response.status}`;
    }
    throw new Error(errDetail);
  }
  return response.json();
}

export const api = {
  // Dashboard
  async getDashboardSummary(): Promise<DashboardSummary> {
    const res = await fetch(`${API_BASE}/dashboard/summary`);
    return handleResponse<DashboardSummary>(res);
  },

  async getDashboardCharts(): Promise<DashboardCharts> {
    const res = await fetch(`${API_BASE}/dashboard/charts`);
    return handleResponse<DashboardCharts>(res);
  },

  async getRepeatedAlerts(): Promise<RepeatedHazardAlert[]> {
    const res = await fetch(`${API_BASE}/dashboard/alerts`);
    return handleResponse<RepeatedHazardAlert[]>(res);
  },

  // Reports
  async getReports(params: {
    search?: string;
    report_category?: string;
    hazard_category?: string;
    priority?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    page_size?: number;
  }): Promise<{ items: SafetyReport[]; total: number; page: number; total_pages: number }> {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        sp.append(k, String(v));
      }
    });
    const res = await fetch(`${API_BASE}/reports?${sp.toString()}`);
    return handleResponse(res);
  },

  async getReportById(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/reports/${id}`);
    return handleResponse(res);
  },

  async createReport(payload: ReportCreatePayload): Promise<{
    report: SafetyReport;
    matches: any[];
    candidate_matches_count: number;
    message: string;
  }> {
    const res = await fetch(`${API_BASE}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse(res);
  },

  async updateReport(id: string, updates: Partial<SafetyReport>): Promise<SafetyReport> {
    const res = await fetch(`${API_BASE}/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return handleResponse<SafetyReport>(res);
  },

  async deleteReport(id: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/reports/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  // Match Feedback
  async submitMatchFeedback(matchId: number, decision: ReviewDecision, notes?: string): Promise<any> {
    const res = await fetch(`${API_BASE}/matches/${matchId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, notes })
    });
    return handleResponse(res);
  },

  // Escalation Chains
  async getEscalationChains(params?: { status?: string; equipment?: string }): Promise<EscalationChain[]> {
    const sp = new URLSearchParams();
    if (params?.status) sp.append('status', params.status);
    if (params?.equipment) sp.append('equipment', params.equipment);
    const res = await fetch(`${API_BASE}/escalation-chains?${sp.toString()}`);
    return handleResponse<EscalationChain[]>(res);
  },

  async getEscalationChainById(id: string): Promise<EscalationChain> {
    const res = await fetch(`${API_BASE}/escalation-chains/${id}`);
    return handleResponse<EscalationChain>(res);
  },

  async createEscalationChain(payload: {
    title: string;
    location: string;
    equipment?: string;
    assigned_reviewer?: string;
    review_status?: string;
    notes?: string;
    report_ids?: string[];
  }): Promise<EscalationChain> {
    const res = await fetch(`${API_BASE}/escalation-chains`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<EscalationChain>(res);
  },

  async updateEscalationChain(id: string, updates: Partial<EscalationChain>): Promise<EscalationChain> {
    const res = await fetch(`${API_BASE}/escalation-chains/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return handleResponse<EscalationChain>(res);
  },

  async linkReportToChain(chainId: string, reportId: string): Promise<EscalationChain> {
    const res = await fetch(`${API_BASE}/escalation-chains/${chainId}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_id: reportId })
    });
    return handleResponse<EscalationChain>(res);
  },

  async unlinkReportFromChain(chainId: string, reportId: string): Promise<EscalationChain> {
    const res = await fetch(`${API_BASE}/escalation-chains/${chainId}/reports/${reportId}`, {
      method: 'DELETE'
    });
    return handleResponse<EscalationChain>(res);
  },

  // Corrective Actions
  async getCorrectiveActions(params?: {
    status?: string;
    priority?: string;
    assigned_to?: string;
    report_id?: string;
    overdue_only?: boolean;
  }): Promise<CorrectiveAction[]> {
    const sp = new URLSearchParams();
    if (params?.status) sp.append('status', params.status);
    if (params?.priority) sp.append('priority', params.priority);
    if (params?.assigned_to) sp.append('assigned_to', params.assigned_to);
    if (params?.report_id) sp.append('report_id', params.report_id);
    if (params?.overdue_only) sp.append('overdue_only', 'true');
    const res = await fetch(`${API_BASE}/actions?${sp.toString()}`);
    return handleResponse<CorrectiveAction[]>(res);
  },

  async createCorrectiveAction(payload: Partial<CorrectiveAction>): Promise<CorrectiveAction> {
    const res = await fetch(`${API_BASE}/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse<CorrectiveAction>(res);
  },

  async updateCorrectiveAction(id: string, updates: Partial<CorrectiveAction>): Promise<CorrectiveAction> {
    const res = await fetch(`${API_BASE}/actions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return handleResponse<CorrectiveAction>(res);
  },

  async deleteCorrectiveAction(id: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/actions/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  // Analytics & Intelligence
  async getAnalytics(days = 60, reportCategory?: string): Promise<any> {
    const sp = new URLSearchParams({ days: String(days) });
    if (reportCategory) sp.append('report_category', reportCategory);
    const res = await fetch(`${API_BASE}/analytics?${sp.toString()}`);
    return handleResponse(res);
  },

  // Info & Settings
  async getAcademicInfo(): Promise<ProjectInfo> {
    const res = await fetch(`${API_BASE}/info`);
    return handleResponse<ProjectInfo>(res);
  },

  async getSettings(): Promise<Array<{ key: string; value: string; description?: string }>> {
    const res = await fetch(`${API_BASE}/settings`);
    return handleResponse(res);
  },

  async updateSetting(key: string, value: string): Promise<any> {
    const res = await fetch(`${API_BASE}/settings/${key}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value })
    });
    return handleResponse(res);
  },

  async getAuditLogs(): Promise<AuditLogItem[]> {
    const res = await fetch(`${API_BASE}/settings/audit-logs`);
    return handleResponse(res);
  },

  getExportCsvUrl(filters?: Record<string, string>): string {
    const sp = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v) sp.append(k, v);
      });
    }
    return `${API_BASE}/export/reports.csv?${sp.toString()}`;
  }
};
