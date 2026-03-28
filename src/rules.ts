import * as cheerio from 'cheerio';
import type { Finding, PageData, Severity } from './types.js';

type Rule = (page: PageData, $: cheerio.CheerioAPI) => Finding[];

function finding(
  rule: string,
  category: string,
  severity: Severity,
  message: string,
  suggestion?: string,
  details?: string
): Finding {
  return { rule, category, severity, message, suggestion, details };
}

// ─── HEADLINE RULES ──────────────────────────────────────────────

const checkH1: Rule = (_page, $) => {
  const h1s = $('h1');
  if (h1s.length === 0) {
    return [finding('h1-missing', 'Headline', 'critical',
      'No H1 headline found on the page.',
      'Add a clear, benefit-driven H1 above the fold. This is the first thing visitors read.',
    )];
  }
  if (h1s.length > 1) {
    return [finding('h1-multiple', 'Headline', 'warning',
      `Found ${h1s.length} H1 tags. Dilutes focus.`,
      'Use exactly one H1 for your primary value proposition.',
    )];
  }

  const text = h1s.first().text().trim();
  if (text.length < 10) {
    return [finding('h1-too-short', 'Headline', 'warning',
      `H1 is very short (${text.length} chars): "${text}"`,
      'Headlines should clearly communicate your value proposition in 6-12 words.',
    )];
  }
  if (text.length > 120) {
    return [finding('h1-too-long', 'Headline', 'warning',
      `H1 is too long (${text.length} chars). Hard to scan.`,
      'Keep headlines under 80 characters for readability.',
    )];
  }

  return [finding('h1-present', 'Headline', 'pass', `H1 found: "${text.substring(0, 60)}${text.length > 60 ? '…' : ''}"`)];
};

// ─── CTA RULES ───────────────────────────────────────────────────

const checkCTA: Rule = (_page, $) => {
  const results: Finding[] = [];

  // Look for buttons and links that look like CTAs
  const ctaSelectors = [
    'a[href*="signup"]', 'a[href*="sign-up"]', 'a[href*="register"]',
    'a[href*="get-started"]', 'a[href*="start"]', 'a[href*="try"]',
    'a[href*="demo"]', 'a[href*="pricing"]', 'a[href*="buy"]',
    'a[href*="subscribe"]', 'a[href*="join"]', 'a[href*="book"]',
    'button', '[role="button"]',
    'a.btn', 'a.button', 'a.cta',
    '.hero a', '.hero button',
    '[class*="cta"]', '[class*="btn-primary"]',
    'a[class*="button"]',
  ];

  const allCTAs = new Set<string>();
  for (const sel of ctaSelectors) {
    $(sel).each((_, el) => {
      const text = $(el).text().trim().toLowerCase();
      if (text.length > 0 && text.length < 50) {
        allCTAs.add(text);
      }
    });
  }

  if (allCTAs.size === 0) {
    results.push(finding('cta-missing', 'CTA', 'critical',
      'No clear call-to-action found.',
      'Add a prominent, action-oriented button above the fold (e.g., "Start Free Trial", "Get Started").',
    ));
  } else {
    // Check for weak CTA copy
    const weakPhrases = ['submit', 'click here', 'learn more', 'read more', 'continue'];
    const ctaTexts = [...allCTAs];
    const weak = ctaTexts.filter(t => weakPhrases.some(w => t.includes(w)));
    if (weak.length > 0) {
      results.push(finding('cta-weak-copy', 'CTA', 'warning',
        `Weak CTA copy found: "${weak.join('", "')}"`,
        'Use action-oriented, benefit-driven CTA text like "Start Free Trial" or "Get Your Report".',
      ));
    } else {
      results.push(finding('cta-present', 'CTA', 'pass',
        `Found ${allCTAs.size} CTA element(s).`,
      ));
    }
  }

  return results;
};

// ─── SOCIAL PROOF RULES ─────────────────────────────────────────

