import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { loadConfig } from './config';
import { NpmScanner } from './scanners/npm';
import { PipScanner } from './scanners/pip';
import { CargoScanner } from './scanners/cargo';
import { LicenseChecker } from './checker';
import { Reporter } from './reporter';
import { DependencyInfo } from './types';
import chalk from 'chalk';
import path from 'path';

async function main() {
  const argv = await yargs(hideBin(process.argv))
    .option('path', {
      alias: 'p',
      type: 'string',
      description: 'Path to scan',
      default: process.cwd(),
    })
    .option('json', {
      type: 'string',
      description: 'Output JSON report to file',
    })
    .option('markdown', {
      type: 'string',
      description: 'Output Markdown report to file',
    })
    .option('allow', {
      type: 'string',
      description: 'Comma separated allowed licenses',
    })
    .option('deny', {
      type: 'string',
      description: 'Comma separated denied licenses',
    })
    .option('fail-on-violation', {
      type: 'boolean',
      default: true,
      description: 'Exit with error code if violations found',
    })
    .help().argv;

  // Merge config
  const envConfig = loadConfig();
  const scanPath = path.resolve(argv.path || envConfig.scanPath);

  if (argv.allow) envConfig.allowList = argv.allow.split(',').map((s) => s.trim());
  if (argv.deny) envConfig.denyList = argv.deny.split(',').map((s) => s.trim());
  if (argv.json) envConfig.jsonOutput = argv.json;
  if (argv.markdown) envConfig.markdownOutput = argv.markdown;
  if (argv['fail-on-violation'] !== undefined)
    envConfig.failOnViolation = argv['fail-on-violation'];

  console.log(chalk.blue(`Scanning dependencies in ${scanPath}...`));

  const scanners = [new NpmScanner(), new PipScanner(), new CargoScanner()];
  let allDependencies: DependencyInfo[] = [];

  for (const scanner of scanners) {
    if (await scanner.isApplicable(scanPath)) {
      console.log(chalk.green(`Running ${scanner.constructor.name}...`));
      try {
        const deps = await scanner.scan(scanPath);
        console.log(chalk.gray(`Found ${deps.length} dependencies via ${scanner.constructor.name}`));
        allDependencies = allDependencies.concat(deps);
      } catch (e) {
        console.error(chalk.red(`Error running ${scanner.constructor.name}: ${e}`));
      }
    }
  }

  if (allDependencies.length === 0) {
    console.log(chalk.yellow('No dependencies found.'));
    // Do not exit with 1 if no dependencies, just 0 unless validation fails.
    // If we expect dependencies but find none? Maybe warning.
    return;
  }

  const checker = new LicenseChecker(envConfig);
  const results = await checker.check(allDependencies);

  const reporter = new Reporter();
  if (envConfig.jsonOutput) {
    await reporter.generateJson(results, envConfig.jsonOutput);
    console.log(chalk.green(`JSON report written to ${envConfig.jsonOutput}`));
  }

  if (envConfig.markdownOutput) {
    await reporter.generateMarkdown(results, envConfig.markdownOutput);
    console.log(chalk.green(`Markdown report written to ${envConfig.markdownOutput}`));
  }

  // Also print summary to console
  const violations = results.filter((r) => !r.isAllowed);
  if (violations.length > 0) {
    console.log(chalk.red(`Found ${violations.length} violations!`));
    violations.forEach((v) => {
        const license = Array.isArray(v.dependencyInfo.licenses) ? v.dependencyInfo.licenses.join(', ') : v.dependencyInfo.licenses;
      console.log(chalk.red(`- ${v.dependencyInfo.name} (${license}): ${v.violationReason}`));
    });

    if (envConfig.failOnViolation) {
      process.exit(1);
    }
  } else {
    console.log(chalk.green('All dependencies passed license check!'));
  }
}

main().catch((err) => {
  console.error(chalk.red(err));
  process.exit(1);
});
