import chalk from 'chalk';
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

  const DIVIDER = chalk.bold.white('━'.repeat(62));

  lines.push('');
  lines.push(DIVIDER);
  lines.push(chalk.bold.white(`  🔥 LANDING ROAST — Conversion Audit`));
  lines.push(chalk.gray(`  ${result.url}`));
  if (result.title && result.title !== '(no title)') {
    lines.push(chalk.gray(`  "${result.title}"`));
  }
  lines.push(DIVIDER);
  lines.push('');

  // Score block
  const scoreColor = result.score >= 80 ? chalk.green : result.score >= 60 ? chalk.yellow : chalk.red;
  lines.push(`  ${emoji} Score: ${scoreColor.bold(String(result.score) + '/100')} (Grade: ${chalk.bold(grade)})`);
  lines.push(`  ${chalk.gray(roast)}`);
  lines.push('');

  // Category ordering: criticals first, then warnings, then info/pass
  const categories = new Map<string, Finding[]>();
  for (const f of result.findings) {
    const cat = categories.get(f.category) ?? [];
    cat.push(f);
    categories.set(f.category, cat);
  }

  const severityRank: Record<Severity, number> = { critical: 0, warning: 1, info: 2, pass: 3 };
  const sortedCats = [...categories.entries()].sort((a, b) => {
    const aMin = Math.min(...a[1].map(f => severityRank[f.severity]));
    const bMin = Math.min(...b[1].map(f => severityRank[f.severity]));
    return aMin - bMin;
  });

  for (const [category, findings] of sortedCats) {
    // Sort findings within category: criticals first
    const sorted = [...findings].sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
    lines.push(chalk.bold(`  ${category}`));
    for (const f of sorted) {
      lines.push(`    ${severityIcon[f.severity]} ${severityColor[f.severity](f.message)}`);
      if (f.suggestion && f.severity !== 'pass') {
        lines.push(`      ${chalk.gray('→ ' + f.suggestion)}`);
      }
    }
    lines.push('');
  }

  // Summary
  const criticals = result.findings.filter(f => f.severity === 'critical').length;
  const warnings = result.findings.filter(f => f.severity === 'warning').length;
  const passes = result.findings.filter(f => f.severity === 'pass').length;

  lines.push(DIVIDER);
  lines.push(
    `  Summary: ${chalk.red.bold(criticals + ' critical')} · ${chalk.yellow(warnings + ' warnings')} · ${chalk.green(passes + ' passed')}`
  );
  lines.push(`  Response time: ${result.fetchTimeMs}ms · Checks run: ${result.findings.length}`);
  lines.push(DIVIDER);
  lines.push('');

  if (criticals > 0) {
    lines.push(chalk.red.bold("  🚨 Fix the critical issues first — they're killing your conversions."));
    lines.push('');
  } else if (warnings > 0) {
    lines.push(chalk.yellow("  ⚠️  Warnings resolved = more conversions. Don't leave money on the table."));
    lines.push('');
  } else {
    lines.push(chalk.green.bold("  \u2728 Clean sweep! Share this score \u2014 you\u2019ve earned it."));
    lines.push('');
  }

  return lines.join('\n');
}

export function formatJSON(result: AuditResult): string {
  return JSON.stringify(result, null, 2);
}