const checkSocialProof: Rule = (_page, $) => {
  const html = $.html().toLowerCase();
  const results: Finding[] = [];

  const proofSignals = [
    { pattern: /testimonial/i, type: 'testimonials' },
    { pattern: /customer[s]?\s*(logo|brand|trust)/i, type: 'customer logos' },
    { pattern: /review[s]?|rating[s]?|star[s]?/i, type: 'reviews/ratings' },
    { pattern: /case\s*stud/i, type: 'case studies' },
    { pattern: /trusted\s*by|used\s*by|loved\s*by|chosen\s*by/i, type: 'trust statement' },
    { pattern: /(\d+[,.]?\d*[kKmM+]?\s*(users|customers|teams|companies|businesses))/i, type: 'user count' },
    { pattern: /as\s*seen\s*(in|on)/i, type: 'press mentions' },
  ];

  const found = proofSignals.filter(s => s.pattern.test(html));
  if (found.length === 0) {
    results.push(finding('social-proof-missing', 'Social Proof', 'critical',
      'No social proof elements detected (testimonials, logos, user counts, reviews).',
      'Add at least 2-3 forms of social proof: customer logos, testimonials with photos, user count, or press mentions.',
    ));
  } else {
    results.push(finding('social-proof-present', 'Social Proof', 'pass',
      `Found social proof signals: ${found.map(f => f.type).join(', ')}`,
    ));
  }

  return results;
};

// ─── META & SEO RULES ───────────────────────────────────────────

const checkMeta: Rule = (_page, $) => {
  const results: Finding[] = [];

  const title = $('title').text().trim();
  if (!title) {
    results.push(finding('meta-title-missing', 'SEO / Meta', 'critical',
      'No <title> tag found.',
      'Add a descriptive title tag (50-60 chars) with your primary keyword.',
    ));
  } else if (title.length > 70) {
    results.push(finding('meta-title-long', 'SEO / Meta', 'warning',
      `Title tag is ${title.length} chars (recommended: 50-60).`,
      'Shorten your title to under 60 characters to avoid truncation in search results.',
    ));
  } else {
    results.push(finding('meta-title-ok', 'SEO / Meta', 'pass', `Title: "${title}"`));
  }

  const metaDesc = $('meta[name="description"]').attr('content')?.trim();
  if (!metaDesc) {
    results.push(finding('meta-desc-missing', 'SEO / Meta', 'warning',
      'No meta description found.',
      'Add a compelling meta description (120-155 chars) that includes your value proposition.',
    ));
  } else if (metaDesc.length > 160) {
    results.push(finding('meta-desc-long', 'SEO / Meta', 'info',
      `Meta description is ${metaDesc.length} chars (recommended: 120-155).`,
    ));
  }

  const ogImage = $('meta[property="og:image"]').attr('content');
  if (!ogImage) {
    results.push(finding('og-image-missing', 'SEO / Meta', 'warning',
      'No Open Graph image found.',
      'Add an og:image tag for better social media previews when your page is shared.',
    ));
  }

  const favicon = $('link[rel="icon"]').length > 0 || $('link[rel="shortcut icon"]').length > 0;
  if (!favicon) {
    results.push(finding('favicon-missing', 'SEO / Meta', 'info',
      'No favicon detected.',
      'Add a favicon for brand recognition in browser tabs.',
    ));
  }

  return results;
};

// ─── PERFORMANCE RULES ──────────────────────────────────────────

const checkPerformance: Rule = (page, $) => {
  const results: Finding[] = [];

  if (page.fetchTimeMs > 3000) {
    results.push(finding('load-slow', 'Performance', 'critical',
      `Page took ${(page.fetchTimeMs / 1000).toFixed(1)}s to load (server response).`,
      'Aim for under 1.5s server response time. Check hosting, CDN, and server-side rendering.',
    ));
  } else if (page.fetchTimeMs > 1500) {
    results.push(finding('load-moderate', 'Performance', 'warning',
      `Page took ${(page.fetchTimeMs / 1000).toFixed(1)}s to load.`,
      'Optimize server response time to under 1s for best conversion rates.',
    ));
  } else {
    results.push(finding('load-fast', 'Performance', 'pass',
      `Server response: ${page.fetchTimeMs}ms`,
    ));
  }

  const htmlSize = Buffer.byteLength(page.html, 'utf8');
  if (htmlSize > 500_000) {
    results.push(finding('html-bloated', 'Performance', 'warning',
      `HTML document is ${(htmlSize / 1024).toFixed(0)}KB (heavy).`,
      'Reduce HTML payload size. Consider lazy loading, code splitting, or removing unused markup.',
    ));
  }

  // Count external scripts
  const scripts = $('script[src]');
  if (scripts.length > 15) {
    results.push(finding('too-many-scripts', 'Performance', 'warning',
      `${scripts.length} external scripts detected.`,
      'Reduce third-party scripts to improve load time. Each script can add 100-500ms.',
    ));
  }

  // Check for render-blocking CSS
  const stylesheets = $('link[rel="stylesheet"]');
  if (stylesheets.length > 5) {
    results.push(finding('many-stylesheets', 'Performance', 'info',
      `${stylesheets.length} external stylesheets detected.`,
      'Consolidate stylesheets or use critical CSS inlining to improve render time.',
    ));
  }

  return results;
};

