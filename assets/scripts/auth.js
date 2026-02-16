
class AuthService {
    constructor() {
        this.USERS_KEY = 'secure_notes_users';
        this.TOKEN_KEY = 'secure_notes_token';
        this.currentUser = null;
    }

    // Helper: Get users from storage
    _getUsers() {
        const users = localStorage.getItem(this.USERS_KEY);
        return users ? JSON.parse(users) : {};
    }

    // Helper: Save users to storage
    _saveUsers(users) {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }

    // Hash password (simple hash for demo purposes)
    _hashPassword(password) {
        return CryptoJS.SHA256(password).toString();
    }

    // Generate Mock JWT
    _generateToken(username) {
        const header = { alg: "HS256", typ: "JWT" };
        const payload = {
            sub: username,
            iat: Date.now(),
            exp: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
        };

        const base64Header = btoa(JSON.stringify(header));
        const base64Payload = btoa(JSON.stringify(payload));
        const signature = "mock_signature_" + Math.random().toString(36).substring(7); // In real app, this is signed with server secret

        return `${base64Header}.${base64Payload}.${signature}`;
    }

    register(username, password) {
        const users = this._getUsers();

        if (users[username]) {
            throw new Error('Username already exists');
        }

        const passwordHash = this._hashPassword(password);

        users[username] = {
            username: username,
            passwordHash: passwordHash,
            created: Date.now()
        };

        this._saveUsers(users);
        return { success: true, message: 'Registration successful' };
    }

    login(username, password) {
        const users = this._getUsers();
        const user = users[username];

        if (!user) {
            throw new Error('User not found');
        }

        const inputHash = this._hashPassword(password);
        if (inputHash !== user.passwordHash) {
            throw new Error('Invalid password');
        }

        // Generate Token
        const token = this._generateToken(username);
        localStorage.setItem(this.TOKEN_KEY, token);

        // Return session info including the encryption key (the password itself or derived)
        // Ideally, we'd use PBKDF2 to derive a key, but for this demo, using the password as the seed for AES is sufficient
        return {
            username: username,
            token: token,
            encryptionKey: password
        };
    }

    logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        this.currentUser = null;
    }

    isAuthenticated() {
        const token = localStorage.getItem(this.TOKEN_KEY);
        if (!token) return false;

        try {
            const [header, payload, sig] = token.split('.');
            const decodedPayload = JSON.parse(atob(payload));

            if (Date.now() > decodedPayload.exp) {
                this.logout();
                return false;
            }

            return {
                username: decodedPayload.sub
            };
        } catch (e) {
            this.logout();
            return false;
        }
    }

    getCurrentUser() {
        return this.isAuthenticated();
    }
}

// Export instance
window.authService = new AuthService();
