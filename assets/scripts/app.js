
class App {
    constructor() {
        this.currentNoteId = null;
        this.allNotes = [];
        this.filterCategory = 'all';
        this.searchQuery = '';

        // DOM Elements
        this.views = {
            auth: document.getElementById('auth-view'),
            dashboard: document.getElementById('dashboard-view')
        };

        this.forms = {
            login: document.getElementById('login-form'),
            register: document.getElementById('register-form')
        };

        this.editor = {
            container: document.getElementById('editor-container'),
            emptyState: document.getElementById('empty-state'),
            title: document.getElementById('note-title'),
            content: document.getElementById('note-content'),
            category: document.getElementById('note-category'),
            tags: document.getElementById('note-tags'),
            saveStatus: document.getElementById('save-status'),
            deleteBtn: document.getElementById('delete-note-btn')
        };

        this.list = {
            container: document.getElementById('notes-list'),
            title: document.getElementById('list-title'),
            count: document.getElementById('notes-count')
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkTheme();

        // Check if user was previously logged in (token exists)
        // However, we always require login to decrypt data
        const user = window.authService.getCurrentUser();
        if (user) {
            document.getElementById('login-username').value = user.username;
        }
    }

    setupEventListeners() {
        // Auth Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

                e.target.classList.add('active');
                const targetId = e.target.dataset.target;
                document.getElementById(targetId).classList.add('active');
            });
        });

        // Login Submit
        this.forms.login.addEventListener('submit', (e) => this.handleLogin(e));

        // Register Submit
        this.forms.register.addEventListener('submit', (e) => this.handleRegister(e));

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => this.handleLogout());

        // Theme Toggle
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());

        // Navigation (Categories)
        document.getElementById('category-filter').addEventListener('click', (e) => {
            if (e.target.tagName === 'LI' || e.target.closest('li')) {
                const li = e.target.tagName === 'LI' ? e.target : e.target.closest('li');
                this.filterCategory = li.dataset.category;

                // Update active state
                document.querySelectorAll('#category-filter li').forEach(el => el.classList.remove('active'));
                li.classList.add('active');

                this.renderNotesList();
            }
        });

        // Search
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderNotesList();
        });

        // New Note
        document.getElementById('new-note-btn').addEventListener('click', () => this.createNewNote());

        // Editor Auto-save (Debounced)
        let timeout = null;
        const autoSave = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => this.saveCurrentNote(), 1000);
            this.editor.saveStatus.textContent = "Saving...";
        };

        this.editor.title.addEventListener('input', autoSave);
        this.editor.content.addEventListener('input', autoSave);
        this.editor.category.addEventListener('change', autoSave);
        this.editor.tags.addEventListener('input', autoSave);

        // Delete Note
        this.editor.deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this note?')) {
                window.storageService.deleteNote(this.currentNoteId);
                this.currentNoteId = null;
                this.loadNotes();
                this.showEditor(false);
            }
        });

        // Note List Click
        this.list.container.addEventListener('click', (e) => {
            const item = e.target.closest('.note-item');
            if (item) {
                this.openNote(item.dataset.id);
            }
        });

        // Export/Import
        document.getElementById('export-btn').addEventListener('click', () => this.handleExport());
        document.getElementById('import-btn').addEventListener('click', () => document.getElementById('import-file').click());
        document.getElementById('import-file').addEventListener('change', (e) => this.handleImport(e));

        // Mobile Sidebar Toggle (optional)
        // ...
    }

    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        const errorMsg = document.getElementById('login-error');

        try {
            const session = window.authService.login(username, password);

            // Initialize Storage with Key
            window.storageService.init(session.encryptionKey);

            // UI Updates
            document.getElementById('user-display').textContent = session.username;
            this.showView('dashboard');
            this.loadNotes();

            errorMsg.textContent = '';
        } catch (err) {
            errorMsg.textContent = err.message;
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        const errorMsg = document.getElementById('register-error');

        if (password !== confirm) {
            errorMsg.textContent = "Passwords do not match";
            return;
        }

        try {
            window.authService.register(username, password);
            alert("Registration successful! Please login.");

            // Switch to login tab
            document.querySelector('.tab-btn[data-target="login-form"]').click();
            document.getElementById('login-username').value = username;

            errorMsg.textContent = '';
            e.target.reset();
        } catch (err) {
            errorMsg.textContent = err.message;
        }
    }

    handleLogout() {
        window.authService.logout();
        this.showView('auth');
        this.editor.title.value = '';
        this.editor.content.value = '';
        this.currentNoteId = null;
    }

    showView(viewName) {
        Object.values(this.views).forEach(el => el.classList.add('hidden'));
        this.views[viewName].classList.remove('hidden');
    }

    loadNotes() {
        this.allNotes = window.storageService.getNotes();
        this.renderNotesList();
    }

    renderNotesList() {
        let filtered = this.allNotes;

        // Category Filter
        if (this.filterCategory !== 'all') {
            filtered = filtered.filter(n => n.category === this.filterCategory);
        }

        // Search Filter
        if (this.searchQuery) {
            filtered = filtered.filter(n =>
                (n.title && n.title.toLowerCase().includes(this.searchQuery)) ||
                (n.content && n.content.toLowerCase().includes(this.searchQuery)) ||
                (n.tags && n.tags.toLowerCase().includes(this.searchQuery))
            );
        }

        this.list.container.innerHTML = '';
        this.list.count.textContent = `${filtered.length} notes`;
        this.list.title.textContent = this.filterCategory === 'all' ? 'All Notes' : this.filterCategory;

        filtered.forEach(note => {
            const date = new Date(note.updatedAt).toLocaleDateString();
            const div = document.createElement('div');
            div.className = `note-item ${this.currentNoteId === note.id ? 'active' : ''}`;
            div.dataset.id = note.id;
            div.innerHTML = `
                <h4>${note.title || 'Untitled Note'}</h4>
                <div class="note-preview">${this.stripHtml(note.content).substring(0, 50) || 'No content'}...</div>
                <div class="note-meta">
                    <span>${date}</span>
                    <span class="note-tag">${note.category || 'Uncategorized'}</span>
                </div>
            `;
            this.list.container.appendChild(div);
        });
    }

    stripHtml(html) {
        if (!html) return '';
        const tmp = document.createElement("DIV");
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || "";
    }

    createNewNote() {
        this.currentNoteId = null;
        this.showEditor(true);
        this.editor.title.value = '';
        this.editor.content.value = '';
        this.editor.category.value = 'Personal';
        this.editor.tags.value = '';
        this.editor.saveStatus.textContent = 'New Note';

        // Focus title
        this.editor.title.focus();
    }

    openNote(id) {
        const note = this.allNotes.find(n => n.id === id);
        if (note) {
            this.currentNoteId = note.id;
            this.showEditor(true);
            this.editor.title.value = note.title || '';
            this.editor.content.value = note.content || '';
            this.editor.category.value = note.category || 'Personal';
            this.editor.tags.value = note.tags || '';
            this.editor.saveStatus.textContent = 'Saved';

            // Highlight in list
            this.renderNotesList();
        }
    }

    saveCurrentNote() {
        // If empty, don't save? Or allow empty?
        // Let's allow empty title but ensure it exists.

        const noteData = {
            id: this.currentNoteId, // undefined if new
            title: this.editor.title.value,
            content: this.editor.content.value,
            category: this.editor.category.value,
            tags: this.editor.tags.value
        };

        const savedNote = window.storageService.saveNote(noteData);
        if (savedNote) {
            this.currentNoteId = savedNote.id;
            this.editor.saveStatus.textContent = "Saved";
            this.loadNotes(); // Refresh list to show updates/sorting
        }
    }

    showEditor(show) {
        if (show) {
            this.editor.container.classList.remove('hidden');
            this.editor.emptyState.classList.add('hidden');
        } else {
            this.editor.container.classList.add('hidden');
            this.editor.emptyState.classList.remove('hidden');
        }
    }

    checkTheme() {
        const isDark = localStorage.getItem('dark-mode') === 'true';
        if (isDark) {
            document.body.classList.add('dark-mode');
        }
    }

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('dark-mode', isDark);
    }

    handleExport() {
        const data = window.storageService.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `secure_notes_export_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    handleImport(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const success = window.storageService.importData(event.target.result);
            if (success) {
                alert('Notes imported successfully!');
                this.loadNotes();
            } else {
                alert('Failed to import notes. Check file format.');
            }
        };
        reader.readAsText(file);
        e.target.value = ''; // Reset input
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
