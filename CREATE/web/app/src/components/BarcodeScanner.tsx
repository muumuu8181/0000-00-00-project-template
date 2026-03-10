import React, { useEffect, useRef, useState } from 'react';
import Quagga from 'quagga';

interface BarcodeScannerProps {
  onDetected: (code: string, format: string) => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onDetected }) => {
  const scannerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const onDetectedRef = useRef(onDetected);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    if (!scannerRef.current) return;

    let isMounted = true;

    const handleDetected = (result: any) => {
      if (result && result.codeResult && result.codeResult.code) {
        // Debounce or limit could be added here
        onDetectedRef.current(result.codeResult.code, result.codeResult.format);
      }
    };

    Quagga.init(
      {
        inputStream: {
          name: 'Live',
          type: 'LiveStream',
          target: scannerRef.current,
          constraints: {
            facingMode: 'environment',
            width: { min: 640 },
            height: { min: 480 },
            aspectRatio: { min: 1, max: 2 }
          },
        },
        locator: {
            patchSize: "medium",
            halfSample: true
        },
        numOfWorkers: 2,
        decoder: {
          readers: [
            'ean_reader',
            'ean_8_reader',
            'code_128_reader',
            'upc_reader',
            'upc_e_reader',
            'code_39_reader',
            'codabar_reader'
          ],
        },
        locate: true,
      },
      (err: any) => {
        if (!isMounted) return;
        if (err) {
          console.error(err);
          setError(`Failed to initialize camera: ${err}`);
          return;
        }
        Quagga.start();
        Quagga.onDetected(handleDetected);
      }
    );

    return () => {
      isMounted = false;
      Quagga.offDetected(handleDetected);
      Quagga.stop();
    };
  }, []); // Only init once on mount

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = (event) => {
        if (event.target?.result) {
            Quagga.decodeSingle({
                src: event.target.result as string,
                numOfWorkers: 0,
                inputStream: {
                    size: 800
                },
                decoder: {
                    readers: [
                        'ean_reader',
                        'ean_8_reader',
                        'code_128_reader',
                        'upc_reader',
                        'upc_e_reader',
                        'code_39_reader',
                        'codabar_reader'
                    ]
                },
            }, (result: any) => {
                if(result && result.codeResult) {
                    onDetectedRef.current(result.codeResult.code, result.codeResult.format);
                } else {
                    alert("Barcode not detected in image.");
                }
            });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="section-panel panel-M">
        <h3 style={{marginTop: 0}}>📷 スキャナー (Scanner)</h3>
        {error ? (
            <div style={{ color: 'red', padding: '10px', background: '#ffebee', borderRadius: '4px' }}>
                {error}
                <br/>
                <small>Check camera permissions or use https.</small>
            </div>
        ) : (
            <div
                ref={scannerRef}
                className="viewport"
                style={{
                    width: '100%',
                    height: '300px',
                    overflow: 'hidden',
                    position: 'relative',
                    background: '#000',
                    borderRadius: '8px'
                }}
            >
                {/* Quagga injects video/canvas here */}
            </div>
        )}

        <div style={{ marginTop: '15px', padding: '10px', background: '#f5f5f5', borderRadius: '4px' }}>
            <label style={{display: 'block', marginBottom: '5px', fontWeight: 'bold'}}>📁 画像からスキャン (Scan from File):</label>
            <input type="file" accept="image/*" onChange={handleFileUpload} style={{width: '100%'}} />
        </div>
    </div>
  );
};

export default BarcodeScanner;
