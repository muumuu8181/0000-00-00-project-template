// File Share System - Logic

const DB_NAME = 'FileShareDB';
const DB_VERSION = 1;
const FILE_STORE = 'files';
const SYS_STORE = 'system';

let db;
let masterKey = null; // The unwrapped key used to encrypt/decrypt files
let currentUser = 'local'; // Default user context

// --- IndexedDB Helper ---
const idb = {
    open: () => {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(FILE_STORE)) {
                    const store = db.createObjectStore(FILE_STORE, { keyPath: 'id', autoIncrement: true });
                    store.createIndex('name', 'name', { unique: false });
                    store.createIndex('timestamp', 'timestamp', { unique: false });
                }
                if (!db.objectStoreNames.contains(SYS_STORE)) {
                    db.createObjectStore(SYS_STORE, { keyPath: 'key' });
                }
            };

            request.onsuccess = (e) => resolve(e.target.result);
            request.onerror = (e) => reject(e.target.error);
        });
    },

    get: (storeName, key) => {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    },

    put: (storeName, value) => {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const req = store.put(value);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    },

    getAll: (storeName) => {
         return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    },

    delete: (storeName, key) => {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const req = store.delete(key);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    },

    // Get files by name to check version
    getFilesByName: (name) => {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(FILE_STORE, 'readonly');
            const store = tx.objectStore(FILE_STORE);
            const index = store.index('name');
            const req = index.getAll(name);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }
};

// --- Crypto Helper ---
const cryptoUtils = {
    // Generate a random salt
    generateSalt: () => window.crypto.getRandomValues(new Uint8Array(16)),

    // Generate a random IV
    generateIV: () => window.crypto.getRandomValues(new Uint8Array(12)),

    // Generate a new Master Key (AES-GCM)
    generateMasterKey: async () => {
        return await window.crypto.subtle.generateKey(
            { name: "AES-GCM", length: 256 },
            true,
            ["encrypt", "decrypt"]
        );
    },

    // Derive a wrapper key from password
    deriveWrapperKey: async (password, salt) => {
        const enc = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
            "raw",
            enc.encode(password),
            { name: "PBKDF2" },
            false,
            ["deriveKey"]
        );

        return await window.crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt: salt,
                iterations: 100000,
                hash: "SHA-256"
            },
            keyMaterial,
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt", "decrypt", "wrapKey", "unwrapKey"]
        );
    },

    // Encrypt Data (files)
    encryptData: async (dataBuffer, key) => {
        const iv = cryptoUtils.generateIV();
        const encrypted = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: iv },
            key,
            dataBuffer
        );
        return { encrypted, iv };
    },

    // Decrypt Data
    decryptData: async (encryptedBuffer, key, iv) => {
        return await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: iv },
            key,
            encryptedBuffer
        );
    },

    // Wrap Master Key (Encrypt it with Wrapper Key)
    wrapKey: async (keyToWrap, wrappingKey) => {
        const iv = cryptoUtils.generateIV();
        const wrapped = await window.crypto.subtle.wrapKey(
            "raw",
            keyToWrap,
            wrappingKey,
            { name: "AES-GCM", iv: iv }
        );
        return { wrapped, iv };
    },

    // Unwrap Master Key
    unwrapKey: async (wrappedKey, wrappingKey, iv) => {
        return await window.crypto.subtle.unwrapKey(
            "raw",
            wrappedKey,
            wrappingKey,
            { name: "AES-GCM", iv: iv },
            { name: "AES-GCM", length: 256 },
            true,
            ["encrypt", "decrypt"]
        );
    }
};

// --- App Logic ---

async function initApp() {
    try {
        db = await idb.open();

        // Check if system is initialized
        const saltEntry = await idb.get(SYS_STORE, 'salt');

        if (!saltEntry) {
            // New Setup
            showSetupUI();
        } else {
            // Login
            showLoginUI();
        }

        setupEventListeners();

    } catch (err) {
        console.error("Initialization failed", err);
        alert("アプリの初期化に失敗しました。IndexedDBが使用可能か確認してください。");
    }
}

function showSetupUI() {
    document.getElementById('loginTitle').textContent = "🔐 初期設定";
    document.getElementById('loginMessage').textContent = "新しいパスワードを設定してください。このパスワードはファイルを保護するために使用されます。";
    document.getElementById('loginButton').textContent = "設定して開始";
    document.getElementById('loginOverlay').style.display = 'flex';

    document.getElementById('loginButton').onclick = handleSetup;
}

function showLoginUI() {
    document.getElementById('loginTitle').textContent = "🔐 ログイン";
    document.getElementById('loginMessage').textContent = "パスワードを入力してロックを解除してください。";
    document.getElementById('loginButton').textContent = "ログイン";
    document.getElementById('loginOverlay').style.display = 'flex';

    document.getElementById('loginButton').onclick = handleLogin;
}

