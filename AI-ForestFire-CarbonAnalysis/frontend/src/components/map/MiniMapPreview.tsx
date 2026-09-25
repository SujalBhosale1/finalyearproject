import React from 'react';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import L from 'leaflet';
import { mockMapMarkers } from '../../data/mockData';

const miniIcon = L.divIcon({
  className: 'mini-marker',
  html: `<div style="width: 14px; height: 14px; background: #dc2626; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px #dc2626;"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export const MiniMapPreview: React.FC = () => {
  return (
    <div className="w-full h-48 rounded-2xl overflow-hidden relative border border-slate-200 dark:border-slate-800">
      <MapContainer
        center={[11.6664, 76.6291]}
        zoom={8}
        zoomControl={false}
        scrollWheelZoom={false}
        dragging={false}
        className="w-full h-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {mockMapMarkers.map(m => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={miniIcon} />
        ))}
      </MapContainer>
      <div className="absolute bottom-2 left-2 z-20 px-2.5 py-1 rounded-full bg-slate-900/90 text-[10px] font-semibold text-emerald-400 border border-slate-700/80">
        Bandipur & Nagarhole Sector
      </div>
    </div>
  );
};
