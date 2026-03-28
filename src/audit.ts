import * as cheerio from 'cheerio';
import type { AuditResult, PageData } from './types.js';
import { allRules } from './rules.js';
import { calculateScore } from './scorer.js';

export function auditPage(page: PageData): AuditResult {
  const $ = cheerio.load(page.html);
  const findings = allRules.flatMap(rule => rule(page, $));
  const score = calculateScore(findings);
  const title = $('title').text().trim() || '(no title)';

  return {
    url: page.finalUrl || page.url,
    fetchTimeMs: page.fetchTimeMs,
    statusCode: page.statusCode,
    title,
    findings,
    score,
  };
}
