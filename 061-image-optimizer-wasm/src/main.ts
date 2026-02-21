import init, { optimize, init_panic_hook } from '../pkg/image_optimizer_wasm';

// Ensure WASM is loaded
await init();
init_panic_hook();

const fileInput = document.getElementById('fileInput') as HTMLInputElement;
const widthInput = document.getElementById('widthInput') as HTMLInputElement;
const heightInput = document.getElementById('heightInput') as HTMLInputElement;
const qualityInput = document.getElementById('qualityInput') as HTMLInputElement;
const qualityValue = document.getElementById('qualityValue') as HTMLElement;
const formatInput = document.getElementById('formatInput') as HTMLSelectElement;
const optimizeBtn = document.getElementById('optimizeBtn') as HTMLButtonElement;
const errorMsg = document.getElementById('errorMsg') as HTMLElement;
const previewArea = document.getElementById('previewArea') as HTMLElement;
const originalPreview = document.getElementById('originalPreview') as HTMLImageElement;
const optimizedPreview = document.getElementById('optimizedPreview') as HTMLImageElement;
const originalStats = document.getElementById('originalStats') as HTMLElement;
const optimizedStats = document.getElementById('optimizedStats') as HTMLElement;
const downloadLink = document.getElementById('downloadLink') as HTMLAnchorElement;

let currentFile: File | null = null;
let originalUrl: string | null = null;
let optimizedUrl: string | null = null;

qualityInput.addEventListener('input', () => {
    qualityValue.textContent = qualityInput.value;
});

fileInput.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
        currentFile = target.files[0];
        optimizeBtn.disabled = false;

        // Show original preview
        if (originalUrl) URL.revokeObjectURL(originalUrl);
        originalUrl = URL.createObjectURL(currentFile);
        originalPreview.src = originalUrl;
        originalStats.textContent = `Size: ${(currentFile.size / 1024).toFixed(2)} KB`;
        previewArea.style.display = 'flex';

        // Clear previous optimization
        optimizedPreview.src = '';
        optimizedStats.textContent = '';
        if (optimizedUrl) {
            URL.revokeObjectURL(optimizedUrl);
            optimizedUrl = null;
        }
    } else {
        optimizeBtn.disabled = true;
    }
});

optimizeBtn.addEventListener('click', async () => {
    if (!currentFile) return;

    try {
        errorMsg.textContent = 'Optimizing...';
        optimizeBtn.disabled = true;

        const width = widthInput.value ? parseInt(widthInput.value) : 0;
        const height = heightInput.value ? parseInt(heightInput.value) : 0;
        const quality = parseInt(qualityInput.value);
        const format = formatInput.value;

        const buffer = await currentFile.arrayBuffer();
        const data = new Uint8Array(buffer);

        const startTime = performance.now();
        const result = optimize(data, width, height, quality, format);
        const endTime = performance.now();

        const blob = new Blob([result], { type: `image/${format}` });
        if (optimizedUrl) URL.revokeObjectURL(optimizedUrl);
        optimizedUrl = URL.createObjectURL(blob);

        optimizedPreview.src = optimizedUrl;
        optimizedStats.textContent = `Size: ${(blob.size / 1024).toFixed(2)} KB (Time: ${(endTime - startTime).toFixed(0)}ms)`;

        downloadLink.href = optimizedUrl;
        downloadLink.download = `optimized.${format}`;
        downloadLink.style.display = 'block';
        downloadLink.textContent = `Download Optimized Image (${(blob.size / 1024).toFixed(2)} KB)`;

        errorMsg.textContent = '';
    } catch (err: unknown) {
        console.error(err);
        errorMsg.textContent = `Error: ${err}`;
    } finally {
        optimizeBtn.disabled = false;
    }
});
