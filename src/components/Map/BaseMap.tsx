'use client';

import { Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { useEffect, useState } from 'react';
import axios from 'axios';

interface LocationData {
  id: number;
  name: string;
  latitude: string;
  longitude: string;
  description: string;
  type: string;
  current_traffic_status?: string;
}

export function BaseMap() {
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [selectedLoc, setSelectedLoc] = useState<LocationData | null>(null);

  const fetchLocations = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/locations`);
      setLocations(response.data);
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  useEffect(() => {
    fetchLocations();
    const interval = setInterval(fetchLocations, 15000); // Poll every 15s for live traffic updates
    return () => clearInterval(interval);
  }, []);

  const handleMapClick = async (e: any) => {
    const lat = e.detail.latLng?.lat;
    const lng = e.detail.latLng?.lng;
    if (!lat || !lng) return;

    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login first to add a new intersection to the map.");
      return;
    }

    const name = window.prompt("Enter Intersection or Goli Name:");
    if (!name) return;

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/locations`, {
        name,
        latitude: lat.toString(),
        longitude: lng.toString(),
        type: 'intersection'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLocations();
    } catch (err) {
      alert("Failed to create intersection. Make sure you are logged in.");
    }
  };

  const handleReport = async (status: 'moving' | 'blocked') => {
    if (!selectedLoc) return;
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login first to report traffic.");
      return;
    }

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/locations/${selectedLoc.id}/report`, {
        status
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedLoc(null);
      fetchLocations();
    } catch (err) {
      alert("Failed to report traffic.");
    }
  };

  const getMarkerColor = (type: string, status?: string) => {
    if (type !== 'intersection') return { bg: '#0f172a', border: '#0891b2' }; // General Dark/Cyan
    if (status === 'blocked') return { bg: '#ef4444', border: '#b91c1c' }; // Red
    if (status === 'moving') return { bg: '#22c55e', border: '#15803d' }; // Green
    return { bg: '#eab308', border: '#a16207' }; // Yellow for Unknown
  };

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 relative backdrop-blur-3xl bg-white/5">
      <Map
        defaultZoom={13}
        defaultCenter={{ lat: 23.8103, lng: 90.4125 }} // Centered on Dhaka
        mapId="DEMO_MAP_ID"
        disableDefaultUI={true}
        style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
        onClick={handleMapClick}
      >
        {locations.map((loc) => {
          const colors = getMarkerColor(loc.type, loc.current_traffic_status);
          return (
            <AdvancedMarker 
              key={loc.id} 
              position={{ lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) }}
              title={loc.name}
              onClick={() => setSelectedLoc(loc)}
            >
              <Pin background={colors.bg} glyphColor={'#ffffff'} borderColor={colors.border} />
            </AdvancedMarker>
          );
        })}
      </Map>

      {/* Traffic Report Overlay */}
      {selectedLoc && selectedLoc.type === 'intersection' && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 p-5 rounded-2xl shadow-2xl backdrop-blur-md w-80 z-10">
          <button onClick={() => setSelectedLoc(null)} className="absolute top-3 right-4 text-white/50 hover:text-white">✕</button>
          <h3 className="text-xl font-bold text-white mb-1">{selectedLoc.name}</h3>
          <p className="text-sm text-white/60 mb-5">
            Live Status: <span className="uppercase font-semibold text-white tracking-wide">{selectedLoc.current_traffic_status || 'Unknown'}</span>
          </p>
          <div className="flex gap-3">
            <button onClick={() => handleReport('moving')} className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 py-2.5 rounded-xl font-medium transition shadow-lg">
              🟢 Moving
            </button>
            <button onClick={() => handleReport('blocked')} className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-2.5 rounded-xl font-medium transition shadow-lg">
              🔴 Blocked
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
