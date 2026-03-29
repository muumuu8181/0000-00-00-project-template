import init, { optimize_image, init_panic_hook } from "image-optimizer-wasm";

async function main() {
    await init();
    init_panic_hook();
    console.log("WASM loaded");

    // Elements
    const fileInput = document.getElementById("fileInput") as HTMLInputElement;
    const formatSelect = document.getElementById("formatSelect") as HTMLSelectElement;
    const widthInput = document.getElementById("widthInput") as HTMLInputElement;
    const heightInput = document.getElementById("heightInput") as HTMLInputElement;
    const qualityInput = document.getElementById("qualityInput") as HTMLInputElement;
    const qualityValue = document.getElementById("qualityValue") as HTMLElement;
    const processBtn = document.getElementById("processBtn") as HTMLButtonElement;
    const status = document.getElementById("status") as HTMLElement;
    const resultImage = document.getElementById("resultImage") as HTMLImageElement;
    const downloadLink = document.getElementById("downloadLink") as HTMLAnchorElement;

    if (!fileInput || !processBtn) {
        console.error("Elements not found");
        return;
    }

    qualityInput.addEventListener("input", () => {
        if (qualityValue) qualityValue.textContent = qualityInput.value;
    });

    fileInput.addEventListener("change", () => {
        if (fileInput.files && fileInput.files.length > 0) {
            processBtn.disabled = false;
        } else {
            processBtn.disabled = true;
        }
    });

    processBtn.addEventListener("click", async () => {
        if (!fileInput.files || fileInput.files.length === 0) return;

        const file = fileInput.files[0];
        const format = formatSelect.value;
        const quality = parseInt(qualityInput.value, 10);
        let width = parseInt(widthInput.value, 10) || 0;
        let height = parseInt(heightInput.value, 10) || 0;

        if (status) status.textContent = "Processing...";
        processBtn.disabled = true;

        try {
            const arrayBuffer = await file.arrayBuffer();
            const data = new Uint8Array(arrayBuffer);

            console.log(`Optimizing: ${file.name}, Size: ${data.length}, Target: ${format}, ${width}x${height}`);

            // Call WASM
            const result = optimize_image(data, width, height, format, quality);

            // Create Blob
            let mimeType = "image/jpeg";
            if (format === "png") mimeType = "image/png";
            if (format === "webp") mimeType = "image/webp";

            // Cast result to any/BlobPart to avoid TS strict type mismatch with ArrayBufferLike
            const blob = new Blob([result as unknown as BlobPart], { type: mimeType });
            const url = URL.createObjectURL(blob);

            if (resultImage) {
                resultImage.src = url;
                resultImage.style.display = "block";
            }

            if (downloadLink) {
                downloadLink.href = url;
                downloadLink.download = `optimized.${format === 'jpeg' ? 'jpg' : format}`;
                downloadLink.style.display = "block";
                downloadLink.textContent = `Download (${(blob.size / 1024).toFixed(2)} KB)`;
            }

            if (status) status.textContent = "Done!";
        } catch (e) {
            console.error(e);
            if (status) status.textContent = "Error: " + e;
        } finally {
            processBtn.disabled = false;
        }
    });
}

main().catch(console.error);
