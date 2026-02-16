
import React, { useState, useEffect } from 'react';
import { Setup } from './components/Setup';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import {
  getConfig,
  getAllVaultItems,
  addVaultItem,
  updateVaultItem,
  deleteVaultItem,
  VaultItem
} from './utils/storage';
import { encryptData, decryptData } from './utils/crypto';

function App() {
  const [isSetup, setIsSetup] = useState<boolean | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [masterPassword, setMasterPassword] = useState('');
  const [vault, setVault] = useState<VaultItem[]>([]);
  const [decryptedPasswords, setDecryptedPasswords] = useState<Record<number, string>>({});

  useEffect(() => {
    checkSetup();
  }, []);

  const checkSetup = async () => {
    try {
      const check = await getConfig('auth_check');
      setIsSetup(!!check);
    } catch (e) {
      console.error("Setup check failed", e);
      setIsSetup(false);
    }
  };

  const handleLogin = async (password: string) => {
    setMasterPassword(password);
    setIsAuthenticated(true);
    await loadVault(password);
  };

  const loadVault = async (password: string) => {
    try {
        const items = await getAllVaultItems();
        setVault(items);

        const decrypted: Record<number, string> = {};
        for (const item of items) {
            try {
                if (item.id !== undefined) {
                   decrypted[item.id] = await decryptData(item.encryptedPassword, password);
                }
            } catch (e) {
                console.error(`Failed to decrypt item ${item.id}`, e);
                if (item.id !== undefined) {
                    decrypted[item.id] = 'Error: Decryption Failed';
                }
            }
        }
        setDecryptedPasswords(decrypted);
    } catch (e) {
        console.error("Error loading vault:", e);
    }
  };

  const handleAdd = async (url: string, username: string, pass: string) => {
    const encrypted = await encryptData(pass, masterPassword);
    const newItem: Omit<VaultItem, 'id'> = {
        url,
        username,
        encryptedPassword: encrypted,
        createdAt: Date.now(),
        updatedAt: Date.now()
    };
    await addVaultItem(newItem);
    await loadVault(masterPassword);
  };

  const handleEdit = async (id: number, url: string, username: string, pass: string) => {
    const encrypted = await encryptData(pass, masterPassword);
    const item: VaultItem = {
        id,
        url,
        username,
        encryptedPassword: encrypted,
        createdAt: vault.find(v => v.id === id)?.createdAt || Date.now(),
        updatedAt: Date.now()
    };
    await updateVaultItem(item);
    await loadVault(masterPassword);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('本当に削除しますか？')) {
        await deleteVaultItem(id);
        await loadVault(masterPassword);
    }
  };

  const handleLogout = () => {
      setMasterPassword('');
      setIsAuthenticated(false);
      setVault([]);
      setDecryptedPasswords({});
  };

  if (isSetup === null) return <div>Loading...</div>;

  if (!isSetup) {
    return (
        <div className="container">
            <Setup onComplete={() => checkSetup()} />
        </div>
    );
  }

  if (!isAuthenticated) {
    return (
        <div className="container">
            <Login onLogin={handleLogin} />
        </div>
    );
  }

  return (
    <div className="container">
      <h1>セキュアパスワードマネージャー</h1>
      <Dashboard
        vault={vault}
        decryptedPasswords={decryptedPasswords}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onLogout={handleLogout}
      />
    </div>
  );
}

export default App;