// ─── TRUST SIGNAL RULES ─────────────────────────────────────────

const checkTrust: Rule = (_page, $) => {
  const results: Finding[] = [];
  const html = $.html().toLowerCase();

  // Privacy policy / Terms
  const hasPrivacy = $('a[href*="privacy"]').length > 0 || html.includes('privacy policy');
  const hasTerms = $('a[href*="terms"]').length > 0 || html.includes('terms of service') || html.includes('terms and conditions');

  if (!hasPrivacy && !hasTerms) {
    results.push(finding('legal-missing', 'Trust', 'warning',
      'No privacy policy or terms of service links found.',
      'Add footer links to your Privacy Policy and Terms of Service to build trust.',
    ));
  }

  // HTTPS check
  if (!_page.finalUrl.startsWith('https://')) {
    results.push(finding('no-https', 'Trust', 'critical',
      'Page is not served over HTTPS.',
      'Enable HTTPS immediately. Browsers show "Not Secure" warnings that kill conversion.',
    ));
  }

  // Contact info
  const hasContact = html.includes('contact') || html.includes('support') ||
    $('a[href^="mailto:"]').length > 0 || /\d{3}[-.\s]\d{3}[-.\s]\d{4}/.test(html);
  if (!hasContact) {
    results.push(finding('contact-missing', 'Trust', 'info',
      'No contact information or support link detected.',
      'Add visible contact options (email, chat widget, phone) to increase trust.',
    ));
  }

  return results;
};

// ─── MOBILE RULES ───────────────────────────────────────────────

const checkMobile: Rule = (_page, $) => {
  const results: Finding[] = [];

  const viewport = $('meta[name="viewport"]').attr('content');
  if (!viewport) {
    results.push(finding('no-viewport', 'Mobile', 'critical',
      'No viewport meta tag found.',
      'Add <meta name="viewport" content="width=device-width, initial-scale=1"> for mobile responsiveness.',
    ));
  } else {
    results.push(finding('viewport-ok', 'Mobile', 'pass', 'Viewport meta tag present.'));
  }

  return results;
};

// ─── COPY QUALITY RULES ─────────────────────────────────────────

const checkCopy: Rule = (_page, $) => {
  const results: Finding[] = [];

  // Check for above-the-fold subheadline
  const subheadings = $('h2, .subtitle, .subheadline, [class*="subtitle"], [class*="sub-head"]');
  if (subheadings.length === 0) {
    results.push(finding('no-subheadline', 'Copy', 'info',
      'No subheadline or supporting text detected near the headline.',
      'Add a 1-2 sentence subheadline that expands on your H1 and clarifies who this is for.',
    ));
  }

  // Check for benefit-oriented sections
  const benefitSignals = /benefit|feature|why|how it works|what you get/i;
  const html = $.html();
  if (!benefitSignals.test(html)) {
    results.push(finding('no-benefits-section', 'Copy', 'warning',
      'No clear benefits/features section detected.',
      'Add a "How it works" or "Why [product]" section to explain your value proposition.',
    ));
  }

  // Check for urgency/scarcity (info, not necessarily needed)
  const urgencySignals = /limited|hurry|only \d|last chance|exclusive|today only|expires/i;
  if (!urgencySignals.test(html)) {
    results.push(finding('no-urgency', 'Copy', 'info',
      'No urgency or scarcity elements detected.',
      'Consider adding tasteful urgency (limited offer, countdown, limited spots) to increase conversion.',
    ));
  }

  return results;
};

// ─── FORM / FRICTION RULES ──────────────────────────────────────