async function handleSetup() {
    const password = document.getElementById('passwordInput').value;
    if (!password) {
        showToast("パスワードを入力してください");
        return;
    }

    setLoading(true);

    try {
        // 1. Generate Salt
        const salt = cryptoUtils.generateSalt();

        // 2. Generate Master Key
        const newMasterKey = await cryptoUtils.generateMasterKey();

        // 3. Derive Wrapper Key
        const wrapperKey = await cryptoUtils.deriveWrapperKey(password, salt);

        // 4. Wrap Master Key
        const { wrapped, iv } = await cryptoUtils.wrapKey(newMasterKey, wrapperKey);

        // 5. Store in DB
        await idb.put(SYS_STORE, { key: 'salt', value: salt });
        await idb.put(SYS_STORE, { key: 'masterKey', value: wrapped, iv: iv });

        // 6. Set memory and enter
        masterKey = newMasterKey;
        enterApp();

    } catch (e) {
        console.error(e);
        showToast("設定に失敗しました: " + e.message);
    } finally {
        setLoading(false);
    }
}

async function handleLogin() {
    const password = document.getElementById('passwordInput').value;
    if (!password) {
        showToast("パスワードを入力してください");
        return;
    }

    setLoading(true);

    try {
        // 1. Get Salt and Wrapped Key
        const saltEntry = await idb.get(SYS_STORE, 'salt');
        const keyEntry = await idb.get(SYS_STORE, 'masterKey');

        if (!saltEntry || !keyEntry) {
            throw new Error("システムデータが破損しています");
        }

        // 2. Derive Wrapper Key
        const wrapperKey = await cryptoUtils.deriveWrapperKey(password, saltEntry.value);

        // 3. Unwrap Master Key
        masterKey = await cryptoUtils.unwrapKey(keyEntry.value, wrapperKey, keyEntry.iv);

        // Success
        enterApp();

    } catch (e) {
        console.error(e);
        showToast("ログイン失敗: パスワードが間違っているか、データが破損しています");
    } finally {
        setLoading(false);
    }
}

function enterApp() {
    document.getElementById('loginOverlay').style.display = 'none';
    document.querySelector('.main-content').style.display = 'block';
    document.getElementById('passwordInput').value = '';
    loadFileList();
    showToast("🔓 ログインしました");
}

function handleLogout() {
    masterKey = null;
    document.querySelector('.main-content').style.display = 'none';
    showLoginUI();
    showToast("🔒 ログアウトしました");
}

// --- File Operations ---

async function loadFileList() {
    const listContainer = document.getElementById('fileGrid');
    listContainer.innerHTML = '<p>読み込み中...</p>';

    try {
        const files = await idb.getAll(FILE_STORE);

        // Sort by timestamp desc
        files.sort((a, b) => b.timestamp - a.timestamp);

        listContainer.innerHTML = '';

        if (files.length === 0) {
            listContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #888;">ファイルがありません。ドラッグ＆ドロップしてアップロードしてください。</p>';
            return;
        }

        files.forEach(file => {
            const card = document.createElement('div');
            card.className = 'file-card';

            // Format size
            const sizeStr = formatSize(file.size);
            const dateStr = new Date(file.timestamp).toLocaleString();

            card.innerHTML = `
                <div class="file-info">
                    <span class="file-name">${escapeHtml(file.name)} ${file.version > 1 ? `(v${file.version})` : ''}</span>
                    <div class="file-meta">
                        サイズ: ${sizeStr}<br>
                        日付: ${dateStr}
                    </div>
                </div>
                <div class="file-actions">
                    <button class="btn-sm btn-preview" onclick="previewFile(${file.id})">👁️</button>
                    <button class="btn-sm btn-download" onclick="exportFile(${file.id})">📥</button>
                    <button class="btn-sm btn-delete" onclick="deleteFile(${file.id})">🗑️</button>
                </div>
            `;
            listContainer.appendChild(card);
        });

    } catch (e) {
        console.error(e);
        listContainer.innerHTML = '<p>ファイルリストの読み込みに失敗しました</p>';
    }
}

async function handleFileDrop(e) {
    e.preventDefault();
    document.getElementById('dropZone').classList.remove('dragover');

    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    // Process files sequentially to avoid memory spikes
    for (let i = 0; i < files.length; i++) {
        await processAndSaveFile(files[i]);
    }

    loadFileList();
}

