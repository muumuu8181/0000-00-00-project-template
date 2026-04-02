import { MarkdownConverter } from '../core/markdown';

console.log('Markdown Web Clipper Content Script Loaded');

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.action === 'CLIP') {
    try {
      const converter = new MarkdownConverter();
      // We pass the global document. The converter clones it internally.
      const result = converter.convert(document, window.location.href);

      // We also add the current time, as the converter doesn't default it (it's in TemplateData but not MarkdownResult)
      // Actually MarkdownResult doesn't have date. TemplateData does.
      // We'll return MarkdownResult, and the receiver (Popup) can add the date.

      sendResponse({ success: true, data: result });
    } catch (error) {
      console.error('Clipping failed:', error);
      sendResponse({ success: false, error: (error as Error).message });
    }
    return true; // Keep channel open for async response
  }
});
