import { LinkValidator } from '../core/validator';
import { LinkReport, LinkStatus } from '../core/types';

interface ScanMessage {
  type: 'START_SCAN';
  reports: LinkReport[];
}

const validator = new LinkValidator();

chrome.runtime.onMessage.addListener(
  (message: unknown, sender, sendResponse) => {
    // Basic type guard
    if (
      typeof message === 'object' &&
      message !== null &&
      'type' in message &&
      (message as ScanMessage).type === 'START_SCAN'
    ) {
      const scanMessage = message as ScanMessage;
      const tabId = sender.tab?.id;
      if (tabId) {
        handleScan(scanMessage.reports, tabId).catch(console.error);
      }
      sendResponse({ status: 'started' });
    }
    return true; // Keep message channel open for async response
  }
);

async function handleScan(reports: LinkReport[], tabId: number) {
  // Store initial reports
  await chrome.storage.local.set({ [`scan_${tabId}`]: reports });

  // Set badge to loading
  await chrome.action.setBadgeText({ tabId, text: '...' });
  await chrome.action.setBadgeBackgroundColor({ tabId, color: '#FFC107' }); // Amber

  let brokenCount = 0;
  let processedCount = 0;

  // Queue processing with concurrency limit
  const queue = [...reports];
  const CONCURRENCY = 5;

  const processQueue = async () => {
    while (queue.length > 0) {
      const report = queue.shift();
      if (!report) break;

      // If status is already determined (e.g. by scanner for internal anchors)
      if (report.status) {
        if (!report.status.ok) brokenCount++;
      } else {
        // Validate external link
        try {
          const status: LinkStatus = await validator.validate(report.url);
          report.status = status;
          if (!status.ok) brokenCount++;
        } catch (e: unknown) {
          const errorMessage = e instanceof Error ? e.message : 'Validation failed';
          report.status = {
            url: report.url,
            statusCode: 0,
            ok: false,
            statusText: 'Error',
            error: errorMessage,
          };
          brokenCount++;
        }
      }

      processedCount++;

      // Update badge periodically (every 5 items or on error)
      if (processedCount % 5 === 0) {
           await chrome.action.setBadgeText({ tabId, text: brokenCount.toString() });
           // Update storage so popup sees progress
           await chrome.storage.local.set({ [`scan_${tabId}`]: reports });
      }
    }
  };

  const workers = [];
  for (let i = 0; i < CONCURRENCY; i++) {
    workers.push(processQueue());
  }

  await Promise.all(workers);

  // Final update
  await chrome.action.setBadgeText({
    tabId,
    text: brokenCount.toString(),
  });

  // Color logic: Red if broken > 0, Green if 0 broken.
  await chrome.action.setBadgeBackgroundColor({
    tabId,
    color: brokenCount > 0 ? '#F44336' : '#4CAF50',
  });

  await chrome.storage.local.set({ [`scan_${tabId}`]: reports });
}
