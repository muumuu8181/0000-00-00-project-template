import { describe, it, expect } from 'vitest';
import { extractVariables, fillTemplate } from '../src/utils/template';

describe('Template Logic', () => {
  describe('extractVariables', () => {
    it('should extract variables from content', () => {
      const content = 'Hello {{name}}! Welcome to {{place}}.';
      const vars = extractVariables(content);
      expect(vars).toEqual(['name', 'place']);
    });

    it('should handle multiple occurrences of the same variable', () => {
      const content = '{{name}} is {{name}}.';
      const vars = extractVariables(content);
      expect(vars).toEqual(['name']);
    });

    it('should return empty array if no variables', () => {
      const content = 'No variables here.';
      const vars = extractVariables(content);
      expect(vars).toEqual([]);
    });

    it('should handle whitespace inside braces', () => {
      const content = '{{  spaced  }}';
      const vars = extractVariables(content);
      expect(vars).toEqual(['spaced']);
    });
  });

  describe('fillTemplate', () => {
    it('should replace variables with values', () => {
      const content = 'Hello {{name}}!';
      const values = { name: 'World' };
      const filled = fillTemplate(content, values);
      expect(filled).toBe('Hello World!');
    });

    it('should handle empty string values', () => {
      const content = 'Value: "{{val}}"';
      const values = { val: '' };
      const filled = fillTemplate(content, values);
      expect(filled).toBe('Value: ""');
    });

    it('should keep variable if not provided', () => {
      const content = 'Hello {{name}}!';
      const values = {};
      const filled = fillTemplate(content, values);
      expect(filled).toBe('Hello {{name}}!');
    });

    it('should replace multiple occurrences', () => {
      const content = '{{a}} {{a}} {{b}}';
      const values = { a: '1', b: '2' };
      const filled = fillTemplate(content, values);
      expect(filled).toBe('1 1 2');
    });
  });
});
