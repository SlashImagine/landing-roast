# 🔥 landing-roast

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

## Use Cases

- **Pre-launch checklist** — Catch conversion killers before going live
- **Competitor analysis** — Roast competitor landing pages to find their gaps
- **Client audits** — Quick deliverable for marketing consultants
- **CI/CD integration** — Fail deploys that introduce conversion regressions (exits with code 1 on criticals)
- **Content marketing** — "We roasted 100 SaaS landing pages. Here's what we found."

## Programmatic API

```typescript
import { fetchPage, auditPage, formatReport } from 'landing-roast';

const page = await fetchPage('https://example.com');
const result = auditPage(page);

console.log(result.score);        // 72
console.log(result.findings);     // Finding[]
console.log(formatReport(result)); // Formatted terminal output
```

## Scoring

- **A (90-100)** 🔥 — This page converts. Respect.
- **B (80-89)** 👍 — Solid page with room to improve.
- **C (65-79)** 😬 — Leaving money on the table.
- **D (50-64)** 💀 — Your landing page needs serious help.
- **F (0-49)** 🪦 — This page is a conversion graveyard.

Each finding has a severity:
- 🔴 **Critical** (-15pts) — Directly kills conversion
- 🟡 **Warning** (-7pts) — Significantly impacts conversion
- 🔵 **Info** (-2pts) — Nice to fix, minor impact
- ✅ **Pass** (0pts) — You're doing this right

## Why This Exists

Every marketer has shipped a landing page and wondered "why isn't this converting?" The answer is usually a handful of basic mistakes — no clear CTA, missing social proof, slow load time, broken mobile experience.

Tools like Google Lighthouse cover performance. `landing-roast` covers **conversion** — the stuff that actually makes people buy.

Built by [Ad Machine](https://admachine.ai) — the AI ad creative platform.

## Contributing

PRs welcome. The rule system is modular — add a new rule in `src/rules.ts` and it automatically runs.

## License

MIT
