import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

export const useWallet = (privateKey: string | null) => {
  const [balance, setBalance] = useState<string>('0');
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wallet, setWallet] = useState<ethers.Wallet | null>(null);
  const [provider, setProvider] = useState<ethers.Provider | null>(null);

  useEffect(() => {
    // using sepolia testnet
    const _provider = ethers.getDefaultProvider('sepolia');
    setProvider(_provider);
  }, []);

  const fetchBalance = useCallback(async (currentWallet: ethers.Wallet, currentProvider: ethers.Provider) => {
    setLoading(true);
    try {
      const bal = await currentProvider.getBalance(currentWallet.address);
      setBalance(ethers.formatEther(bal));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch balance");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (privateKey && provider) {
      try {
        const _wallet = new ethers.Wallet(privateKey, provider);
        setWallet(_wallet);
        setAddress(_wallet.address);
        fetchBalance(_wallet, provider);
      } catch (err) {
        console.error(err);
        setError("Invalid Private Key");
      }
    } else {
        setWallet(null);
        setAddress(null);
        setBalance('0');
    }
  }, [privateKey, provider, fetchBalance]);

  const refreshBalance = () => {
      if (wallet && provider) fetchBalance(wallet, provider);
  }

  const sendTransaction = async (to: string, amount: string) => {
    if (!wallet) throw new Error("Wallet not initialized");
    setLoading(true);
    setError(null);
    try {
      const tx = await wallet.sendTransaction({
        to,
        value: ethers.parseEther(amount)
      });
      const receipt = await tx.wait();
      refreshBalance();
      return receipt;
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Transaction failed");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    address,
    balance,
    loading,
    error,
    refreshBalance,
    sendTransaction
  };
};
