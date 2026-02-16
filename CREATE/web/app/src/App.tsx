import React, { useState } from 'react';
import { MapContainer, TileLayer, LayersControl, ScaleControl, Marker, Popup, useMapEvents } from 'react-leaflet';
import RoutingMachine from './components/RoutingMachine';
import './App.css';

const { BaseLayer } = LayersControl;

interface MarkerData {
  id: number;
  lat: number;
  lng: number;
  desc?: string;
}

const LocationMarker: React.FC<{ onAddMarker: (lat: number, lng: number) => void }> = ({ onAddMarker }) => {
  useMapEvents({
    click(e) {
      onAddMarker(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const App: React.FC = () => {
  const position: [number, number] = [35.6895, 139.6917]; // Tokyo
  const [markers, setMarkers] = useState<MarkerData[]>([]);
  const [showRouting, setShowRouting] = useState(false);

  const addMarker = (lat: number, lng: number) => {
    const newMarker: MarkerData = {
      id: Date.now(),
      lat,
      lng,
      desc: `Marker at ${lat.toFixed(4)}, ${lng.toFixed(4)}`
    };
    setMarkers([...markers, newMarker]);
  };

  return (
    <div className="app-container">
      <button
        style={{position: 'absolute', top: 10, left: 60, zIndex: 1000, padding: '8px 16px', background: 'white', border: '2px solid rgba(0,0,0,0.2)', borderRadius: '4px', cursor: 'pointer'}}
        onClick={() => setShowRouting(!showRouting)}
      >
        {showRouting ? 'Hide Routing' : 'Show Routing'}
      </button>

      <MapContainer center={position} zoom={13} style={{ height: "100vh", width: "100%" }}>
        <LayersControl position="topright">
          <BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </BaseLayer>
          <BaseLayer name="Satellite (Esri)">
            <TileLayer
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </BaseLayer>
        </LayersControl>

        <ScaleControl position="bottomleft" />

        {showRouting && <RoutingMachine />}

        <LocationMarker onAddMarker={addMarker} />

        {markers.map((marker) => (
          <Marker key={marker.id} position={[marker.lat, marker.lng]}>
            <Popup>
              <div>
                <strong>{marker.desc}</strong>
                <div style={{ margin: '8px 0' }}>
                  <a
                    href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${marker.lat},${marker.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#007bff', textDecoration: 'none', borderBottom: '1px solid #007bff' }}
                  >
                    Open in Street View ↗
                  </a>
                </div>
                <button
                  onClick={() => setMarkers(markers.filter(m => m.id !== marker.id))}
                  style={{ background: '#dc3545', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Remove
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default App;