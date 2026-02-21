import 'dotenv/config';
import * as core from '@actions/core';
import * as fs from 'fs';
import { Labeler } from './labeler';
import { parseConfig } from './utils';

async function run(): Promise<void> {
  try {
    const token = core.getInput('github-token', { required: true });
    const configPath = core.getInput('configuration-path');
    const configContent = core.getInput('configuration-content');
    const enableRemoval = core.getBooleanInput('enable-label-removal');

    let configString: string;

    if (configContent) {
      configString = configContent;
    } else if (configPath) {
      if (fs.existsSync(configPath)) {
        configString = fs.readFileSync(configPath, 'utf8');
      } else {
         // If default path is used but file doesn't exist, should we fail?
         // Yes, usually.
         throw new Error(`Configuration file not found at: ${configPath}`);
      }
    } else {
      // Should not happen due to default input in action.yml
      throw new Error('Configuration path or content is required.');
    }

    const config = parseConfig(configString);
    const labeler = new Labeler(token, config, enableRemoval);
    await labeler.run();
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed('Unknown error occurred');
    }
  }
}

run();
