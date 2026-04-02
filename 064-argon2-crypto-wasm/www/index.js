import * as wasm from "argon2-crypto-wasm";

const passwordInput = document.getElementById("password");
const hashBtn = document.getElementById("hash-btn");
const hashOutput = document.getElementById("hash-output");

hashBtn.addEventListener("click", () => {
    const pass = passwordInput.value;
    if (!pass) {
            hashOutput.textContent = "Please enter a password.";
            return;
    }

    hashOutput.textContent = "Hashing...";

    // Use timeout to allow UI to update to "Hashing..." before blocking
    setTimeout(() => {
            try {
            const hash = wasm.hash_password(pass);
            hashOutput.textContent = hash;

            // Pre-fill verify input for convenience
            document.getElementById("verify-hash").value = hash;
            document.getElementById("verify-password").value = pass;
            } catch (e) {
                console.error(e);
                hashOutput.textContent = "Error: " + e;
            }
    }, 50);
});

const verifyHashInput = document.getElementById("verify-hash");
const verifyPasswordInput = document.getElementById("verify-password");
const verifyBtn = document.getElementById("verify-btn");
const verifyOutput = document.getElementById("verify-output");

verifyBtn.addEventListener("click", () => {
    const hash = verifyHashInput.value;
    const pass = verifyPasswordInput.value;

    if (!hash || !pass) {
        verifyOutput.textContent = "Please enter hash and password.";
        return;
    }

    verifyOutput.textContent = "Verifying...";

    setTimeout(() => {
        try {
            const isValid = wasm.verify_password(hash, pass);
            verifyOutput.textContent = isValid ? "✅ Valid" : "❌ Invalid";
            verifyOutput.style.color = isValid ? "green" : "red";
        } catch (e) {
            console.error(e);
            verifyOutput.textContent = "Error: " + e;
        }
    }, 50);
});
