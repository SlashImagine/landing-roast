import { describe, it, expect } from 'vitest';
import * as cheerio from 'cheerio';
import { allRules } from '../src/rules.js';
import type { PageData, Finding } from '../src/types.js';
import { readFileSync } from 'fs';
import { join } from 'path';

function makePage(html: string, overrides: Partial<PageData> = {}): PageData {
  return {
    url: 'https://example.com',
    html,
    statusCode: 200,
    fetchTimeMs: 500,
    headers: {},
    redirectCount: 0,
    finalUrl: 'https://example.com',
    ...overrides,
  };
}

function runRules(html: string, overrides: Partial<PageData> = {}): Finding[] {
  const page = makePage(html, overrides);
  const $ = cheerio.load(html);
  return allRules.flatMap(rule => rule(page, $));
}

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, 'fixtures', name), 'utf-8');
}

// ─── HEADLINE RULES ──────────────────────────────────────────────

describe('Headline rules', () => {
  it('flags missing H1', () => {
    const findings = runRules('<html><body><p>No headline</p></body></html>');
    const f = findings.find(f => f.rule === 'h1-missing');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });

  it('flags multiple H1s', () => {
    const findings = runRules('<html><body><h1>First</h1><h1>Second</h1></body></html>');
    const f = findings.find(f => f.rule === 'h1-multiple');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('warning');
  });

  it('flags short H1', () => {
    const findings = runRules('<html><body><h1>Hi</h1></body></html>');
    const f = findings.find(f => f.rule === 'h1-too-short');
    expect(f).toBeDefined();
  });

  it('flags overly long H1', () => {
    const longText = 'A'.repeat(130);
    const findings = runRules(`<html><body><h1>${longText}</h1></body></html>`);
    const f = findings.find(f => f.rule === 'h1-too-long');
    expect(f).toBeDefined();
  });

  it('passes a good H1', () => {
    const findings = runRules('<html><body><h1>Transform Your Product Photos into Ads</h1></body></html>');
    const f = findings.find(f => f.rule === 'h1-present');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('pass');
  });
});

// ─── CTA RULES ───────────────────────────────────────────────────

describe('CTA rules', () => {
  it('flags missing CTA', () => {
    const findings = runRules('<html><body><h1>Hello World Testing Page</h1><p>Just text</p></body></html>');
    const f = findings.find(f => f.rule === 'cta-missing');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });

  it('flags weak CTA copy', () => {
    const findings = runRules('<html><body><h1>Hello World Testing Page</h1><a href="/signup">Learn more</a></body></html>');
    const f = findings.find(f => f.rule === 'cta-weak-copy');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('warning');
  });

  it('passes strong CTA', () => {
    const findings = runRules('<html><body><h1>Hello World Testing Page</h1><a href="/get-started" class="btn-primary">Start Free Trial</a></body></html>');
    const f = findings.find(f => f.rule === 'cta-present');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('pass');
  });
});

// ─── SOCIAL PROOF RULES ─────────────────────────────────────────

describe('Social Proof rules', () => {
  it('flags missing social proof', () => {
    const findings = runRules('<html><body><h1>Hello World Testing Page</h1></body></html>');
    const f = findings.find(f => f.rule === 'social-proof-missing');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });

  it('detects testimonials', () => {
    const findings = runRules('<html><body><h1>Hello</h1><div class="testimonial"><p>Great product!</p></div></body></html>');
    const f = findings.find(f => f.rule === 'social-proof-present');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('pass');
  });

  it('detects user counts', () => {
    const findings = runRules('<html><body><h1>Hello</h1><p>Trusted by 10,000+ users</p></body></html>');
    const f = findings.find(f => f.rule === 'social-proof-present');
    expect(f).toBeDefined();
  });
});

// ─── META / SEO RULES ───────────────────────────────────────────

describe('Meta / SEO rules', () => {
  it('flags missing title', () => {
    const findings = runRules('<html><head></head><body><h1>Test Page Title Here</h1></body></html>');
    const f = findings.find(f => f.rule === 'meta-title-missing');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });

  it('flags missing meta description', () => {
    const findings = runRules('<html><head><title>Test</title></head><body><h1>Hello World Title</h1></body></html>');
    const f = findings.find(f => f.rule === 'meta-desc-missing');
    expect(f).toBeDefined();
  });

  it('flags missing OG image', () => {
    const findings = runRules('<html><head><title>Test</title></head><body><h1>Hello World Title</h1></body></html>');
    const f = findings.find(f => f.rule === 'og-image-missing');
    expect(f).toBeDefined();
  });

  it('passes complete meta', () => {
    const html = `<html><head>
      <title>Good Title Here</title>
      <meta name="description" content="A great page">
      <meta property="og:image" content="https://example.com/og.png">
      <link rel="icon" href="/favicon.ico">
    </head><body><h1>Hello World Title</h1></body></html>`;
    const findings = runRules(html);
    const f = findings.find(f => f.rule === 'meta-title-ok');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('pass');
    expect(findings.find(f => f.rule === 'meta-desc-missing')).toBeUndefined();
    expect(findings.find(f => f.rule === 'og-image-missing')).toBeUndefined();
  });
});

