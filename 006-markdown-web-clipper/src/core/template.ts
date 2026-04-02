import { format } from 'date-fns';
import { MarkdownResult } from './markdown';

export interface TemplateData extends MarkdownResult {
  date: Date;
}

export function applyTemplate(template: string, data: TemplateData): string {
  let result = template;

  // Format date
  const dateStr = format(data.date, 'yyyy-MM-dd');
  const timeStr = format(data.date, 'HH:mm');
  const dateTimeStr = format(data.date, 'yyyy-MM-dd HH:mm:ss');

  // Replace variables
  // We use a replace function to handle potential special regex chars in replacement string
  const replacements: { [key: string]: string } = {
    '{{title}}': data.title || '',
    '{{url}}': data.originalUrl || '',
    '{{date}}': dateStr,
    '{{time}}': timeStr,
    '{{datetime}}': dateTimeStr,
    '{{content}}': data.markdown || '',
    '{{excerpt}}': data.excerpt || '',
    '{{byline}}': data.byline || '',
    '{{siteName}}': data.siteName || '',
  };

  Object.keys(replacements).forEach((key) => {
    // Create a global regex for the key
    // We escape the key just in case, though {{...}} is safe
    const regex = new RegExp(key, 'g');
    result = result.replace(regex, replacements[key]);
  });

  return result;
}

export const DEFAULT_TEMPLATE = `---
title: "{{title}}"
source: {{url}}
author: "{{byline}}"
date: {{date}}
---

# {{title}}

{{content}}
`;
