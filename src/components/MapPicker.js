import React, { useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default icon issue in leaflet/react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

function DraggableMarker({ lat, lng, onPick, markerRef }) {
  const localRef = markerRef || useRef(null);
  useMapEvents({
    dragend() {
      const marker = localRef.current;
      if (marker != null) {
        const pos = marker.getLatLng();
        onPick({ lat: pos.lat, lng: pos.lng });
      }
    }
  });
  return (
    <Marker
      draggable
      position={[lat, lng]}
      eventHandlers={{
        dragend: (e) => {
          const pos = e.target.getLatLng();
          onPick({ lat: pos.lat, lng: pos.lng });
        }
      }}
      ref={localRef}
    />
  );
}

function GpsButton({ onLocate, loading }) {
  return (
    <button
      onClick={onLocate}
      disabled={loading}
      title="Detect current location"
      style={{
        position: 'absolute',
        top: 14,
        right: 14,
        zIndex: 1100,
        border: 'none',
        background: '#fff',
        borderRadius: '50%',
        width: 42,
        height: 42,
        boxShadow: '0 2px 8px #0002',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: loading ? 'wait' : 'pointer',
        outline: 'none',
        padding: 0
      }}
    >
      {loading ? (
        <span className="gps-spin" style={{display:'inline-block',width:22,height:22,border:'3px solid #fc8019',borderRadius:'50%',borderTop:'3px solid #fff',animation:'spin 1s linear infinite'}} />
      ) : (
        // Classic location pin (pointed bottom)
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C7.03 2 3 6.03 3 11c0 4.25 3.4 8.35 8.02 10.93a1.5 1.5 0 0 0 1.96 0C17.6 19.35 21 15.25 21 11c0-4.97-4.03-9-9-9zm0 17.3C8.14 16.09 5 12.6 5 11c0-3.87 3.13-7 7-7s7 3.13 7 7c0 1.6-3.14 5.09-7 8.3z" fill="#fc8019" fillOpacity=".18"/>
          <circle cx="12" cy="11" r="3.2" fill="#fc8019" fillOpacity=".7" stroke="#fc8019" strokeWidth="1.2"/>
        </svg>
      )}
      <style>{'@keyframes spin{100%{transform:rotate(360deg);}}'}</style>
    </button>
  );
}

export default function MapPicker({ lat, lng, onPick, style }) {
  const [loading, setLoading] = useState(false);
  const mapRef = useRef();
  const markerRef = useRef();

  if (!lat || !lng) {
    return (
      <div style={{color:'#fc8019',textAlign:'center',padding:24, minHeight:220}}>
        Location not set. Please enable location or enter manually.<br/>
        <span style={{fontSize:'0.95em',color:'#888'}}>lat: {String(lat)}, lng: {String(lng)}</span>
      </div>
    );
  }

  function handleLocate() {
    if (!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLoading(false);
        const { latitude, longitude } = pos.coords;
        if (mapRef.current) {
          mapRef.current.setView([latitude, longitude], 17, { animate: true });
        }
        // Move marker visually by calling onPick
        onPick({ lat: latitude, lng: longitude });
        // Bounce marker for feedback
        if (markerRef.current && markerRef.current._icon) {
          markerRef.current._icon.style.animation = 'marker-bounce 0.6s';
          markerRef.current._icon.addEventListener('animationend', () => {
            if (markerRef.current && markerRef.current._icon) {
              markerRef.current._icon.style.animation = '';
            }
          }, { once: true });
        }
        // Focus: Open a popup at the marker
        if (markerRef.current && markerRef.current._map) {
          markerRef.current.bindPopup('<b>You are here!</b>').openPopup();
          setTimeout(() => {
            if (markerRef.current) markerRef.current.closePopup();
          }, 1500);
        }
      },
      () => setLoading(false)
    );
  }

  // Patch DraggableMarker to expose markerRef
  function DraggableMarkerWithRef(props) {
    return <DraggableMarker {...props} markerRef={markerRef} />;
  }

  return (
    <div style={{position:'relative',width:'100%',height:260,borderRadius:12,overflow:'hidden',boxShadow:'0 2px 12px #0002',marginBottom:18,border:'2px solid #eee',background:'#f5f5f5',...style}}>
      <GpsButton onLocate={handleLocate} loading={loading} />
      <MapContainer
        center={[lat, lng]}
        zoom={16}
        style={{ width: '100%', height: '100%', minHeight: 220 }}
        scrollWheelZoom={true}
        whenCreated={mapInstance => { mapRef.current = mapInstance; }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <DraggableMarkerWithRef lat={lat} lng={lng} onPick={onPick} />
      </MapContainer>
      <style>{`
        @keyframes marker-bounce {
          0% { transform: translateY(0); }
          20% { transform: translateY(-18px); }
          40% { transform: translateY(0); }
          60% { transform: translateY(-10px); }
          80% { transform: translateY(0); }
          100% { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}