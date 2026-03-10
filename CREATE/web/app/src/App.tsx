import React, { useState, useCallback } from 'react';
import BarcodeScanner from './components/BarcodeScanner';
import HistoryList from './components/HistoryList';
import { addScan } from './utils/db';
import { getProductName } from './utils/products';

const App: React.FC = () => {
  const [lastScan, setLastScan] = useState<{ code: string; name?: string; timestamp: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleDetected = useCallback(async (code: string, format: string) => {
    const now = Date.now();
    // Simple debounce: Ignore scan if same code within 2 seconds
    if (lastScan && lastScan.code === code && (now - lastScan.timestamp < 2000)) {
        return;
    }

    const productName = getProductName(code);

    await addScan({
      code,
      format,
      timestamp: now,
      productName
    });

    setLastScan({ code, name: productName, timestamp: now });
    setMessage(`✅ Scanned: ${code} ${productName ? `\n📦 ${productName}` : ''}`);

    // Dispatch event for HistoryList
    window.dispatchEvent(new Event('scan-added'));

    playBeep();

    // Clear message after 3 seconds
    setTimeout(() => setMessage(null), 3000);
  }, [lastScan]);

  const playBeep = () => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 1500;
            osc.type = 'sine';
            gain.gain.value = 0.1;
            osc.start();
            gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
            setTimeout(() => {
                osc.stop();
                ctx.close();
            }, 100);
        }
      } catch (e) {
          console.error('Audio play failed', e);
      }
  };

  return (
    <div className="section-panel panel-L">
      <div className="app-header" style={{ marginBottom: '20px', borderBottom: '2px solid #007bff', paddingBottom: '10px' }}>
        <h1 className="app-title" style={{ margin: 0 }}>📱 バーコードスキャナ</h1>
        <p className="app-subtitle" style={{ margin: 0, color: '#666' }}>QuaggaJS + React + IndexedDB</p>
      </div>

      {message && (
        <div style={{
            background: '#d4edda',
            color: '#155724',
            padding: '15px',
            marginBottom: '20px',
            borderRadius: '5px',
            border: '1px solid #c3e6cb',
            textAlign: 'center',
            fontSize: '1.2em',
            fontWeight: 'bold',
            whiteSpace: 'pre-line'
        }}>
          {message}
        </div>
      )}

      <BarcodeScanner onDetected={handleDetected} />

      <div style={{ margin: '20px 0' }}></div>

      <HistoryList />
    </div>
  );
};

export default App;
