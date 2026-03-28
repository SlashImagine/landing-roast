# 🔥 landing-roast

[![CI](https://github.com/SlashImagine/landing-roast/actions/workflows/ci.yml/badge.svg)](https://github.com/SlashImagine/landing-roast/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/landing-roast.svg)](https://www.npmjs.com/package/landing-roast)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Roast any landing page for conversion issues. Get actionable fixes in seconds.**

Stop guessing why your landing page isn't converting. `landing-roast` runs 20+ conversion heuristics against any URL and tells you exactly what's broken — with specific fixes.

```
npx landing-roast https://your-site.com
```

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔥 LANDING ROAST — Conversion Audit
  https://your-site.com
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  💀 Score: 42/100 (Grade: D)
  Your landing page needs serious help.

  Headline
    🔴 No H1 headline found on the page.
      → Add a clear, benefit-driven H1 above the fold.

  CTA
    🟡 Weak CTA copy found: "submit", "learn more"
      → Use action-oriented text like "Start Free Trial"

  Social Proof
    🔴 No social proof elements detected.
      → Add testimonials, customer logos, or user counts.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Summary: 2 critical · 3 warnings · 4 passed
  Response time: 847ms
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## What It Checks

| Category | What's Analyzed |
|---|---|
| **Headline** | H1 presence, length, clarity |
| **CTA** | Button detection, copy strength, placement |
| **Social Proof** | Testimonials, logos, user counts, reviews |
| **SEO / Meta** | Title, description, OG image, favicon |
| **Performance** | Response time, HTML size, script count |
| **Trust** | HTTPS, privacy/terms links, contact info |
| **Mobile** | Viewport tag, responsive signals |
| **Copy** | Subheadlines, benefit sections, urgency |
| **Friction** | Form field count, CAPTCHA detection |
| **Visual** | Images, alt text, hero media |
| **Tracking** | Analytics, retargeting pixels |
| **Accessibility** | Lang attribute, text size |

## Install

```bash
# Run instantly (no install needed)
npx landing-roast https://example.com

# Or install globally
npm install -g landing-roast
landing-roast https://example.com
```

## Options

```bash
# JSON output for CI/CD pipelines
landing-roast https://example.com --json

# Pipe to jq for filtering
landing-roast https://example.com --json | jq '.findings[] | select(.severity == "critical")'
```

## CI/CD Integration

`landing-roast` exits with code 1 when critical issues are found — perfect for deploy gates:

```yaml
# GitHub Actions example
- name: Audit landing page
  run: npx landing-roast https://your-site.com --json > audit.json

# Block deploy on critical issues
- name: Check for critical issues
  run: npx landing-roast https://your-site.com
```

## Programmatic API

```typescript
import { fetchPage, auditPage, formatReport } from 'landing-roast';

const page = await fetchPage('https://example.com');
const result = auditPage(page);
console.log(result.score);          // 0-100
console.log(result.findings);       // Finding[]
console.log(formatReport(result));  // Formatted terminal output
```

## Use Cases

- **Pre-launch checklist** — Catch conversion killers before going live
- **Competitor analysis** — Roast competitor landing pages to find their gaps
- **Client audits** — Quick deliverable for marketing consultants
- **CI/CD gates** — Prevent shipping pages with critical conversion issues
- **A/B test validation** — Verify new variants meet conversion baselines

## Scoring

| Grade | Score | Meaning |
|-------|-------|---------|
| A | 90-100 | This page converts. Respect. |
| B | 80-89 | Solid page with room to improve. |
| C | 65-79 | Leaving money on the table. |
| D | 50-64 | Your landing page needs serious help. |
| F | 0-49 | This page is a conversion graveyard. |

Severity weights: Critical (-15), Warning (-7), Info (-2), Pass (0).

## Contributing

Contributions welcome! Here's how:

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/my-rule`)
3. Add your rule to `src/rules.ts` and register it in `allRules`
4. Add tests in `test/rules.test.ts`
5. Run `npm test` to verify
6. Open a PR

### Adding a new rule

Rules are simple functions that take a `PageData` and Cheerio instance, and return `Finding[]`:

```typescript
const myRule: Rule = (page, $) => {
  // Check something
  if (somethingBad) {
    return [finding('my-rule-id', 'Category', 'warning',
      'What is wrong.',
      'How to fix it.',
    )];
  }
  return [finding('my-rule-ok', 'Category', 'pass', 'All good.')];
};
```

## License

MIT © [Ad Machine](https://admachine.xyz)
