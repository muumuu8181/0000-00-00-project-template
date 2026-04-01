import init, { hash_password, verify_password } from '../pkg/argon2_crypto_wasm.js';

async function run() {
    await init();

    // Hash Logic
    const hashBtn = document.getElementById('hash-btn');
    hashBtn.addEventListener('click', () => {
        const password = document.getElementById('hash-input').value;
        const output = document.getElementById('hash-output');

        if (!password) {
            output.textContent = 'Please enter a password.';
            return;
        }

        try {
            const hash = hash_password(password);
            output.textContent = hash;
            output.className = 'output success';
            // Auto-fill verify
            document.getElementById('verify-hash').value = hash;
        } catch (e) {
            output.textContent = 'Error: ' + e;
            output.className = 'output error';
        }
    });

    // Verify Logic
    const verifyBtn = document.getElementById('verify-btn');
    verifyBtn.addEventListener('click', () => {
        const hash = document.getElementById('verify-hash').value;
        const password = document.getElementById('verify-pass').value;
        const output = document.getElementById('verify-output');

        if (!hash || !password) {
            output.textContent = 'Please enter both hash and password.';
            return;
        }

        try {
            const isValid = verify_password(hash, password);
            if (isValid) {
                output.textContent = 'Valid Password!';
                output.className = 'output success';
            } else {
                output.textContent = 'Invalid Password!';
                output.className = 'output error';
            }
        } catch (e) {
            output.textContent = 'Error: ' + e;
            output.className = 'output error';
        }
    });
}

run();
