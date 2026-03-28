#!/usr/bin/env node

import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { program } from 'commander';
import ora from 'ora';
import { fetchPage } from './fetcher.js';
import { auditPage } from './audit.js';
import { formatReport, formatJSON } from './reporter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const { version } = JSON.parse(
  readFileSync(join(__dirname, '../package.json'), 'utf8')
) as { version: string };

program
  .name('landing-roast')
  .description('🔥 Roast any landing page for conversion issues')
  .version(version)
  .argument('<url>', 'URL of the landing page to audit')
  .option('--json', 'Output raw JSON instead of formatted report')
  .option('--no-color', 'Disable colors')
  .option('--min-score <n>', 'Exit with code 1 if score falls below this threshold (0-100)', parseInt)
  .option('--fail-on <level>', 'Exit level: "criticals" (default) or "warnings"', 'criticals')
  .action(async (url: string, options: { json?: boolean; minScore?: number; failOn?: string }) => {
    const spinner = ora('Fetching page…').start();

    try {
      const page = await fetchPage(url);
      spinner.text = 'Running conversion audit…';
      const result = auditPage(page);
      spinner.stop();

      if (options.json) {
        console.log(formatJSON(result));
      } else {
        console.log(formatReport(result));
      }

      // Determine exit code
      const criticals = result.findings.filter(f => f.severity === 'critical').length;
      const warnings = result.findings.filter(f => f.severity === 'warning').length;

      if (options.minScore !== undefined && result.score < options.minScore) {
        if (!options.json) {
          console.error(`  ❌ Score ${result.score} is below minimum threshold of ${options.minScore}.`);
        }
        process.exit(1);
      }

      if (options.failOn === 'warnings' && (criticals > 0 || warnings > 0)) {
        process.exit(1);
      }

      if (criticals > 0) {
        process.exit(1);
      }
    } catch (error: unknown) {
      spinner.fail(`Failed to fetch ${url}`);
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`  ${msg}`);
      process.exit(2);
    }
  });

program.parse();
