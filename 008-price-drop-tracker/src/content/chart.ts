import Chart from 'chart.js/auto';
import { PricePoint } from '../types';

export const createChartOverlay = (history: PricePoint[]): HTMLElement => {
  const container = document.createElement('div');
  container.id = 'price-tracker-chart-overlay';
  container.style.position = 'fixed';
  container.style.bottom = '80px';
  container.style.right = '20px';
  container.style.width = '400px';
  container.style.height = '300px';
  container.style.backgroundColor = 'white';
  container.style.border = '1px solid #ccc';
  container.style.padding = '10px';
  container.style.zIndex = '999999';
  container.style.boxShadow = '0 0 10px rgba(0,0,0,0.2)';
  container.style.borderRadius = '8px';

  const header = document.createElement('div');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.marginBottom = '10px';

  const title = document.createElement('h3');
  title.innerText = 'Price History';
  title.style.margin = '0';
  title.style.fontSize = '16px';

  const closeBtn = document.createElement('button');
  closeBtn.innerText = '×';
  closeBtn.style.background = 'none';
  closeBtn.style.border = 'none';
  closeBtn.style.fontSize = '20px';
  closeBtn.style.cursor = 'pointer';
  closeBtn.onclick = () => container.remove();

  header.appendChild(title);
  header.appendChild(closeBtn);
  container.appendChild(header);

  const canvasContainer = document.createElement('div');
  canvasContainer.style.position = 'relative';
  canvasContainer.style.height = '240px';
  canvasContainer.style.width = '100%';

  const canvas = document.createElement('canvas');
  canvasContainer.appendChild(canvas);
  container.appendChild(canvasContainer);

  // Format dates
  const labels = history.map(p => new Date(p.timestamp).toLocaleDateString());
  const data = history.map(p => p.price);

  new Chart(canvas, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Price',
        data: data,
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1,
        fill: false
      }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: false
            }
        }
    }
  });

  return container;
};
