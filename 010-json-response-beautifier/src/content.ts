import './style.css';
import { detectFormat } from './utils/detector';
import { format } from './utils/formatter';
import { createViewer } from './ui/viewer';

function init() {
  // Check if already processed
  if (document.getElementById('json-beautifier-container')) return;

  // Get raw content
  // Chrome typically wraps raw text responses in a <pre> tag
  let content = '';
  const pre = document.querySelector('pre');

  if (pre) {
    content = pre.innerText;
  } else {
    // Fallback: Check if body is mostly text
    content = document.body.innerText;
  }

  if (!content) return;

  const type = detectFormat(content);

  if (type) {
    try {
      console.log(`[JSON Beautifier] Detected ${type}. Formatting...`);
      const formatted = format(content, type);

      // Clear body
      document.body.innerHTML = '';
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.overflow = 'hidden';

      // Create viewer
      createViewer(document.body, formatted, type);
    } catch (e) {
      console.error('[JSON Beautifier] Error formatting content:', e);
    }
  }
}

// Run init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
