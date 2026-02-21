import { describe, it, expect } from 'vitest';
import { MarkdownParser } from '../src/core/parser';

describe('MarkdownParser', () => {
  describe('extractLinks', () => {
    it('extracts simple wikilinks', () => {
      const content = 'This is a [[Link]].';
      expect(MarkdownParser.extractLinks(content)).toEqual(['Link']);
    });

    it('extracts multiple wikilinks', () => {
      const content = '[[Link1]] and [[Link2]]';
      expect(MarkdownParser.extractLinks(content)).toEqual(expect.arrayContaining(['Link1', 'Link2']));
    });

    it('extracts wikilinks with aliases', () => {
      const content = '[[Link|Alias]]';
      expect(MarkdownParser.extractLinks(content)).toEqual(['Link']);
    });

    it('extracts wikilinks with headers', () => {
      const content = '[[Link#Header]]';
      expect(MarkdownParser.extractLinks(content)).toEqual(['Link']);
    });

    it('extracts wikilinks with headers and aliases', () => {
      const content = '[[Link#Header|Alias]]';
      // My parser splits by | first, then #? Or regex match?
      // [[Link#Header|Alias]] -> match[1] = Link#Header|Alias
      // My code: if | -> split -> Link#Header
      // if # -> split -> Link
      // So yes, it extracts Link.
      expect(MarkdownParser.extractLinks(content)).toEqual(['Link']);
    });

    it('handles empty content', () => {
      expect(MarkdownParser.extractLinks('')).toEqual([]);
    });

    it('handles no links', () => {
      expect(MarkdownParser.extractLinks('No links here')).toEqual([]);
    });
  });

  describe('extractTags', () => {
    it('extracts simple tags', () => {
      const content = 'This is #tag1';
      expect(MarkdownParser.extractTags(content)).toEqual(['tag1']);
    });

    it('extracts multiple tags', () => {
      const content = '#tag1 and #tag2';
      expect(MarkdownParser.extractTags(content)).toEqual(expect.arrayContaining(['tag1', 'tag2']));
    });

    it('ignores tags inside words', () => {
      // Regex check: (?<=^|\s)#
      // "word#tag" should not match if strict about boundary, but my regex was simple?
      // My regex: /(?<=^|\s)#([a-zA-Z0-9_\-/]+)/g
      // So "word#tag" -> no match.
      // "#tag" -> match.
      // " #tag" -> match.
      const content = 'email#example';
      expect(MarkdownParser.extractTags(content)).toEqual([]);
    });

    it('extracts nested tags', () => {
      const content = '#parent/child';
      expect(MarkdownParser.extractTags(content)).toEqual(['parent/child']);
    });
  });
});
