import chalk from 'chalk';
import Table from 'cli-table3';
import type { AuditResult, Finding, Severity } from './types.js';
import { getGrade } from './scorer.js';

const severityIcon: Record<Severity, string> = {
  critical: '🔴',
  warning: '🟡',
  info: '🔵',
  pass: '✅',
};

const severityColor: Record<Severity, (s: string) => string> = {
  critical: chalk.red.bold,
  warning: chalk.yellow,
  info: chalk.blue,
  pass: chalk.green,
};

export function formatReport(result: AuditResult): string {
  const { grade, emoji, roast } = getGrade(result.score);
  const lines: string[] = [];

  lines.push('');
  lines.push(chalk.bold.white('━'.repeat(60)));
  lines.push(chalk.bold.white(`  🔥 LANDING ROAST — Conversion Audit`));
  lines.push(chalk.gray(`  ${result.url}`));
  lines.push(chalk.bold.white('━'.repeat(60)));
  lines.push('');

  // Score
  const scoreColor = result.score >= 80 ? chalk.green : result.score >= 60 ? chalk.yellow : chalk.red;
  lines.push(`  ${emoji} Score: ${scoreColor.bold(String(result.score) + '/100')} (Grade: ${chalk.bold(grade)})`);
  lines.push(`  ${chalk.gray(roast)}`);
  lines.push('');

  // Group by category
  const categories = new Map<string, Finding[]>();
  for (const f of result.findings) {
    const cat = categories.get(f.category) || [];
    cat.push(f);
    categories.set(f.category, cat);
  }

  // Sort: categories with criticals first
  const sortedCats = [...categories.entries()].sort((a, b) => {
    const aMax = Math.min(...a[1].map(f => f.severity === 'critical' ? 0 : f.severity === 'warning' ? 1 : 2));
    const bMax = Math.min(...b[1].map(f => f.severity === 'critical' ? 0 : f.severity === 'warning' ? 1 : 2));
    return aMax - bMax;
  });

  for (const [category, findings] of sortedCats) {
    lines.push(chalk.bold.underline(`  ${category}`));
    for (const f of findings) {
      lines.push(`    ${severityIcon[f.severity]} ${severityColor[f.severity](f.message)}`);
      if (f.suggestion) {
        lines.push(`      ${chalk.gray('→ ' + f.suggestion)}`);
      }
    }
    lines.push('');
  }

  // Summary
  const criticals = result.findings.filter(f => f.severity === 'critical').length;
  const warnings = result.findings.filter(f => f.severity === 'warning').length;
  const passes = result.findings.filter(f => f.severity === 'pass').length;

  lines.push(chalk.bold.white('━'.repeat(60)));
  lines.push(`  Summary: ${chalk.red.bold(criticals + ' critical')} · ${chalk.yellow(warnings + ' warnings')} · ${chalk.green(passes + ' passed')}`);
  lines.push(`  Response time: ${result.fetchTimeMs}ms`);
  lines.push(chalk.bold.white('━'.repeat(60)));
  lines.push('');

  if (criticals > 0) {
    lines.push(chalk.red.bold('  🚨 Fix the critical issues first — they\'re costing you conversions.'));
    lines.push('');
  }

  return lines.join('\n');
}

export function formatJSON(result: AuditResult): string {
  return JSON.stringify(result, null, 2);
}
