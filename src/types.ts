export type Severity = 'critical' | 'warning' | 'info' | 'pass';

export interface Finding {
  rule: string;
  category: string;
  severity: Severity;
  message: string;
  suggestion?: string;
  details?: string;
}

export interface AuditResult {
  url: string;
  fetchTimeMs: number;
  statusCode: number;
  title: string;
  findings: Finding[];
  score: number; // 0-100
}

export interface PageData {
  url: string;
  html: string;
  statusCode: number;
  fetchTimeMs: number;
  headers: Record<string, string>;
  redirectCount: number;
  finalUrl: string;
}
