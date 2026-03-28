import type { Finding, Severity } from './types.js';

const severityWeight: Record<Severity, number> = {
  critical: 20,
  warning: 8,
  info: 2,
  pass: 0,
};

export function calculateScore(findings: Finding[]): number {
  const criticals = findings.filter(f => f.severity === 'critical').length;
  const warnings = findings.filter(f => f.severity === 'warning').length;
  const infos = findings.filter(f => f.severity === 'info').length;

  const deductions =
    criticals * severityWeight.critical +
    warnings * severityWeight.warning +
    infos * severityWeight.info;

  return Math.max(0, Math.min(100, 100 - deductions));
}

export function getGrade(score: number): { grade: string; emoji: string; roast: string } {
  if (score >= 90) return { grade: 'A', emoji: '🔥', roast: 'This page converts. Respect.' };
  if (score >= 80) return { grade: 'B', emoji: '👍', roast: 'Solid page with room to improve.' };
  if (score >= 65) return { grade: 'C', emoji: '😬', roast: 'Leaving money on the table.' };
  if (score >= 50) return { grade: 'D', emoji: '💀', roast: 'Your landing page needs serious help.' };
  return { grade: 'F', emoji: '🪦', roast: 'This page is a conversion graveyard.' };
}