async function processAndSaveFile(file) {
    showToast(`処理中: ${file.name}...`);
    setProgressBar(0);
    document.querySelector('.progress-container').style.display = 'block';

    try {
        // 1. Check for versions
        const existingFiles = await idb.getFilesByName(file.name);
        let version = 1;
        if (existingFiles.length > 0) {
            const maxVer = Math.max(...existingFiles.map(f => f.version));
            version = maxVer + 1;
        }

        setProgressBar(20);

        // 2. Read File
        const arrayBuffer = await readFileAsArrayBuffer(file);
        setProgressBar(50);

        // 3. Encrypt
        if (!masterKey) throw new Error("認証キーがありません");
        const { encrypted, iv } = await cryptoUtils.encryptData(arrayBuffer, masterKey);
        setProgressBar(80);

        // 4. Save to DB
        const record = {
            name: file.name,
            type: file.type,
            size: file.size,
            data: encrypted, // Encrypted ArrayBuffer
            iv: iv,
            version: version,
            timestamp: Date.now()
        };

        await idb.put(FILE_STORE, record);
        setProgressBar(100);
        showToast(`✅ 保存完了: ${file.name} (v${version})`);

    } catch (e) {
        console.error(e);
        showToast(`❌ エラー: ${file.name} - ${e.message}`);
    } finally {
        setTimeout(() => {
            document.querySelector('.progress-container').style.display = 'none';
        }, 1000);
    }
}

function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(file);
    });
}

async function previewFile(id) {
    try {
        const fileRecord = await idb.get(FILE_STORE, id);
        if (!fileRecord) throw new Error("ファイルが見つかりません");

        showToast("復号化中...");

        const decryptedBuffer = await cryptoUtils.decryptData(fileRecord.data, masterKey, fileRecord.iv);
        const blob = new Blob([decryptedBuffer], { type: fileRecord.type });
        const url = URL.createObjectURL(blob);

        const modal = document.getElementById('previewModal');
        const content = document.getElementById('previewContent');
        const title = document.getElementById('modalTitle');

        title.textContent = fileRecord.name;
        content.innerHTML = '';

        if (fileRecord.type.startsWith('image/')) {
            const img = document.createElement('img');
            img.src = url;
            content.appendChild(img);
        } else if (fileRecord.type.startsWith('video/')) {
             const video = document.createElement('video');
            video.src = url;
            video.controls = true;
            content.appendChild(video);
        } else if (fileRecord.type.startsWith('text/') || fileRecord.type === 'application/json' || fileRecord.type === 'application/javascript') {
            const text = await blob.text();
            const pre = document.createElement('pre');
            pre.textContent = text;
            content.appendChild(pre);
        } else {
            content.innerHTML = `<p>この形式はプレビューできません。<br><a href="${url}" download="${fileRecord.name}" style="color: #4da3ff;">ここをクリックしてダウンロード</a></p>`;
        }

        modal.style.display = 'flex';

    } catch (e) {
        console.error(e);
        showToast(`プレビューエラー: ${e.message}`);
    }
}

async function exportFile(id) {
    try {
        const fileRecord = await idb.get(FILE_STORE, id);
        if (!fileRecord) throw new Error("ファイルが見つかりません");

        // Decrypt for export
        const decryptedBuffer = await cryptoUtils.decryptData(fileRecord.data, masterKey, fileRecord.iv);
        const blob = new Blob([decryptedBuffer], { type: fileRecord.type });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileRecord.name; // Browser handles uniqueness if saved to same folder usually
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

    } catch (e) {
        console.error(e);
        showToast(`エクスポートエラー: ${e.message}`);
    }
}

async function deleteFile(id) {
    if (!confirm("本当に削除しますか？")) return;

    try {
        await idb.delete(FILE_STORE, id);
        loadFileList();
        showToast("削除しました");
    } catch (e) {
        showToast(`削除エラー: ${e.message}`);
    }
}

// --- UI Helpers ---

function setupEventListeners() {
    const dropZone = document.getElementById('dropZone');

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', handleFileDrop);

    // File Input fallback
    dropZone.addEventListener('click', () => {
        document.getElementById('fileInput').click();
    });

    document.getElementById('fileInput').addEventListener('change', async (e) => {
        const files = e.target.files;
        if (files.length === 0) return;
        for (let i = 0; i < files.length; i++) {
            await processAndSaveFile(files[i]);
        }
        loadFileList();
        e.target.value = ''; // Reset
    });

    // Close Modal
    document.querySelector('.close-modal').onclick = () => {
        document.getElementById('previewModal').style.display = 'none';
        document.getElementById('previewContent').innerHTML = ''; // Clear memory/playing video
    };

    window.onclick = (e) => {
        if (e.target == document.getElementById('previewModal')) {
            document.getElementById('previewModal').style.display = 'none';
            document.getElementById('previewContent').innerHTML = '';
        }
    };
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'show';
    setTimeout(() => { toast.className = toast.className.replace('show', ''); }, 3000);
}

function setLoading(isLoading) {
    const btn = document.getElementById('loginButton');
    if (isLoading) {
        btn.textContent = "処理中...";
        btn.disabled = true;
    } else {
        btn.textContent = "送信"; // Or original text, but simplistic here
        btn.disabled = false;
    }
}

function formatSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Start
document.addEventListener('DOMContentLoaded', initApp);
