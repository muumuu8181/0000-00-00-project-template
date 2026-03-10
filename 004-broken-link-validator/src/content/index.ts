import { PageScanner } from '../core/scanner';

const scanner = new PageScanner();

function runScan() {
  const reports = scanner.scan();
  chrome.runtime.sendMessage({
    type: 'START_SCAN',
    reports,
  });
}

// Initial scan
runScan();

// Debounced observer for real-time updates
let timeout: number | undefined;
const observer = new MutationObserver(() => {
  if (timeout) clearTimeout(timeout);
  timeout = window.setTimeout(() => {
    runScan();
  }, 1000);
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});
