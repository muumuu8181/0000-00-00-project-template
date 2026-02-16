import { ethers } from 'ethers';
import CryptoJS from 'crypto-js';

export const createWallet = () => {
  const wallet = ethers.Wallet.createRandom();
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic?.phrase,
  };
};

export const encryptWallet = (privateKey: string, pin: string): string => {
  return CryptoJS.AES.encrypt(privateKey, pin).toString();
};

export const decryptWallet = (encryptedKey: string, pin: string): string => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedKey, pin);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    if (!originalText) throw new Error("Invalid password");
    return originalText;
  } catch (e) {
    throw new Error("Failed to decrypt wallet. Incorrect password?");
  }
};
