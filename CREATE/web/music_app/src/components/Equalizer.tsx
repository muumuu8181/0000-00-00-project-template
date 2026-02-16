import React from 'react';

interface EqualizerProps {
  bands: number[];
  gains: number[];
  onGainChange: (index: number, value: number) => void;
}

const Equalizer: React.FC<EqualizerProps> = ({ bands, gains, onGainChange }) => {
  return (
    <div className="equalizer" style={{ padding: '20px', background: '#2c2c2c', borderRadius: '10px', marginTop: '20px' }}>
      <h3 style={{ marginTop: 0, color: '#00ff80' }}>Equalizer</h3>
      <div style={{ display: 'flex', justifyContent: 'space-between', height: '180px', alignItems: 'flex-end', paddingBottom: '10px' }}>
        {bands.map((freq, index) => (
          <div key={freq} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '20px' }}>
            <div style={{ height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <input
                type="range"
                min="-12"
                max="12"
                step="1"
                value={gains[index]}
                onChange={(e) => onGainChange(index, Number(e.target.value))}
                style={{
                    appearance: 'slider-vertical', // Webkit
                    width: '8px',
                    height: '100%',
                    accentColor: '#00ff80',
                    cursor: 'pointer'
                }}
                // @ts-ignore - orient is not in standard React types but works in Firefox
                orient="vertical"
                />
            </div>
            <span style={{ fontSize: '10px', marginTop: '10px', color: '#aaa', transform: 'rotate(-45deg)', whiteSpace: 'nowrap' }}>
              {freq >= 1000 ? `${freq / 1000}k` : freq}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Equalizer;
