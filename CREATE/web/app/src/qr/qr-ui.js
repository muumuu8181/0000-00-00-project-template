import { QRManager } from './qr-manager.js';
import './qr.css';

const qrManager = new QRManager();
let videoStream = null;
let scanAnimationId = null;
let lastGeneratedBatch = [];

export function initQRTool() {
    const container = document.getElementById('qrPanel');
    if (!container) return;

    // Inject HTML Structure
    container.innerHTML = `
        <span class="panel-number">[QR-Tool]</span>
        <div class="qr-container">
            <h2 style="margin-top:0;">📱 QRコードツール</h2>

            <div class="qr-tabs">
                <button class="qr-tab-btn active" data-tab="generator">作成 (Generate)</button>
                <button class="qr-tab-btn" data-tab="scanner">読取 (Scan)</button>
                <button class="qr-tab-btn" data-tab="history">履歴 (History)</button>
            </div>

            <!-- Generator Tab -->
            <div id="tab-generator" class="qr-content active">
                <div class="qr-controls">
                    <div class="qr-control-group">
                        <label>テキスト / URL (複数行で一括作成)</label>
                        <textarea id="qrInputText" class="qr-textarea" rows="3" placeholder="https://example.com&#10;こんにちは"></textarea>
                    </div>
                    <div class="qr-control-group" style="display: flex; gap: 10px;">
                        <div style="flex:1;">
                            <label>カラー</label>
                            <input type="color" id="qrColorDark" value="#000000" style="height:35px; width:100%;">
                        </div>
                        <div style="flex:1;">
                            <label>背景色</label>
                            <input type="color" id="qrColorLight" value="#ffffff" style="height:35px; width:100%;">
                        </div>
                        <div style="flex:1;">
                            <label>補正レベル</label>
                            <select id="qrErrorLevel" class="qr-select">
                                <option value="L">L (7%)</option>
                                <option value="M" selected>M (15%)</option>
                                <option value="Q">Q (25%)</option>
                                <option value="H">H (30%)</option>
                            </select>
                        </div>
                    </div>
                    <button id="btnGenerate" class="qr-btn qr-btn-primary">QRコード作成</button>
                </div>

                <div id="qrOutput" class="qr-output-area">
                    <p style="color:#888;">ここにQRコードが表示されます</p>
                </div>

                <div id="qrBatchResult" class="qr-batch-grid" style="display:none;"></div>

                <div style="margin-top: 15px; text-align: center;">
                    <button id="btnDownloadQR" class="qr-btn qr-btn-success" style="display:none; width: auto;">💾 画像を保存</button>
                    <button id="btnDownloadBatch" class="qr-btn qr-btn-success" style="display:none; width: auto;">💾 ZIPで一括保存</button>
                </div>
            </div>

            <!-- Scanner Tab -->
            <div id="tab-scanner" class="qr-content">
                <div class="qr-controls" style="text-align: center;">
                    <button id="btnStartScan" class="qr-btn qr-btn-primary" style="margin-bottom: 10px;">📷 カメラでスキャン</button>
                    <div style="margin-top: 5px;">
                        <label for="fileInputScan" class="qr-btn qr-btn-outline" style="display:inline-block; width:auto; margin:0;">📂 画像ファイルを選択</label>
                        <input type="file" id="fileInputScan" accept="image/*" style="display: none;">
                    </div>
                </div>

                <div class="qr-scanner-wrapper" id="scannerWrapper" style="display:none;">
                    <video id="qrVideo" class="qr-video" playsinline muted></video>
                    <canvas id="qrCanvas" hidden></canvas>
                    <div class="qr-scan-status">スキャン中...</div>
                    <button id="btnStopScan" style="position:absolute; top:10px; right:10px; background:rgba(0,0,0,0.5); color:white; border:none; border-radius:50%; width:30px; height:30px; cursor:pointer;">✕</button>
                </div>

                <div id="scanResult" class="qr-result-box" style="display:none;">
                    <strong>🔍 読み取り結果:</strong>
                    <div id="scanResultText" class="qr-result-content"></div>
                    <div style="text-align:right;">
                        <button id="btnCopyResult" class="qr-btn-sm">📋 コピー</button>
                        <button id="btnOpenResult" class="qr-btn-sm">🌐 開く</button>
                    </div>
                </div>
            </div>

            <!-- History Tab -->
            <div id="tab-history" class="qr-content">
                <div style="display:flex; justify-content:flex-end; margin-bottom:10px;">
                    <button id="btnExportHistory" class="qr-btn-sm" style="margin-right:5px;">📤 CSV保存</button>
                    <button id="btnClearHistory" class="qr-btn-sm" style="color:red; border-color:red;">🗑️ 履歴削除</button>
                </div>
                <ul id="qrHistoryList" class="qr-history-list">
                    <!-- History Items -->
                </ul>
            </div>
        </div>
    `;

    setupEventListeners();
    renderHistory();
}

