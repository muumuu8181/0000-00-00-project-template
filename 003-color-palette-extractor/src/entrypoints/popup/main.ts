import { browser } from 'wxt/browser';
import { quantize, Color } from '../../utils/quantization';
import { exportToCss, exportToTailwind, exportToJson, exportToFigma } from '../../utils/exporters';
import { rgbToHex } from '../../utils/color';

// State
let extractedColors: Color[] = [];
let currentExportFormat = 'css';

document.addEventListener('DOMContentLoaded', () => {
  const captureBtn = document.getElementById('capture-btn');
  const loading = document.getElementById('loading');
  const results = document.getElementById('results');
  const errorDiv = document.getElementById('error');
  const colorGrid = document.getElementById('color-grid');
  const exportOutput = document.getElementById('export-output') as HTMLTextAreaElement;
  const copyBtn = document.getElementById('copy-btn');
  const tabBtns = document.querySelectorAll('.tab-btn');

  if (captureBtn) {
    captureBtn.addEventListener('click', async () => {
      // Reset UI
      if (loading) loading.classList.remove('hidden');
      if (results) results.classList.add('hidden');
      if (errorDiv) errorDiv.classList.add('hidden');

      try {
        const imageUrl = await captureVisibleTab();
        const colors = await processImage(imageUrl);
        extractedColors = colors;
        displayColors(colors);
        updateExport();
        if (loading) loading.classList.add('hidden');
        if (results) results.classList.remove('hidden');
      } catch (err: unknown) {
        if (loading) loading.classList.add('hidden');
        if (errorDiv) {
          errorDiv.textContent = (err instanceof Error) ? err.message : 'An error occurred';
          errorDiv.classList.remove('hidden');
        }
        console.error(err);
      }
    });
  }

  // Tabs
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentExportFormat = btn.getAttribute('data-tab') || 'css';
      updateExport();
    });
  });

  // Copy
  if (copyBtn) {
      copyBtn.addEventListener('click', () => {
          if (exportOutput) {
              exportOutput.select();
              document.execCommand('copy');
              const originalText = copyBtn.textContent;
              copyBtn.textContent = 'Copied!';
              setTimeout(() => {
                  if (copyBtn) copyBtn.textContent = originalText;
              }, 2000);
          }
      });
  }

  function updateExport() {
      if (!exportOutput) return;

      let text = '';
      switch (currentExportFormat) {
          case 'css': text = exportToCss(extractedColors); break;
          case 'tailwind': text = exportToTailwind(extractedColors); break;
          case 'json': text = exportToJson(extractedColors); break;
          case 'figma': text = exportToFigma(extractedColors); break;
      }
      exportOutput.value = text;
  }

  function displayColors(colors: Color[]) {
      if (!colorGrid) return;
      colorGrid.innerHTML = '';
      colors.forEach(c => {
          const hex = rgbToHex(c.r, c.g, c.b);
          const div = document.createElement('div');
          div.className = 'color-swatch';
          div.style.backgroundColor = hex;
          div.setAttribute('data-hex', hex);
          div.title = hex;
          div.addEventListener('click', () => {
             navigator.clipboard.writeText(hex);
          });
          colorGrid.appendChild(div);
      });
  }
});

async function captureVisibleTab(): Promise<string> {
  try {
    // WXT browser wrapper
    // captureVisibleTab usually requires <all_urls> or activeTab permission in manifest.
    // WXT adds permissions automatically if used? No, need to define in wxt.config.ts usually.
    // But captureVisibleTab on active tab usually works with activeTab permission.
    // I should add permissions to wxt.config.ts later.
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (tabs.length === 0) throw new Error('No active tab');

    // Note: 'null' as first arg means current window in standard API.
    // browser.tabs.captureVisibleTab(windowId, options)
    const dataUrl = await browser.tabs.captureVisibleTab(undefined, { format: 'png' });
    return dataUrl;
  } catch (e: unknown) {
    console.error(e);
    const msg = (e instanceof Error) ? e.message : String(e);
    throw new Error('Failed to capture tab. ' + msg);
  }
}

async function processImage(dataUrl: string): Promise<Color[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas not supported'));

      // Resize for performance
      const MAX_SIZE = 200;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        }
      } else {
        if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      try {
        const imageData = ctx.getImageData(0, 0, width, height);
        const colors = quantize(imageData, 5);
        resolve(colors);
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = dataUrl;
  });
}
