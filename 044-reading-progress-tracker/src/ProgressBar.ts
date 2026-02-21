import { ReadingProgressData } from './ReadingProgress';

export class ProgressBar {
  public static create(data: ReadingProgressData): HTMLElement {
    const container = document.createElement('div');
    container.className = 'reading-progress-wrapper';

    const barContainer = document.createElement('div');
    barContainer.className = 'reading-progress-container';

    const bar = document.createElement('div');
    bar.className = 'reading-progress-bar';
    bar.style.width = `${data.percentage}%`;

    // Status color coding (using variables if possible or fallback)
    if (data.status === 'completed') {
        bar.style.backgroundColor = 'var(--color-green, #4CAF50)';
    } else if (data.status === 'not-started') {
        bar.style.backgroundColor = 'var(--color-grey, #9E9E9E)';
    } else {
        // Reading
        bar.style.backgroundColor = 'var(--interactive-accent, #7b68ee)';
    }

    barContainer.appendChild(bar);
    container.appendChild(barContainer);

    const text = document.createElement('div');
    text.className = 'reading-progress-text';
    text.innerText = `${data.currentPage} / ${data.totalPages} (${data.percentage}%) - ${data.status}`;
    container.appendChild(text);

    return container;
  }
}
