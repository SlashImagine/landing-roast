import { describe, it, expect } from 'vitest';
import { auditPage } from '../src/audit.js';
import type { PageData } from '../src/types.js';
import { readFileSync } from 'fs';
import { join } from 'path';

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, 'fixtures', name), 'utf-8');
}

function makePage(html: string): PageData {
  return {
    url: 'https://example.com',
    html,
    statusCode: 200,
    fetchTimeMs: 400,
    headers: {},
    redirectCount: 0,
    finalUrl: 'https://example.com',
  };
}

describe('auditPage', () => {
  it('returns a valid AuditResult', () => {
    const html = loadFixture('good-page.html');
    const result = auditPage(makePage(html));

    expect(result.url).toBe('https://example.com');
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.findings).toBeInstanceOf(Array);
    expect(result.findings.length).toBeGreaterThan(0);
    expect(result.statusCode).toBe(200);
    expect(result.title).toBeDefined();
  });

  it('scores good page higher than bad page', () => {
    const good = auditPage(makePage(loadFixture('good-page.html')));
    const bad = auditPage(makePage(loadFixture('bad-page.html')));
    expect(good.score).toBeGreaterThan(bad.score);
  });

  it('extracts page title', () => {
    const result = auditPage(makePage('<html><head><title>My Page</title></head><body><h1>Test</h1></body></html>'));
    expect(result.title).toBe('My Page');
  });

  it('handles missing title gracefully', () => {
    const result = auditPage(makePage('<html><body><h1>No Title Page</h1></body></html>'));
    expect(result.title).toBe('(no title)');
  });

  it('includes findings from all rule categories', () => {
    const result = auditPage(makePage(loadFixture('bad-page.html')));
    const categories = new Set(result.findings.map(f => f.category));
    // Bad page should trigger findings across many categories
    expect(categories.size).toBeGreaterThanOrEqual(5);
  });
});