const checkForms: Rule = (_page, $) => {
  const results: Finding[] = [];
  const forms = $('form');
  const inputs = $('input:not([type="hidden"]):not([type="submit"])');

  if (forms.length > 0 && inputs.length > 5) {
    results.push(finding('form-too-many-fields', 'Friction', 'warning',
      `Found ${inputs.length} visible form fields. High friction.`,
      'Reduce form fields to the minimum required (name + email is ideal). Every field reduces conversion by ~7%.',
    ));
  }

  // Check for CAPTCHA
  const hasCaptcha = $.html().includes('recaptcha') || $.html().includes('hcaptcha') || $.html().includes('captcha');
  if (hasCaptcha) {
    results.push(finding('captcha-present', 'Friction', 'info',
      'CAPTCHA detected on the page.',
      'CAPTCHAs reduce conversion by 10-20%. Consider invisible CAPTCHA or bot detection alternatives.',
    ));
  }

  return results;
};

// ─── IMAGE RULES ────────────────────────────────────────────────

const checkImages: Rule = (_page, $) => {
  const results: Finding[] = [];
  const images = $('img');
  const imagesWithoutAlt = images.filter((_, el) => !$(el).attr('alt'));

  if (images.length === 0) {
    results.push(finding('no-images', 'Visual', 'warning',
      'No images found on the page.',
      'Add relevant visuals: product screenshots, hero images, or illustrations to increase engagement.',
    ));
  }

  if (imagesWithoutAlt.length > 3) {
    results.push(finding('missing-alt-text', 'Visual', 'info',
      `${imagesWithoutAlt.length} images missing alt text.`,
      'Add descriptive alt text to images for accessibility and SEO.',
    ));
  }

  // Check for hero image / video
  const hasHeroMedia = $('video, .hero img, [class*="hero"] img, [class*="banner"] img').length > 0;
  if (!hasHeroMedia && images.length > 0) {
    results.push(finding('no-hero-media', 'Visual', 'info',
      'No hero image or video detected above the fold.',
      'Consider adding a hero visual (product demo, video, or compelling image) to increase engagement.',
    ));
  }

  return results;
};

// ─── ANALYTICS / TRACKING ───────────────────────────────────────

const checkAnalytics: Rule = (_page, $) => {
  const results: Finding[] = [];
  const html = $.html();

  const hasGA = html.includes('google-analytics') || html.includes('googletagmanager') ||
    html.includes('gtag') || html.includes('ga.js') || html.includes('analytics.js');
  const hasFBPixel = html.includes('fbq(') || html.includes('facebook.com/tr');
  const hasHotjar = html.includes('hotjar');
  const hasAnalytics = hasGA || html.includes('plausible') || html.includes('umami') ||
    html.includes('mixpanel') || html.includes('amplitude') || html.includes('posthog') ||
    html.includes('segment');

  if (!hasAnalytics) {
    results.push(finding('no-analytics', 'Tracking', 'warning',
      'No analytics tracking detected.',
      'Install analytics (Google Analytics, Plausible, PostHog) to measure conversion rates.',
    ));
  }

  if (!hasFBPixel && !html.includes('ads/ga-audiences')) {
    results.push(finding('no-retargeting', 'Tracking', 'info',
      'No retargeting pixel detected (Meta, Google Ads).',
      'Install retargeting pixels to re-engage visitors who don\'t convert on first visit.',
    ));
  }

  return results;
};

// ─── ACCESSIBILITY BASICS ───────────────────────────────────────

const checkAccessibility: Rule = (_page, $) => {
  const results: Finding[] = [];

  const lang = $('html').attr('lang');
  if (!lang) {
    results.push(finding('no-lang', 'Accessibility', 'info',
      'No lang attribute on <html>.',
      'Add lang="en" (or appropriate language) to the <html> tag.',
    ));
  }

  // Check color contrast indicators (basic — look for very light text classes)
  const tinyText = $('[style*="font-size"]').filter((_, el) => {
    const style = $(el).attr('style') || '';
    const match = style.match(/font-size:\s*(\d+)/);
    return match ? parseInt(match[1]) < 12 : false;
  });

  if (tinyText.length > 3) {
    results.push(finding('tiny-text', 'Accessibility', 'warning',
      `${tinyText.length} elements with very small text (<12px) found.`,
      'Ensure body text is at least 16px for readability on all devices.',
    ));
  }

  return results;
};

// ─── EXPORT ALL RULES ───────────────────────────────────────────

export const allRules: Rule[] = [
  checkH1,
  checkCTA,
  checkSocialProof,
  checkMeta,
  checkPerformance,
  checkTrust,
  checkMobile,
  checkCopy,
  checkForms,
  checkImages,
  checkAnalytics,
  checkAccessibility,
];
