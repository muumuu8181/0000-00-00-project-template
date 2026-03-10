import dotenv from 'dotenv';
import { Config } from './types';

// Load environment variables from .env file
dotenv.config();

export function loadConfig(): Config {
  const allowList = process.env.ALLOW_LIST
    ? process.env.ALLOW_LIST.split(',').filter(Boolean).map((s) => s.trim())
    : [];
  const denyList = process.env.DENY_LIST
    ? process.env.DENY_LIST.split(',').filter(Boolean).map((s) => s.trim())
    : [];
  const scanPath = process.env.SCAN_PATH || process.cwd();

  return {
    allowList,
    denyList,
    scanPath,
    jsonOutput: process.env.JSON_OUTPUT,
    markdownOutput: process.env.MARKDOWN_OUTPUT,
    failOnViolation: process.env.FAIL_ON_VIOLATION !== 'false', // Default to true
  };
}
