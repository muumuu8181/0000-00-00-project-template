import React from 'react';
import { useBluetooth } from '../hooks/useBluetooth';

const DeviceConnect = () => {
  const { device, isConnected, heartRate, error, connect, disconnect } = useBluetooth();

  return (
    <div className="card">
        <h2 style={{marginTop: 0}}>Device Connection</h2>

        {error && <div style={{ color: 'red', marginBottom: '10px', padding: '10px', background: '#ffe6e6', borderRadius: '4px' }}>{error}</div>}

        {!isConnected ? (
            <button className="btn" onClick={connect} style={{ width: '100%', padding: '15px', background: '#0d6efd', fontSize: '16px' }}>
                Connect Heart Rate Monitor (BLE)
            </button>
        ) : (
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'green', fontWeight: 'bold' }}>Connected to {device?.name}</p>
                <div style={{ fontSize: '48px', fontWeight: 'bold', margin: '20px 0', color: '#dc3545' }}>
                    {heartRate !== null ? heartRate : '--'} <span style={{ fontSize: '16px', color: '#666' }}>BPM</span>
                </div>
                <button className="btn" onClick={disconnect} style={{ background: '#dc3545' }}>Disconnect</button>
            </div>
        )}

        <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
            <p>Note: This requires a Bluetooth Low Energy (BLE) device that supports the standard Heart Rate Service.</p>
        </div>
    </div>
  );
};

export default DeviceConnect;