import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { mockMapMarkers } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Flame, ShieldAlert, Wind, Thermometer, Radio, Eye } from 'lucide-react';
import { formatCoordinates } from '../../utils/formatters';

// Custom Map Markers with Pulse Glow
const createCustomIcon = (severity: string, type: string) => {
  let color = '#10b981'; // low/emerald
  if (severity === 'Critical') color = '#dc2626';
  else if (severity === 'High') color = '#f97316';
  else if (severity === 'Medium') color = '#f59e0b';

  const isFire = type === 'active-fire';

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        position: relative;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: ${color};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 0 15px ${color};
      ">
        <span style="color: white; font-size: 14px;">${isFire ? '🔥' : '🌲'}</span>
        ${isFire ? `<div style="
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px solid ${color};
          animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>` : ''}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

export const LiveMonitoringMap: React.FC<{ selectedFilter?: string }> = ({ selectedFilter = 'all' }) => {
  const center: [number, number] = [11.6664, 76.6291]; // Southern Forest Reserve Focus
  const [activeLayer, setActiveLayer] = useState<'satellite' | 'street' | 'thermal'>('satellite');

  const filteredMarkers = mockMapMarkers.filter(m => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'critical') return m.severity === 'Critical';
    if (selectedFilter === 'high') return m.severity === 'High' || m.severity === 'Critical';
    return true;
  });

  return (
    <div className="relative w-full h-[550px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
      {/* Map Control Layer Toggle Switch */}
      <div className="absolute top-4 right-4 z-20 flex items-center p-1 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-xs text-white shadow-xl">
        <button
          onClick={() => setActiveLayer('satellite')}
          className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
            activeLayer === 'satellite' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Satellite
        </button>
        <button
          onClick={() => setActiveLayer('street')}
          className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
            activeLayer === 'street' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Terrain
        </button>
        <button
          onClick={() => setActiveLayer('thermal')}
          className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
            activeLayer === 'thermal' ? 'bg-red-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          🔥 Thermal Risk
        </button>
      </div>

      {/* Live Map Readout Badge */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-xs text-white shadow-xl">
        <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
        <span className="font-semibold">Live Geospatial Telemetry Feed</span>
      </div>

      <MapContainer center={center} zoom={9} scrollWheelZoom={false} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={
            activeLayer === 'satellite'
              ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
              : 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
          }
        />

        {/* Render High Risk Thermal Circles */}
        {mockMapMarkers
          .filter(m => m.type === 'active-fire')
          .map(m => (
            <Circle
              key={`circle-${m.id}`}
              center={[m.lat, m.lng]}
              radius={m.severity === 'Critical' ? 4500 : 2500}
              pathOptions={{
                color: m.severity === 'Critical' ? '#dc2626' : '#f97316',
                fillColor: m.severity === 'Critical' ? '#dc2626' : '#f97316',
                fillOpacity: 0.35,
                weight: 2,
              }}
            />
          ))}

        {/* Render Custom Markers */}
        {filteredMarkers.map(marker => (
          <Marker
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={createCustomIcon(marker.severity, marker.type)}
          >
            <Popup>
              <div className="p-1 space-y-2 min-w-[200px]">
                <div className="flex items-center justify-between gap-2">
                  <Badge severity={marker.severity}>{marker.severity}</Badge>
                  <span className="text-[10px] text-slate-400">{marker.updatedAt}</span>
                </div>

                <h4 className="font-bold text-xs text-white">{marker.title}</h4>
                <p className="text-[11px] text-slate-300">{marker.statusText}</p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/80 text-[11px]">
                  <div className="flex items-center gap-1 text-slate-300">
                    <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                    <span>{marker.temperatureCelsius}°C</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-300">
                    <Wind className="w-3.5 h-3.5 text-blue-400" />
                    <span>{marker.windSpeedKmh} km/h</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-emerald-400 pt-1">
                  {formatCoordinates(marker.lat, marker.lng)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
