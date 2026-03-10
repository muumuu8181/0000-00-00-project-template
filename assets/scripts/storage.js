
class StorageService {
    constructor() {
        this.NOTES_KEY = 'secure_notes_data';
        this.encryptionKey = null;
    }

    init(key) {
        if (!key) throw new Error("Encryption key is required");
        this.encryptionKey = key;
    }

    isReady() {
        return !!this.encryptionKey;
    }

    // Encrypt helper
    _encrypt(data) {
        if (!this.encryptionKey) throw new Error("Storage not initialized with key");
        const jsonString = JSON.stringify(data);
        return CryptoJS.AES.encrypt(jsonString, this.encryptionKey).toString();
    }

    // Decrypt helper
    _decrypt(ciphertext) {
        if (!this.encryptionKey) throw new Error("Storage not initialized with key");
        try {
            const bytes = CryptoJS.AES.decrypt(ciphertext, this.encryptionKey);
            const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
            if (!decryptedString) return null; // Wrong key or empty
            return JSON.parse(decryptedString);
        } catch (e) {
            console.error("Decryption failed", e);
            return null;
        }
    }

    // Get all notes
    getNotes() {
        if (!this.isReady()) return [];
        const rawData = localStorage.getItem(this.NOTES_KEY);
        if (!rawData) return [];

        const decrypted = this._decrypt(rawData);
        return decrypted || [];
    }

    // Save a note (Create or Update)
    saveNote(note) {
        const notes = this.getNotes();
        let savedNote;

        if (!note.id) {
            // New Note
            savedNote = {
                ...note,
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            notes.push(savedNote);
        } else {
            // Update Note
            const index = notes.findIndex(n => n.id === note.id);
            if (index !== -1) {
                savedNote = {
                    ...notes[index],
                    ...note,
                    updatedAt: Date.now()
                };
                notes[index] = savedNote;
            } else {
                // ID provided but not found - treat as error or new?
                // Let's treat as error for safety
                console.error("Note not found for update:", note.id);
                return false;
            }
        }

        // Sort by updated desc
        notes.sort((a, b) => b.updatedAt - a.updatedAt);

        // Encrypt entire array
        const encryptedData = this._encrypt(notes);
        localStorage.setItem(this.NOTES_KEY, encryptedData);

        return savedNote;
    }

    deleteNote(id) {
        let notes = this.getNotes();
        const initialLength = notes.length;
        notes = notes.filter(n => n.id !== id);

        if (notes.length !== initialLength) {
            const encryptedData = this._encrypt(notes);
            localStorage.setItem(this.NOTES_KEY, encryptedData);
            return true;
        }
        return false;
    }

    // Export Decrypted Data
    exportData() {
        return JSON.stringify(this.getNotes(), null, 2);
    }

    // Import Data
    importData(jsonString) {
        try {
            const importedNotes = JSON.parse(jsonString);
            if (!Array.isArray(importedNotes)) throw new Error("Invalid format");

            const currentNotes = this.getNotes();
            const noteMap = new Map();

            // Map existing notes
            currentNotes.forEach(n => noteMap.set(n.id, n));

            // Merge imported notes
            importedNotes.forEach(n => {
                if (n.title || n.content) {
                    // If ID exists and matches, overwrite. If ID missing, create new.
                    if (!n.id) n.id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
                    if (!n.createdAt) n.createdAt = Date.now();
                    n.updatedAt = Date.now(); // Mark as updated now
                    noteMap.set(n.id, n);
                }
            });

            const mergedNotes = Array.from(noteMap.values());
            mergedNotes.sort((a, b) => b.updatedAt - a.updatedAt);

            const encryptedData = this._encrypt(mergedNotes);
            localStorage.setItem(this.NOTES_KEY, encryptedData);
            return true;
        } catch (e) {
            console.error("Import failed", e);
            return false;
        }
    }
}

window.storageService = new StorageService();