// ─── PERFORMANCE RULES ──────────────────────────────────────────

describe('Performance rules', () => {
  it('flags slow response', () => {
    const findings = runRules('<html><body><h1>Test</h1></body></html>', { fetchTimeMs: 4000 });
    const f = findings.find(f => f.rule === 'load-slow');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });

  it('flags moderate response time', () => {
    const findings = runRules('<html><body><h1>Test</h1></body></html>', { fetchTimeMs: 2000 });
    const f = findings.find(f => f.rule === 'load-moderate');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('warning');
  });

  it('passes fast response', () => {
    const findings = runRules('<html><body><h1>Test</h1></body></html>', { fetchTimeMs: 300 });
    const f = findings.find(f => f.rule === 'load-fast');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('pass');
  });

  it('flags too many scripts', () => {
    const scripts = Array.from({ length: 20 }, (_, i) => `<script src="https://cdn.example.com/script${i}.js"></script>`).join('\n');
    const findings = runRules(`<html><head>${scripts}</head><body><h1>Test</h1></body></html>`);
    const f = findings.find(f => f.rule === 'too-many-scripts');
    expect(f).toBeDefined();
  });
});

// ─── TRUST RULES ────────────────────────────────────────────────

describe('Trust rules', () => {
  it('flags missing legal links', () => {
    const findings = runRules('<html><body><h1>Test Hello Title</h1></body></html>');
    const f = findings.find(f => f.rule === 'legal-missing');
    expect(f).toBeDefined();
  });

  it('flags non-HTTPS', () => {
    const findings = runRules('<html><body><h1>Test</h1></body></html>', { finalUrl: 'http://example.com' });
    const f = findings.find(f => f.rule === 'no-https');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });
});

// ─── MOBILE RULES ───────────────────────────────────────────────

describe('Mobile rules', () => {
  it('flags missing viewport', () => {
    const findings = runRules('<html><head></head><body><h1>Test Page Title</h1></body></html>');
    const f = findings.find(f => f.rule === 'no-viewport');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('critical');
  });

  it('passes with viewport', () => {
    const findings = runRules('<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><h1>Test</h1></body></html>');
    const f = findings.find(f => f.rule === 'viewport-ok');
    expect(f).toBeDefined();
    expect(f!.severity).toBe('pass');
  });
});

// ─── FORM FRICTION RULES ────────────────────────────────────────

describe('Friction rules', () => {
  it('flags too many form fields', () => {
    const inputs = Array.from({ length: 8 }, (_, i) => `<input type="text" name="field${i}">`).join('');
    const findings = runRules(`<html><body><h1>Test</h1><form>${inputs}</form></body></html>`);
    const f = findings.find(f => f.rule === 'form-too-many-fields');
    expect(f).toBeDefined();
  });

  it('detects CAPTCHA', () => {
    const findings = runRules('<html><body><h1>Test</h1><form><div class="g-recaptcha"></div></form></body></html>');
    const f = findings.find(f => f.rule === 'captcha-present');
    expect(f).toBeDefined();
  });
});

// ─── ANALYTICS RULES ───────────────────────────────────────────

describe('Analytics rules', () => {
  it('flags missing analytics', () => {
    const findings = runRules('<html><body><h1>Test Page Here</h1></body></html>');
    const f = findings.find(f => f.rule === 'no-analytics');
    expect(f).toBeDefined();
  });

  it('detects Google Tag Manager', () => {
    const findings = runRules('<html><head><script src="https://www.googletagmanager.com/gtag/js"></script></head><body><h1>Test</h1></body></html>');
    const f = findings.find(f => f.rule === 'no-analytics');
    expect(f).toBeUndefined();
  });
});

// ─── FIXTURE INTEGRATION TESTS ──────────────────────────────────

describe('Fixture: good-page.html', () => {
  const html = loadFixture('good-page.html');
  const findings = runRules(html);

  it('has mostly passes', () => {
    const passes = findings.filter(f => f.severity === 'pass');
    expect(passes.length).toBeGreaterThanOrEqual(5);
  });

  it('has no critical issues', () => {
    const criticals = findings.filter(f => f.severity === 'critical');
    expect(criticals.length).toBe(0);
  });
});

describe('Fixture: bad-page.html', () => {
  const html = loadFixture('bad-page.html');
  const findings = runRules(html);

  it('has multiple critical issues', () => {
    const criticals = findings.filter(f => f.severity === 'critical');
    expect(criticals.length).toBeGreaterThanOrEqual(3);
  });

  it('flags missing H1', () => {
    expect(findings.find(f => f.rule === 'h1-missing')).toBeDefined();
  });

  it('flags missing viewport', () => {
    expect(findings.find(f => f.rule === 'no-viewport')).toBeDefined();
  });

  it('flags form friction', () => {
    expect(findings.find(f => f.rule === 'form-too-many-fields')).toBeDefined();
  });

  it('detects CAPTCHA', () => {
    expect(findings.find(f => f.rule === 'captcha-present')).toBeDefined();
  });

  it('detects weak CTA copy', () => {
    expect(findings.find(f => f.rule === 'cta-weak-copy')).toBeDefined();
  });
});
