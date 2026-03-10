export type TransformationType =
  | 'uppercase'
  | 'lowercase'
  | 'titlecase'
  | 'camelcase'
  | 'snakecase'
  | 'kebabcase'
  | 'remove-duplicates'
  | 'sort-az'
  | 'sort-za'
  | 'sort-length-asc'
  | 'sort-length-desc'
  | 'extract-emails'
  | 'extract-urls'
  | 'base64-encode'
  | 'base64-decode'
  | 'url-encode'
  | 'url-decode'
  | 'html-encode'
  | 'html-decode';

export interface TextStats {
  chars: number;
  words: number;
  lines: number;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

function toTitleCase(str: string): string {
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}

function toCamelCase(str: string): string {
  // Simple implementation: split by non-word chars, capitalize subsequent words
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
}

function toSnakeCase(str: string): string {
  return str
    .match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)
    ?.map(x => x.toLowerCase())
    .join('_') ?? str;
}

function toKebabCase(str: string): string {
   return str
    .match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)
    ?.map(x => x.toLowerCase())
    .join('-') ?? str;
}

export function getStats(text: string): TextStats {
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
  return { chars, words, lines };
}

export function transformText(text: string, type: TransformationType): string {
  if (!text) return '';

  switch (type) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'titlecase':
      return toTitleCase(text);
    case 'camelcase':
       // Transform line by line if multiple lines
       if (text.includes('\n')) {
         return text.split('\n').map(toCamelCase).join('\n');
       }
       return toCamelCase(text);
    case 'snakecase':
       if (text.includes('\n')) {
         return text.split('\n').map(toSnakeCase).join('\n');
       }
       return toSnakeCase(text);
    case 'kebabcase':
       if (text.includes('\n')) {
         return text.split('\n').map(toKebabCase).join('\n');
       }
       return toKebabCase(text);
    case 'remove-duplicates':
      const lines = text.split('\n');
      const uniqueLines = Array.from(new Set(lines));
      return uniqueLines.join('\n');
    case 'sort-az':
      return text.split('\n').sort().join('\n');
    case 'sort-za':
      return text.split('\n').sort().reverse().join('\n');
    case 'sort-length-asc':
      return text.split('\n').sort((a, b) => a.length - b.length).join('\n');
    case 'sort-length-desc':
      return text.split('\n').sort((a, b) => b.length - a.length).join('\n');
    case 'extract-emails':
      const emails = text.match(EMAIL_REGEX);
      return emails ? emails.join('\n') : '';
    case 'extract-urls':
      const urls = text.match(URL_REGEX);
      return urls ? urls.join('\n') : '';
    case 'base64-encode':
      try {
        if (typeof window === 'undefined') {
            return Buffer.from(text).toString('base64');
        } else {
            return btoa(text);
        }
      } catch (e) {
        return 'Error: Encoding failed.';
      }
    case 'base64-decode':
      try {
        if (typeof window === 'undefined') {
            return Buffer.from(text, 'base64').toString('utf-8');
        } else {
            return atob(text);
        }
      } catch (e) {
        return 'Error: Invalid Base64 string';
      }
    case 'url-encode':
      return encodeURIComponent(text);
    case 'url-decode':
      return decodeURIComponent(text);
    case 'html-encode':
      return text.replace(/[\u00A0-\u9999<>\&"']/g, (i) => '&#' + i.charCodeAt(0) + ';');
    case 'html-decode':
       // Simple regex based decode for basic entities
       return text.replace(/&#(\d+);/g, (match, dec) => String.fromCharCode(dec))
                  .replace(/&amp;/g, '&')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&quot;/g, '"')
                  .replace(/&apos;/g, "'");
    default:
      return text;
  }
}
