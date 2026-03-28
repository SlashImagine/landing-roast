import type { Finding, AuditResult, Severity } from './types.js';

const severityWeight: Record<Severity, number> = {
  critical: 15,
  warning: 7,
  info: 2,
  pass: 0,
};

export function calculateScore(findings: Finding[]): number {
  const deductions = findings.reduce((sum, f) => sum + severityWeight[f.severity], 0);
  return Math.max(0, Math.min(100, 100 - deductions));
}

export function getGrade(score: number): { grade: string; emoji: string; roast: string } {
  if (score >= 90) return { grade: 'A', emoji: '🔥', roast: 'This page converts. Respect.' };
  if (score >= 80) return { grade: 'B', emoji: '👍', roast: 'Solid page with room to improve.' };
  if (score >= 65) return { grade: 'C', emoji: '😬', roast: 'Leaving money on the table.' };
  if (score >= 50) return { grade: 'D', emoji: '💀', roast: 'Your landing page needs serious help.' };
  return { grade: 'F', emoji: '🪦', roast: 'This page is a conversion graveyard.' };
}
