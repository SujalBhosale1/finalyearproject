import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polygon, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { mockMapMarkers } from '../../data/mockData';
import { apiFetch } from '../../utils/api';
import { Flame, Radio, RefreshCw, Satellite, Car, Trees, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const createHotspotIcon = (severity: string, isSatellite: boolean = false, isExcluded: boolean = false) => {
  let color = '#10b981';
  if (isExcluded) color = '#64748b';
  else if (severity === 'Critical') color = '#dc2626';
  else if (severity === 'High') color = '#f97316';
  else if (severity === 'Medium') color = '#f59e0b';

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        position: relative;
        width: ${isExcluded ? 22 : 32}px;
        height: ${isExcluded ? 22 : 32}px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: ${color};
        opacity: ${isExcluded ? 0.65 : 1};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 0 ${isExcluded ? 6 : 16}px ${color};
      ">
        <span style="color: white; font-size: ${isExcluded ? 10 : 13}px;">${isExcluded ? '🏘️' : (isSatellite ? '🛰️' : '🔥')}</span>
        ${!isExcluded ? `<div style="
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px solid ${color};
          animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>` : ''}
      </div>
    `,
    iconSize: [isExcluded ? 22 : 32, isExcluded ? 22 : 32],
    iconAnchor: [isExcluded ? 11 : 16, isExcluded ? 11 : 16],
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
  co2_min_tonnes?: number;
  co2_max_tonnes?: number;
  biome_used?: string;
  severity: string;
  cars_equivalent: number;
  recommended_action: string;
  is_forest_only?: boolean;
  zone_status?: string;
  forest_reserve_id?: string | null;
  forest_reserve_name?: string | null;
  exclusion_reason?: string | null;
}

interface ForestZoneFeature {
  properties: {
    id: string;
    name: string;
    region: string;
    biome: string;
    center: [number, number];
    zoom: number;
  };
  geometry: {
    type: string;
    coordinates: number[][][];
  };
}

function MapClickHandler({ onLocationClick }: { onLocationClick: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapViewportController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [center[0], center[1], zoom, map]);
  return null;
}

export const LiveMonitoringMap: React.FC<{ selectedFilter?: string }> = ({ selectedFilter = 'all' }) => {
  const [mapView, setMapView] = useState<{ center: [number, number]; zoom: number }>({
    center: [21.5, 81.5],
    zoom: 5,
  });
  const [activeLayer, setActiveLayer] = useState<'satellite' | 'street' | 'terrain'>('satellite');

  // Real NASA Satellite & Forest-Only Geofence State
  const [useLiveNasa, setUseLiveNasa] = useState(true);
  const [selectedSensor, setSelectedSensor] = useState('VIIRS_NOAA20_NRT');
  const [forestOnly, setForestOnly] = useState(true);
  const [showExcluded, setShowExcluded] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('all');
  const [forestZones, setForestZones] = useState<ForestZoneFeature[]>([]);

  const [liveHotspots, setLiveHotspots] = useState<LiveHotspot[]>([]);
  const [excludedHotspots, setExcludedHotspots] = useState<LiveHotspot[]>([]);
  const [stats, setStats] = useState({ rawTotal: 0, forestCount: 0, excludedCount: 0 });
  const [isLoadingHotspots, setIsLoadingHotspots] = useState(false);

  // Live Ground Weather + Geofence Inspection on Click
  const [clickedTelemetry, setClickedTelemetry] = useState<any>(null);

  useEffect(() => {
    apiFetch('/api/v1/satellite/forest-zones')
      .then((res) => (res.ok ? res.json() : null))
      .then((fc) => {
        if (fc?.features) setForestZones(fc.features);
      })
      .catch(() => null);
  }, []);

  const fetchLiveNasaHotspots = async (
    sensor = selectedSensor,
    isForestOnly = forestOnly,
    zone = selectedZoneId,
    incExcluded = showExcluded
  ) => {
    setIsLoadingHotspots(true);
    try {
      const zoneParam = zone && zone !== 'all' ? `&zone_id=${encodeURIComponent(zone)}` : '';
      const url = `/api/v1/satellite/live-hotspots?satellite=${sensor}&limit=75&forest_only=${isForestOnly}&include_excluded=${incExcluded}${zoneParam}`;
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setLiveHotspots(data.hotspots || []);
        setExcludedHotspots(data.excluded_hotspots || []);
        setStats({
          rawTotal: data.total_detected || 0,
          forestCount: data.forest_only_count || 0,
          excludedCount: data.excluded_count || 0,
        });
        toast.success(
          isForestOnly
            ? `Forest-Only Radar: ${data.forest_only_count} Forest Fires Verified (${data.excluded_count} Urban/Farm Excluded)`
            : `NASA All-Terrain Feed: ${data.total_detected} Thermal Anomalies`
        );
      }
    } catch {
      toast.error('Could not fetch NASA feed, using regional reserve stations.');
    } finally {
      setIsLoadingHotspots(false);
    }
  };

  useEffect(() => {
    if (useLiveNasa) {
      fetchLiveNasaHotspots(selectedSensor, forestOnly, selectedZoneId, showExcluded);
    }
  }, [selectedSensor, forestOnly, selectedZoneId, showExcluded, useLiveNasa]);

  const handleZoneChange = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    if (zoneId === 'all') {
      setMapView({ center: [21.5, 81.5], zoom: 5 });
    } else {
      const z = forestZones.find((f) => f.properties.id === zoneId);
      if (z?.properties?.center) {
        setMapView({ center: z.properties.center, zoom: z.properties.zoom || 7 });
      }
    }
  };

  const handleLocationClick = async (lat: number, lon: number) => {
    try {
      const zoneParam = selectedZoneId !== 'all' ? `&zone_id=${encodeURIComponent(selectedZoneId)}` : '';
      const [wxRes, geoRes] = await Promise.all([
        apiFetch(`/api/v1/satellite/live-weather?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}`),
        apiFetch(`/api/v1/satellite/verify-location?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}${zoneParam}`),
      ]);
      const wxData = wxRes.ok ? await wxRes.json() : null;
      const geoData = geoRes.ok ? await geoRes.json() : null;
      if (wxData || geoData) {
        setClickedTelemetry({ weather: wxData, geofence: geoData, lat, lon });
        const statusLabel = geoData?.is_forest_only
          ? `FOREST ZONE: ${geoData.forest_reserve_name}`
          : `EXCLUDED (${geoData?.zone_status || 'Non-Forest'})`;
        toast.info(`${statusLabel} | FRI: ${wxData?.fire_risk_index ?? 'N/A'}/100`);
      }
    } catch {
      // Ignore transient click errors
    }
  };

  const displayHotspots = liveHotspots.filter(h => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'critical') return h.severity === 'Critical';
    if (selectedFilter === 'high') return h.severity === 'High' || h.severity === 'Critical';
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Telemetry & Forest-Only Geofence Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setUseLiveNasa(!useLiveNasa)}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
              useLiveNasa ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Satellite className="w-4 h-4" />
            {useLiveNasa ? 'NASA FIRMS Live' : 'Static Stations'}
          </button>

          {useLiveNasa && (
            <>
              <button
                onClick={() => setForestOnly(!forestOnly)}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all border ${
                  forestOnly
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                }`}
                title="Excludes cities, human residential houses, and agricultural crop plains"
              >
                <ShieldCheck className="w-4 h-4" />
                {forestOnly ? 'Forest-Only Gate: STRICT (No Houses)' : 'All Terrain (Unfiltered)'}
              </button>

              <select
                value={selectedZoneId}
                onChange={(e) => handleZoneChange(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-semibold rounded-lg px-2.5 py-1.5 max-w-[230px]"
              >
                <option value="all">All 10 Protected Forest Reserves</option>
                {forestZones.map((fz) => (
                  <option key={fz.properties.id} value={fz.properties.id}>
                    {fz.properties.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedSensor}
                onChange={(e) => setSelectedSensor(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-emerald-400 text-xs font-semibold rounded-lg px-2.5 py-1.5"
              >
                <option value="VIIRS_NOAA20_NRT">VIIRS NOAA-20 (375m)</option>
                <option value="VIIRS_NOAA21_NRT">VIIRS NOAA-21 (375m)</option>
                <option value="MODIS_NRT">MODIS Terra/Aqua (1km)</option>
              </select>

              {forestOnly && (
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none px-2 py-1 rounded-lg bg-slate-800/80">
                  <input
                    type="checkbox"
                    checked={showExcluded}
                    onChange={(e) => setShowExcluded(e.target.checked)}
                    className="accent-slate-400 rounded"
                  />
                  <span>Show Rejected Urban/Farm ({stats.excludedCount})</span>
                </label>
              )}

              <button
                onClick={() => fetchLiveNasaHotspots()}
                disabled={isLoadingHotspots}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Refresh Satellite Detections"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHotspots ? 'animate-spin text-emerald-400' : ''}`} />
              </button>
            </>
          )}
        </div>

        {useLiveNasa && (
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="text-emerald-400">
              🌲 <b>{stats.forestCount}</b> In-Forest
            </span>
            <span className="text-slate-400">
              🏘️ <b>{stats.excludedCount}</b> Non-Forest Rejected
            </span>
          </div>
        )}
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
            Spaceborne TrueColor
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
            {useLiveNasa
              ? forestOnly
                ? 'Forest-Only Geofenced NASA VIIRS Grid'
                : 'Unfiltered NASA FIRMS Thermal Grid'
              : 'Regional Tower Telemetry Feed'}
          </span>
        </div>

        <MapContainer center={mapView.center} zoom={mapView.zoom} scrollWheelZoom={true} className="w-full h-full">
          <MapViewportController center={mapView.center} zoom={mapView.zoom} />
          <MapClickHandler onLocationClick={handleLocationClick} />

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

          {/* Render Green Protected Forest Reserve Boundaries */}
          {forestZones.map((zone) => {
            const ring = zone.geometry?.coordinates?.[0] || [];
            const latLngs: [number, number][] = ring.map(([lon, lat]) => [lat, lon]);
            const isSelected = selectedZoneId === zone.properties.id;
            return (
              <Polygon
                key={zone.properties.id}
                positions={latLngs}
                pathOptions={{
                  color: isSelected ? '#34d399' : '#10b981',
                  fillColor: '#10b981',
                  fillOpacity: isSelected ? 0.14 : 0.06,
                  weight: isSelected ? 2.5 : 1.2,
                  dashArray: isSelected ? undefined : '5, 5',
                }}
              >
                <Popup>
                  <div className="p-1 text-xs space-y-1 min-w-[200px]">
                    <div className="font-bold text-emerald-600 flex items-center gap-1">
                      <Trees className="w-3.5 h-3.5" /> {zone.properties.name}
                    </div>
                    <div className="text-slate-600">Region: {zone.properties.region}</div>
                    <div className="text-slate-600 font-mono">Biome: {zone.properties.biome}</div>
                  </div>
                </Popup>
              </Polygon>
            );
          })}

          {/* Render NASA Satellite Hotspots */}
          {useLiveNasa ? (
            <>
              {displayHotspots.map(hotspot => (
                <React.Fragment key={hotspot.id}>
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

                  <Marker
                    position={[hotspot.latitude, hotspot.longitude]}
                    icon={createHotspotIcon(hotspot.severity, true, false)}
                  >
                    <Popup>
                      <div className="p-1 space-y-2 min-w-[250px] text-slate-900 dark:text-white">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-700/50 pb-1">
                          <span className="font-bold text-xs text-red-500 flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-red-500" />
                            {hotspot.is_forest_only ? 'Forest Fire Alert' : 'NASA Hotspot'}
                          </span>
                          <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-bold">
                            {hotspot.severity}
                          </span>
                        </div>

                        {hotspot.forest_reserve_name && (
                          <div className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg">
                            🌲 {hotspot.forest_reserve_name}
                          </div>
                        )}
                        {hotspot.exclusion_reason && (
                          <div className="text-[11px] text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg">
                            ⚠️ {hotspot.exclusion_reason}
                          </div>
                        )}

                        <div className="text-xs space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Sensor / FRP:</span>
                            <span className="font-bold text-orange-400">{hotspot.sensor} • {hotspot.fire_radiative_power_mw} MW</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Biome:</span>
                            <span className="font-semibold text-emerald-400">{hotspot.biome_used || 'Tropical Dry Forest'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Acquisition:</span>
                            <span className="font-mono">{hotspot.acquisition_date} {hotspot.acquisition_time}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-700/40 pt-1">
                            <span className="text-slate-400">Est. Burn Area:</span>
                            <span className="font-bold">{hotspot.estimated_burned_area_ha} ha</span>
                          </div>
                          <div className="flex justify-between text-orange-400 font-bold">
                            <span>Equation (1) CO₂:</span>
                            <span>{hotspot.co2_emissions_tonnes} t</span>
                          </div>
                          {hotspot.co2_min_tonnes !== undefined && (
                            <div className="text-[10px] text-slate-400 font-mono text-right">
                              Eq. (7) Range: {hotspot.co2_min_tonnes}–{hotspot.co2_max_tonnes} t
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 pt-1">
                            <Car className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>Equiv. to {hotspot.cars_equivalent} cars driven for 1 year</span>
                          </div>
                        </div>

                        <div className="text-[10px] font-mono text-emerald-400">
                          {hotspot.latitude.toFixed(4)}° N, {hotspot.longitude.toFixed(4)}° E
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                </React.Fragment>
              ))}

              {/* Rejected Urban / Farm / Non-Forest Markers (for Transparency & Viva Proof) */}
              {showExcluded && excludedHotspots.map((ex) => (
                <Marker
                  key={`ex-${ex.id}`}
                  position={[ex.latitude, ex.longitude]}
                  icon={createHotspotIcon('Low', true, true)}
                >
                  <Popup>
                    <div className="p-1 space-y-1.5 min-w-[230px] text-xs">
                      <div className="font-bold text-slate-400">🏘️ Excluded by Forest-Only Gate</div>
                      <div className="text-[11px] font-mono text-amber-400">{ex.zone_status}</div>
                      <p className="text-[11px] text-slate-300">{ex.exclusion_reason}</p>
                      <div className="text-[10px] font-mono text-slate-400">
                        {ex.latitude.toFixed(4)}° N, {ex.longitude.toFixed(4)}° E (FRP: {ex.fire_radiative_power_mw} MW)
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </>
          ) : (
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

      {/* Real-time Clicked Coordinate Geofence + Ground Weather Readout */}
      {clickedTelemetry && (
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <span className="font-bold text-emerald-400 flex items-center gap-1.5">
              <Radio className="w-4 h-4" /> Clicked Coordinate Verification (Geofence + Live Open-Meteo)
            </span>
            <div className="text-slate-400 font-mono text-[11px]">
              {clickedTelemetry.lat.toFixed(4)}° N, {clickedTelemetry.lon.toFixed(4)}° E —{' '}
              {clickedTelemetry.geofence?.is_forest_only ? (
                <span className="text-emerald-400 font-bold">
                  CONFIRMED FOREST ZONE ({clickedTelemetry.geofence.forest_reserve_name})
                </span>
              ) : (
                <span className="text-amber-400 font-bold">
                  {clickedTelemetry.geofence?.zone_status}: {clickedTelemetry.geofence?.exclusion_reason}
                </span>
              )}
            </div>
          </div>

          {clickedTelemetry.weather && (
            <div className="flex items-center gap-6 font-mono">
              <div>
                <span className="text-slate-400 block text-[10px]">Ambient Temp</span>
                <span className="text-orange-400 font-bold text-sm">{clickedTelemetry.weather.telemetry.temperature_c}°C</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Rel. Humidity</span>
                <span className="text-cyan-400 font-bold text-sm">{clickedTelemetry.weather.telemetry.relative_humidity_percent}%</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Wind Speed</span>
                <span className="text-emerald-400 font-bold text-sm">{clickedTelemetry.weather.telemetry.wind_speed_kmh} km/h</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Fire Risk Index</span>
                <span className="text-red-400 font-bold text-sm">{clickedTelemetry.weather.fire_risk_index} / 100</span>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-slate-800 text-[11px] font-bold text-white">
                {clickedTelemetry.weather.risk_category} RISK
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
