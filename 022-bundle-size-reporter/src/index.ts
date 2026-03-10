import 'dotenv/config';
import { Command } from 'commander';
import { parseStats } from './parser';
import { compareStats } from './comparator';
import { generateReport } from './report';
import { postComment } from './github';
import * as core from '@actions/core';

const program = new Command();

program
  .requiredOption('--base <path>', 'Path to base stats JSON')
  .requiredOption('--current <path>', 'Path to current stats JSON')
  .option('--token <token>', 'GitHub Token')
  .option('--pr <number>', 'PR Number')
  .option('--threshold-bytes <bytes>', 'Threshold in bytes')
  .option('--threshold-percent <percent>', 'Threshold in percentage')
  .action(async (options) => {
    try {
      const baseStats = await parseStats(options.base);
      const currentStats = await parseStats(options.current);

      const results = compareStats(baseStats, currentStats);
      const config = {
        thresholdBytes: options.thresholdBytes ? parseInt(options.thresholdBytes, 10) : undefined,
        thresholdPercentage: options.thresholdPercent ? parseFloat(options.thresholdPercent) : undefined,
      };

      const report = generateReport(results, config);
      console.log(report);

      if (options.token) {
        await postComment(options.token, report, options.pr ? parseInt(options.pr, 10) : undefined);
      }

      if (report.includes('❌ Fail')) {
        core.setFailed('Bundle size threshold exceeded');
        process.exit(1);
      }
    } catch (error) {
      core.setFailed((error as Error).message);
      process.exit(1);
    }
  });

program.parse(process.argv);
