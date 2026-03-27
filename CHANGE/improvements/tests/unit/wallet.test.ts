// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createWallet, encryptWallet, decryptWallet } from '../../../../CREATE/web/app/src/utils/wallet';

describe('Wallet Utils', () => {
  it('should create a wallet with address and private key', () => {
    const wallet = createWallet();
    expect(wallet).toHaveProperty('address');
    expect(wallet).toHaveProperty('privateKey');
    expect(wallet.address).toMatch(/^0x[a-fA-F0-9]{40}$/);
    expect(wallet.privateKey).toMatch(/^0x[a-fA-F0-9]{64}$/);
  });

  it('should encrypt and decrypt a private key correctly', () => {
    const wallet = createWallet();
    const password = 'mySecretPassword123';

    const encrypted = encryptWallet(wallet.privateKey, password);
    expect(encrypted).not.toBe(wallet.privateKey);

    const decrypted = decryptWallet(encrypted, password);
    expect(decrypted).toBe(wallet.privateKey);
  });

  it('should throw error when decrypting with wrong password', () => {
    const wallet = createWallet();
    const password = 'correctPassword';
    const wrongPassword = 'wrongPassword';

    const encrypted = encryptWallet(wallet.privateKey, password);

    expect(() => decryptWallet(encrypted, wrongPassword)).toThrow();
  });
});
