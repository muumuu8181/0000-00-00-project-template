import QRCode from 'qrcode';
import jsQR from 'jsqr';
import JSZip from 'jszip';

export class QRManager {
  constructor() {
    this.storageKey = 'qr_history';
  }

  // --- Generation ---
  async generateQR(text, options = {}) {
    try {
        // default options
        const defaultOptions = {
            errorCorrectionLevel: 'M',
            margin: 4,
            width: 300,
            color: { dark: "#000000", light: "#ffffff" }
        };
        const finalOptions = { ...defaultOptions, ...options };

        const dataUrl = await QRCode.toDataURL(text, finalOptions);
        return dataUrl;
    } catch (err) {
        console.error('QR Generation Error:', err);
        throw err;
    }
  }

  // --- Scanning ---
  scanImage(imageData) {
    // imageData is context.getImageData(0, 0, w, h)
    // { data: Uint8ClampedArray, width: number, height: number }
    if (!imageData || !imageData.data) return null;

    const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
    });

    if (code) {
      return code.data;
    }
    return null;
  }

  // --- Batch ---
  async generateBatch(texts, options = {}) {
    const results = [];
    for (const text of texts) {
        if (text && text.trim()) {
            try {
                const url = await this.generateQR(text.trim(), options);
                results.push({ text: text.trim(), url });
            } catch (e) {
                console.error(`Failed to generate QR for "${text}"`, e);
            }
        }
    }
    return results;
  }

  // --- History ---
  saveHistory(type, content) {
    const history = this.getHistory();

    // Prevent duplicates at the top
    if (history.length > 0 && history[0].content === content && history[0].type === type) {
        return history[0];
    }

    const entry = {
        id: Date.now().toString(),
        type, // 'generated' or 'scanned'
        content,
        timestamp: new Date().toISOString()
    };

    history.unshift(entry);

    // Limit to 50 items
    if (history.length > 50) {
        history.pop(); // Remove oldest
    }

    localStorage.setItem(this.storageKey, JSON.stringify(history));
    return entry;
  }

  getHistory() {
    try {
        const stored = localStorage.getItem(this.storageKey);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Error reading history', e);
        return [];
    }
  }

  clearHistory() {
    localStorage.removeItem(this.storageKey);
  }

  // --- Export ---
  async exportBatchAsZip(batchResults) {
    const zip = new JSZip();
    batchResults.forEach((item, index) => {
        // item.url is data:image/png;base64,...
        const base64Data = item.url.replace(/^data:image\/png;base64,/, "");
        // sanitize filename
        let filename = item.text.replace(/[^a-z0-9]/gi, '_').substring(0, 30);
        if (!filename) filename = `qr_${index}`;

        // Ensure unique names
        let finalName = `${filename}.png`;
        let counter = 1;
        while (zip.file(finalName)) {
            finalName = `${filename}_${counter}.png`;
            counter++;
        }

        zip.file(finalName, base64Data, {base64: true});
    });
    const content = await zip.generateAsync({type:"blob"});
    return content;
  }

  exportHistoryAsCSV() {
      const history = this.getHistory();
      if (history.length === 0) return null;

      const header = ["Timestamp", "Type", "Content"];
      const rows = history.map(h => {
          const date = new Date(h.timestamp).toLocaleString();
          // Escape quotes in content
          const content = `"${h.content.replace(/"/g, '""')}"`;
          return [date, h.type, content].join(",");
      });

      return [header.join(","), ...rows].join("\n");
  }
}
