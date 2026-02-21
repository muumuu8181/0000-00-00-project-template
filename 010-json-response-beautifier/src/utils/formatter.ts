import JSON5 from 'json5';

function formatJSON(text: string): string {
  try {
    const obj = JSON5.parse(text);
    return JSON.stringify(obj, null, 2);
  } catch (e) {
    return text;
  }
}

function prettyPrintXML(node: Node, level: number): string {
  const indent = '  '.repeat(level);

  if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as Element;
    const tagName = element.tagName;
    const attributes = Array.from(element.attributes)
      .map((attr) => `${attr.name}="${attr.value}"`)
      .join(' ');

    const children = Array.from(element.childNodes).filter(
      (n) =>
        n.nodeType === Node.ELEMENT_NODE ||
        (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()),
    );

    if (children.length === 0) {
      return `${indent}<${tagName}${attributes ? ' ' + attributes : ''}/>`;
    }

    // Check if children are only text
    const onlyText = children.every((n) => n.nodeType === Node.TEXT_NODE);

    if (onlyText) {
      const text = children.map((n) => n.textContent?.trim()).join('');
      return `${indent}<${tagName}${attributes ? ' ' + attributes : ''}>${text}</${tagName}>`;
    }

    // Mixed or elements
    let result = `${indent}<${tagName}${attributes ? ' ' + attributes : ''}>\n`;
    children.forEach((child) => {
      const res = prettyPrintXML(child, level + 1);
      if (res) result += res + '\n';
    });
    result += `${indent}</${tagName}>`;
    return result;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent || '').trim();
    if (!text) return '';
    return `${indent}${text}`;
  }

  return '';
}

function formatXML(text: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/xml');

    // Check for parse error
    if (doc.getElementsByTagName('parsererror').length > 0) {
      return text;
    }

    return prettyPrintXML(doc.documentElement, 0);
  } catch (e) {
    return text;
  }
}

export function format(text: string, type: 'json' | 'xml'): string {
  if (type === 'json') return formatJSON(text);
  if (type === 'xml') return formatXML(text);
  return text;
}
