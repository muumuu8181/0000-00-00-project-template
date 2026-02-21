import { ReadingProgress } from './ReadingProgress';
import { ProgressBar } from './ProgressBar';

function createDemo(title: string, data: Record<string, unknown>) {
    const container = document.getElementById('demo-container');
    if (!container) return;

    const header = document.createElement('h3');
    header.innerText = title;
    container.appendChild(header);

    const progress = ReadingProgress.calculate(data);
    if (progress) {
        const bar = ProgressBar.create(progress);
        container.appendChild(bar);
    } else {
        const error = document.createElement('div');
        error.innerText = `Invalid data for ${title}`;
        error.style.color = 'red';
        container.appendChild(error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    createDemo('Case 1: Reading (50%)', { total_pages: 300, current_page: 150 });
    createDemo('Case 2: Completed (100%)', { total_pages: 300, current_page: 300 });
    createDemo('Case 3: Not Started (0%)', { total_pages: 300, current_page: 0 });
    createDemo('Case 4: Explicit Status "Completed"', { total_pages: 300, current_page: 250, status: 'completed' });
    createDemo('Case 5: Explicit Status "Not Started"', { total_pages: 300, current_page: 10, status: 'not-started' });
});
