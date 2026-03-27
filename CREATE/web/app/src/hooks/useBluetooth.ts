import { useState, useCallback, useEffect } from 'react';

export const useBluetooth = () => {
  const [device, setDevice] = useState<BluetoothDevice | null>(null);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const handleHeartRateChanged = (event: Event) => {
    const characteristic = event.target as BluetoothRemoteGATTCharacteristic;
    const value = characteristic.value;
    if (value) {
        const flags = value.getUint8(0);
        let rate = 0;
        // Check if Heart Rate Value Format is 16-bit (bit 0 is 1)
        if (flags & 0x01) {
            rate = value.getUint16(1, true); // Little Endian
        } else {
            rate = value.getUint8(1);
        }
        setHeartRate(rate);
    }
  };

  const connect = useCallback(async () => {
    setError(null);
    try {
      if (!navigator.bluetooth) {
          throw new Error("Web Bluetooth API is not available.");
      }

      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }]
      });

      setDevice(device);

      if (!device.gatt) {
          throw new Error("Device GATT server not found.");
      }

      const server = await device.gatt.connect();
      setIsConnected(true);

      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');

      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', handleHeartRateChanged);

      device.addEventListener('gattserverdisconnected', () => {
          setIsConnected(false);
          setHeartRate(null);
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setIsConnected(false);
    }
  }, []);

  const disconnect = useCallback(() => {
      if (device && device.gatt && device.gatt.connected) {
          device.gatt.disconnect();
          setIsConnected(false);
          setHeartRate(null);
      }
  }, [device]);

  return { device, isConnected, heartRate, error, connect, disconnect };
};
