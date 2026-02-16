
import { describe, it, expect } from 'vitest';
import { generateRandomPassword, base32Encode, base32Decode, encryptData, decryptData } from '../../../../CREATE/web/password-manager/src/utils/crypto';

describe('Crypto Utils', () => {
    it('generateRandomPassword generates correct length', () => {
        const pwd = generateRandomPassword({ length: 12, uppercase: true, lowercase: true, numbers: true, symbols: true });
        expect(pwd.length).toBe(12);
    });

    it('base32Encode and base32Decode work correctly', () => {
        const input = new Uint8Array([1, 2, 3, 4, 5]);
        const encoded = base32Encode(input.buffer);
        const decoded = base32Decode(encoded);
        expect(new Uint8Array(decoded)).toEqual(input);
    });

    it('encryptData and decryptData work correctly', async () => {
        const data = "SecretMessage";
        const password = "MasterPassword123";
        const encrypted = await encryptData(data, password);

        expect(encrypted.ciphertext).toBeDefined();
        expect(encrypted.iv).toBeDefined();
        expect(encrypted.salt).toBeDefined();

        const decrypted = await decryptData(encrypted, password);
        expect(decrypted).toBe(data);
    });
});
