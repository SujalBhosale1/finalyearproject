import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { mockMapMarkers } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Flame, Radio, RefreshCw, Satellite, Thermometer, Wind, Car, Trees, ShieldAlert, Layers } from 'lucide-react';
import { toast } from 'sonner';

// Custom Marker Generator
const createHotspotIcon = (severity: string, isSatellite: boolean = false) => {
  let color = '#10b981';
  if (severity === 'Critical') color = '#dc2626';
  else if (severity === 'High') color = '#f97316';
  else if (severity === 'Medium') color = '#f59e0b';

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
        box-shadow: 0 0 16px ${color};
      ">
        <span style="color: white; font-size: 13px;">${isSatellite ? '🛰️' : '🔥'}</span>
        <div style="
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px solid ${color};
          animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

interface LiveHotspot {
  id: string;
  latitude: number;
  longitude: number;
  satellite: string;
  sensor: string;
  fire_radiative_power_mw: number;
  confidence: string;
  acquisition_date: string;
  acquisition_time: string;
  estimated_burned_area_ha: number;
  co2_emissions_tonnes: number;
  severity: string;
  cars_equivalent: number;
  recommended_action: string;
}

// Click listener to fetch live weather at clicked coordinate
function MapClickHandler({ onLocationClick }: { onLocationClick: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export const LiveMonitoringMap: React.FC<{ selectedFilter?: string }> = ({ selectedFilter = 'all' }) => {
  const center: [number, number] = [20.5937, 78.9629]; // India / South Asia View
  const [activeLayer, setActiveLayer] = useState<'satellite' | 'street' | 'terrain'>('satellite');
  
  // Real NASA Satellite Data State
  const [useLiveNasa, setUseLiveNasa] = useState(true);
  const [selectedSensor, setSelectedSensor] = useState('VIIRS_NOAA20_NRT');
  const [liveHotspots, setLiveHotspots] = useState<LiveHotspot[]>([]);
  const [isLoadingHotspots, setIsLoadingHotspots] = useState(false);
  const [totalDetected, setTotalDetected] = useState(0);

  // Live Ground Weather Inspection on Click
  const [clickedWeather, setClickedWeather] = useState<any>(null);

  const fetchLiveNasaHotspots = async (sensor = selectedSensor) => {
    setIsLoadingHotspots(true);
    try {
      const res = await fetch(`/api/v1/satellite/live-hotspots?satellite=${sensor}&limit=60`);
      if (res.ok) {
        const data = await res.json();
        setLiveHotspots(data.hotspots || []);
        setTotalDetected(data.total_detected || data.hotspots?.length || 0);
        toast.success(`NASA Live Feed Updated: ${data.total_detected} Spaceborne Detections Active`);
      }
    } catch (err) {
      toast.error('Could not fetch NASA feed, using regional reserve stations.');
    } finally {
      setIsLoadingHotspots(false);
    }
  };

  useEffect(() => {
    if (useLiveNasa) {
      fetchLiveNasaHotspots();
    }
  }, [selectedSensor, useLiveNasa]);

  const handleLocationClick = async (lat: number, lon: number) => {
    try {
      const res = await fetch(`/api/v1/satellite/live-weather?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}`);
      if (res.ok) {
        const data = await res.json();
        setClickedWeather(data);
        toast.info(`Live IoT Weather at ${lat.toFixed(2)}°N: ${data.telemetry.temperature_c}°C, FRI: ${data.fire_risk_index}/100`);
      }
    } catch {
      // Ignore
    }
  };

  // Filter markers
  const displayHotspots = liveHotspots.filter(h => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'critical') return h.severity === 'Critical';
    if (selectedFilter === 'high') return h.severity === 'High' || h.severity === 'Critical';
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Telemetry & Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setUseLiveNasa(!useLiveNasa);
              if (!useLiveNasa) fetchLiveNasaHotspots();
            }}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-2 transition-all ${
              useLiveNasa ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Satellite className="w-4 h-4" />
            {useLiveNasa ? '🛰️ NASA FIRMS Live Satellites (Active)' : 'Static Reserve Stations'}
          </button>

          {useLiveNasa && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Sensor:</span>
              <select
                value={selectedSensor}
                onChange={(e) => {
                  setSelectedSensor(e.target.value);
                  fetchLiveNasaHotspots(e.target.value);
                }}
                className="bg-slate-800 border border-slate-700 text-emerald-400 text-xs font-semibold rounded-lg px-2.5 py-1"
              >
                <option value="VIIRS_NOAA20_NRT">VIIRS NOAA-20 (375m)</option>
                <option value="VIIRS_NOAA21_NRT">VIIRS NOAA-21 (375m)</option>
                <option value="MODIS_NRT">MODIS Terra/Aqua (1km)</option>
              </select>

              <button
                onClick={() => fetchLiveNasaHotspots()}
                disabled={isLoadingHotspots}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Refresh Satellite Detections"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHotspots ? 'animate-spin text-emerald-400' : ''}`} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono">
          {useLiveNasa && (
            <span className="text-emerald-400">
              🔥 <b>{totalDetected.toLocaleString()}</b> Spaceborne Hotspots Detected in Sector
            </span>
          )}
        </div>
      </div>

      {/* Main Leaflet Map Container */}
      <div className="relative w-full h-[580px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
        {/* Layer Switcher (Top Right) */}
        <div className="absolute top-4 right-4 z-[400] flex items-center p-1 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700 text-xs text-white shadow-xl">
          <button
            onClick={() => setActiveLayer('satellite')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeLayer === 'satellite' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            🛰️ Spaceborne TrueColor
          </button>
          <button
            onClick={() => setActiveLayer('street')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeLayer === 'street' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            OpenStreetMap
          </button>
          <button
            onClick={() => setActiveLayer('terrain')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeLayer === 'terrain' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Terrain
          </button>
        </div>

        {/* Live Broadcast Badge (Top Left) */}
        <div className="absolute top-4 left-4 z-[400] flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700 text-xs text-white shadow-xl">
          <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="font-semibold">
            {useLiveNasa ? 'Live NASA Earth Data Telemetry Grid' : 'Regional Tower Telemetry Feed'}
          </span>
        </div>

        <MapContainer center={center} zoom={5} scrollWheelZoom={true} className="w-full h-full">
          <MapClickHandler onLocationClick={handleLocationClick} />

          {/* High-Resolution Spaceborne Imagery */}
          {activeLayer === 'satellite' && (
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com/">Esri</a> & NASA World Imagery'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          )}

          {activeLayer === 'street' && (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          )}

          {activeLayer === 'terrain' && (
            <TileLayer
              attribution='&copy; OpenTopoMap'
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
            />
          )}

          {/* Render Real NASA Satellite Hotspots */}
          {useLiveNasa ? (
            <>
              {displayHotspots.map(hotspot => (
                <React.Fragment key={hotspot.id}>
                  {/* Spaceborne Thermal Footprint Radius */}
                  <Circle
                    center={[hotspot.latitude, hotspot.longitude]}
                    radius={hotspot.severity === 'Critical' ? 7500 : 4000}
                    pathOptions={{
                      color: hotspot.severity === 'Critical' ? '#dc2626' : '#f97316',
                      fillColor: hotspot.severity === 'Critical' ? '#dc2626' : '#f97316',
                      fillOpacity: 0.35,
                      weight: 1.5,
                    }}
                  />

                  {/* Satellite Marker */}
                  <Marker
                    position={[hotspot.latitude, hotspot.longitude]}
                    icon={createHotspotIcon(hotspot.severity, true)}
                  >
                    <Popup>
                      <div className="p-1 space-y-2 min-w-[240px] text-slate-900 dark:text-white">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-700/50 pb-1">
                          <span className="font-bold text-xs text-red-500 flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-red-500" />
                            NASA Hotspot
                          </span>
                          <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-bold">
                            {hotspot.severity}
                          </span>
                        </div>

                        <div className="text-xs space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Satellite Sensor:</span>
                            <span className="font-semibold text-emerald-400">{hotspot.sensor}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Fire Radiative Power:</span>
                            <span className="font-bold text-orange-400">{hotspot.fire_radiative_power_mw} MW</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Acquisition Time:</span>
                            <span className="font-mono">{hotspot.acquisition_date} {hotspot.acquisition_time}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-700/40 pt-1">
                            <span className="text-slate-400">Estimated Burn Area:</span>
                            <span className="font-bold">{hotspot.estimated_burned_area_ha} ha</span>
                          </div>
                          <div className="flex justify-between text-orange-400 font-bold">
                            <span>Equation (1) CO₂:</span>
                            <span>{hotspot.co2_emissions_tonnes} t</span>
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 pt-1">
                            <Car className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>Equiv. to {hotspot.cars_equivalent} cars driven for 1 year</span>
                          </div>
                        </div>

                        <div className="pt-2">
                          <div className="text-[10px] font-mono text-emerald-400">
                            {hotspot.latitude.toFixed(4)}° N, {hotspot.longitude.toFixed(4)}° E
                          </div>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                </React.Fragment>
              ))}
            </>
          ) : (
            // Static Reserve Stations fallback
            mockMapMarkers.map(marker => (
              <Marker
                key={marker.id}
                position={[marker.lat, marker.lng]}
                icon={createHotspotIcon(marker.severity, false)}
              >
                <Popup>
                  <div className="p-1 space-y-2 min-w-[200px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs">{marker.title}</span>
                      <span className="text-[10px] text-slate-400">{marker.severity}</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{marker.statusText}</p>
                    <div className="text-[10px] font-mono text-emerald-400">
                      {marker.lat.toFixed(4)}° N, {marker.lng.toFixed(4)}° E
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))
          )}
        </MapContainer>
      </div>

      {/* Real-time Clicked Ground Weather Readout */}
      {clickedWeather && (
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <span className="font-bold text-emerald-400 flex items-center gap-1.5">
              <Radio className="w-4 h-4" /> Live Open-Meteo Ground Station Telemetry
            </span>
            <span className="text-slate-400 font-mono text-[11px]">
              Inspected Location: {clickedWeather.latitude.toFixed(4)}° N, {clickedWeather.longitude.toFixed(4)}° E
            </span>
          </div>

          <div className="flex items-center gap-6 font-mono">
            <div>
              <span className="text-slate-400 block text-[10px]">Ambient Temp</span>
              <span className="text-orange-400 font-bold text-sm">{clickedWeather.telemetry.temperature_c}°C</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Rel. Humidity</span>
              <span className="text-cyan-400 font-bold text-sm">{clickedWeather.telemetry.relative_humidity_percent}%</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Wind Speed</span>
              <span className="text-emerald-400 font-bold text-sm">{clickedWeather.telemetry.wind_speed_kmh} km/h</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Fire Risk Index</span>
              <span className="text-red-400 font-bold text-sm">{clickedWeather.fire_risk_index} / 100</span>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-slate-800 text-[11px] font-bold text-white">
              {clickedWeather.risk_category} RISK
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
