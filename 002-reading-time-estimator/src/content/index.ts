import { Readability } from '@mozilla/readability';
import { calculateReadingTime, updateWpm } from '../core/estimator';

function init() {
  if (document.getElementById('reading-time-estimator-ui')) return;

  try {
    // Clone the document to avoid modifying the actual page DOM during parsing
    const documentClone = document.cloneNode(true) as Document;
    const reader = new Readability(documentClone);
    const article = reader.parse();

    if (article && article.textContent) {
      const text = article.textContent;
      const startTime = Date.now();
      let hasFinishedReading = false;

      chrome.storage.local.get(['wpm'], (result) => {
        const wpm = (result.wpm as number) || 200;
        const readingTime = calculateReadingTime(text, wpm);

        const div = document.createElement('div');
        div.id = 'reading-time-estimator-ui';
        div.style.position = 'fixed';
        div.style.top = '10px';
        div.style.right = '10px';
        div.style.zIndex = '999999';
        div.style.backgroundColor = 'rgba(0, 0, 0, 0.85)';
        div.style.color = '#fff';
        div.style.padding = '8px 12px';
        div.style.borderRadius = '4px';
        div.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        div.style.fontSize = '14px';
        div.style.fontWeight = '500';
        div.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
        div.style.cursor = 'pointer';
        div.style.userSelect = 'none';
        div.textContent = `⏱️ ~${readingTime.minutes} min read`;
        div.title = "Click to hide";

        div.onclick = () => {
          div.remove();
        };

        document.body.appendChild(div);

        // Progress Bar
        const progressBar = document.createElement('div');
        progressBar.id = 'reading-progress-bar';
        progressBar.style.position = 'fixed';
        progressBar.style.top = '0';
        progressBar.style.left = '0';
        progressBar.style.width = '0%';
        progressBar.style.height = '4px';
        progressBar.style.backgroundColor = '#007bff'; // Blue progress bar
        progressBar.style.zIndex = '999999';
        progressBar.style.transition = 'width 0.1s ease-out';
        document.body.appendChild(progressBar);

        const updateProgress = () => {
          const scrollTop = window.scrollY || document.documentElement.scrollTop;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = (scrollTop / docHeight) * 100;
          progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;

          // History tracking: Check if finished reading (reached bottom > 90%)
          if (!hasFinishedReading && progress > 90) {
            hasFinishedReading = true;
            const endTime = Date.now();
            const durationMinutes = (endTime - startTime) / 60000;

            // Validate duration: Minimum 30 seconds to count as reading
            if (durationMinutes > 0.5) {
               const wordCount = readingTime.wordCount;
               const sessionWpm = Math.round(wordCount / durationMinutes);
               const newWpm = updateWpm(wpm, sessionWpm);

               if (newWpm !== wpm) {
                 chrome.storage.local.set({ wpm: newWpm });
               }
            }
          }
        };

        window.addEventListener('scroll', updateProgress);
        window.addEventListener('resize', updateProgress);
      });
    }
  } catch (error) {
    console.error('Reading Time Estimator error:', error);
  }
}

// Ensure DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
