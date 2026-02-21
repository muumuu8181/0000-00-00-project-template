import { minimatch } from 'minimatch';
import * as yaml from 'js-yaml';
import { Configuration, LabelRule } from './types';

export function matchFile(file: string, patterns: string[]): boolean {
  return patterns.some((pattern) => minimatch(file, pattern, { dot: true }));
}

export function matchRegex(text: string, pattern: string): boolean {
  try {
    const regex = new RegExp(pattern);
    return regex.test(text);
  } catch (error) {
    console.error(`Invalid regex pattern: ${pattern}`, error);
    return false;
  }
}

export function parseConfig(content: string): Configuration {
  const parsed = yaml.load(content) as { rules?: unknown } | unknown[];
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid configuration format');
  }

  // Support simplified structure: array of rules
  if (Array.isArray(parsed)) {
    return { rules: parsed as LabelRule[] };
  }

  // Support object with rules property
  if ('rules' in parsed && Array.isArray(parsed.rules)) {
    return { rules: parsed.rules as LabelRule[] };
  }

  throw new Error(
    'Configuration must be an array of rules or an object with a "rules" property.'
  );
}