function setupEventListeners() {
    // Tabs
    document.querySelectorAll('.qr-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.target.dataset.tab;

            // Switch Buttons
            document.querySelectorAll('.qr-tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            // Switch Content
            document.querySelectorAll('.qr-content').forEach(c => c.classList.remove('active'));
            document.getElementById(`tab-${tabName}`).classList.add('active');

            if (tabName === 'history') {
                renderHistory();
            } else if (tabName !== 'scanner') {
                stopScanner();
            }
        });
    });

    // --- Generator ---
    document.getElementById('btnGenerate').addEventListener('click', handleGenerate);

    document.getElementById('btnDownloadQR').addEventListener('click', () => {
        const img = document.querySelector('#qrOutput img');
        if (img) {
            downloadImage(img.src, 'qrcode.png');
        }
    });

    document.getElementById('btnDownloadBatch').addEventListener('click', async () => {
        if (lastGeneratedBatch.length > 0) {
            const zipBlob = await qrManager.exportBatchAsZip(lastGeneratedBatch);
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `qr_batch_${new Date().getTime()}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    });

    // --- Scanner ---
    document.getElementById('btnStartScan').addEventListener('click', startScanner);
    document.getElementById('btnStopScan').addEventListener('click', stopScanner);

    document.getElementById('fileInputScan').addEventListener('change', handleFileUpload);

    document.getElementById('btnCopyResult').addEventListener('click', () => {
        const text = document.getElementById('scanResultText').innerText;
        navigator.clipboard.writeText(text).then(() => alert('コピーしました'));
    });

    document.getElementById('btnOpenResult').addEventListener('click', () => {
        const text = document.getElementById('scanResultText').innerText;
        if (text.startsWith('http')) {
            window.open(text, '_blank');
        } else {
            window.open(`https://www.google.com/search?q=${encodeURIComponent(text)}`, '_blank');
        }
    });

    // --- History ---
    document.getElementById('btnClearHistory').addEventListener('click', () => {
        if(confirm('履歴をすべて削除しますか？')) {
            qrManager.clearHistory();
            renderHistory();
        }
    });

    document.getElementById('btnExportHistory').addEventListener('click', () => {
        const csv = qrManager.exportHistoryAsCSV();
        if (csv) {
            const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `qr_history_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } else {
            alert('履歴がありません');
        }
    });
}

// --- Generator Handlers ---
async function handleGenerate() {
    const text = document.getElementById('qrInputText').value;
    if (!text) return;

    const options = {
        color: {
            dark: document.getElementById('qrColorDark').value,
            light: document.getElementById('qrColorLight').value
        },
        errorCorrectionLevel: document.getElementById('qrErrorLevel').value,
        width: 300
    };

    const lines = text.split('\n').filter(line => line.trim() !== '');

    if (lines.length > 1) {
        // Batch Mode
        document.getElementById('qrOutput').style.display = 'none';
        document.getElementById('qrBatchResult').style.display = 'grid';
        document.getElementById('btnDownloadQR').style.display = 'none';
        document.getElementById('btnDownloadBatch').style.display = 'inline-block';

        const container = document.getElementById('qrBatchResult');
        container.innerHTML = '<p>作成中...</p>';

        lastGeneratedBatch = await qrManager.generateBatch(lines, options);
        container.innerHTML = '';

        lastGeneratedBatch.forEach(item => {
            const div = document.createElement('div');
            div.className = 'qr-batch-item';
            div.innerHTML = `
                <img src="${item.url}" alt="QR Code">
                <div class="qr-batch-text" title="${escapeHtml(item.text)}">${escapeHtml(item.text)}</div>
            `;
            container.appendChild(div);

            // Save to history (only first one to avoid spam?) or all?
            // Let's save individually but quietly.
            // Actually, for batch, maybe just save the fact it was a batch?
            // For now, save each.
            qrManager.saveHistory('generated', item.text);
        });

    } else {
        // Single Mode
        document.getElementById('qrOutput').style.display = 'flex';
        document.getElementById('qrBatchResult').style.display = 'none';
        document.getElementById('btnDownloadQR').style.display = 'inline-block';
        document.getElementById('btnDownloadBatch').style.display = 'none';

        try {
            const url = await qrManager.generateQR(lines[0], options);
            document.getElementById('qrOutput').innerHTML = `<img src="${url}" alt="QR Code">`;
            qrManager.saveHistory('generated', lines[0]);
        } catch (e) {
            alert('作成エラー: ' + e.message);
        }
    }
}

function downloadImage(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// --- Scanner Handlers ---
async function startScanner() {
    const video = document.getElementById('qrVideo');
    const wrapper = document.getElementById('scannerWrapper');
    const canvas = document.getElementById('qrCanvas');
    const ctx = canvas.getContext('2d');

    wrapper.style.display = 'flex';
    document.getElementById('scanResult').style.display = 'none';

    try {
        videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        video.srcObject = videoStream;
        video.play();
        requestAnimationFrame(tick);
    } catch (err) {
        console.error(err);
        alert('カメラの起動に失敗しました。カメラへのアクセスを許可してください。');
        stopScanner();
    }

    function tick() {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.height = video.videoHeight;
            canvas.width = video.videoWidth;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

            const code = qrManager.scanImage(imageData);

            if (code) {
                handleScanResult(code);
                stopScanner();
                return;
            }
        }
        if (videoStream) { // Continue if stream is active
            scanAnimationId = requestAnimationFrame(tick);
        }
    }
}

function stopScanner() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    if (scanAnimationId) {
        cancelAnimationFrame(scanAnimationId);
        scanAnimationId = null;
    }
    const wrapper = document.getElementById('scannerWrapper');
    if (wrapper) wrapper.style.display = 'none';
}

function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

            const code = qrManager.scanImage(imageData);
            if (code) {
                handleScanResult(code);
            } else {
                alert('QRコードが見つかりませんでした');
            }
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    // Reset input
    e.target.value = '';
}

function handleScanResult(text) {
    document.getElementById('scanResult').style.display = 'block';
    document.getElementById('scanResultText').innerText = text;
    qrManager.saveHistory('scanned', text);

    // Play sound? (Optional)
}

// --- History Handlers ---
function renderHistory() {
    const list = document.getElementById('qrHistoryList');
    if (!list) return;

    const history = qrManager.getHistory();
    list.innerHTML = '';

    if (history.length === 0) {
        list.innerHTML = '<li style="padding:15px; text-align:center; color:#888;">履歴はありません</li>';
        return;
    }

    history.forEach(item => {
        const li = document.createElement('li');
        li.className = 'qr-history-item';

        const typeClass = item.type === 'generated' ? 'qr-type-generated' : 'qr-type-scanned';
        const typeLabel = item.type === 'generated' ? '作成' : '読取';
        const date = new Date(item.timestamp).toLocaleString('ja-JP', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        li.innerHTML = `
            <div class="qr-history-header">
                <span class="qr-type-badge ${typeClass}">${typeLabel}</span>
                <span>${date}</span>
            </div>
            <div class="qr-history-content">${escapeHtml(item.content)}</div>
            <div class="qr-history-actions">
                <button class="qr-btn-sm btn-copy-history" data-text="${escapeHtml(item.content)}">コピー</button>
                ${item.type === 'generated' ? `<button class="qr-btn-sm btn-regen-history" data-text="${escapeHtml(item.content)}">再作成</button>` : ''}
            </div>
        `;
        list.appendChild(li);
    });

    // Add event listeners for dynamic buttons
    document.querySelectorAll('.btn-copy-history').forEach(btn => {
        btn.addEventListener('click', (e) => {
            navigator.clipboard.writeText(e.target.dataset.text).then(() => {
                const original = e.target.innerText;
                e.target.innerText = 'OK!';
                setTimeout(() => e.target.innerText = original, 1000);
            });
        });
    });

    document.querySelectorAll('.btn-regen-history').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const text = e.target.dataset.text;
            document.querySelector('[data-tab="generator"]').click();
            document.getElementById('qrInputText').value = text;
            handleGenerate(); // Auto generate
        });
    });
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
