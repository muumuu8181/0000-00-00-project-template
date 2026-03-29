import { describe, it, expect } from 'vitest';
import { extractVariables, fillTemplate } from '../src/utils/template';

describe('Template Engine', () => {
  it('extracts unique variables correctly', () => {
    const template = 'Hello {{name}}, welcome to {{place}}! {{name}} again.';
    const variables = extractVariables(template);
    expect(variables.sort()).toEqual(['name', 'place'].sort());
  });

  it('handles empty template', () => {
    expect(extractVariables('')).toEqual([]);
  });

  it('fills template correctly', () => {
    const template = 'Hello {{name}}!';
    const filled = fillTemplate(template, { name: 'World' });
    expect(filled).toBe('Hello World!');
  });

  it('keeps missing variables as placeholders', () => {
    const template = 'Hello {{name}}!';
    const filled = fillTemplate(template, {});
    expect(filled).toBe('Hello {{name}}!');
  });
});
