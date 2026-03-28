#!/usr/bin/env node

import { program } from 'commander';
import ora from 'ora';
import { fetchPage } from './fetcher.js';
import { auditPage } from './audit.js';
import { formatReport, formatJSON } from './reporter.js';

program
  .name('landing-roast')
  .description('🔥 Roast any landing page for conversion issues')
  .version('1.0.0')
  .argument('<url>', 'URL of the landing page to audit')
  .option('--json', 'Output raw JSON instead of formatted report')
  .option('--no-color', 'Disable colors')
  .action(async (url: string, options: { json?: boolean }) => {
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

      // Exit with non-zero if critical issues found
      const criticals = result.findings.filter(f => f.severity === 'critical').length;
      if (criticals > 0) {
        process.exit(1);
      }
    } catch (error: any) {
      spinner.fail(`Failed to fetch ${url}`);
      console.error(`  ${error.message}`);
      process.exit(2);
    }
  });

program.parse();
