import { useEffect, useRef } from "react";
import L from "leaflet";
import type { LocationOption } from "../types";

type WeatherMapProps = {
  location: LocationOption;
};

export const WeatherMap = ({ location }: WeatherMapProps) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) {
      return;
    }

    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: true
    }).setView([location.latitude, location.longitude], 7);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    L.tileLayer("https://tilecache.rainviewer.com/v2/radar/nowcast_0/256/{z}/{x}/{y}/6/1_1.png", {
      attribution: "&copy; RainViewer",
      opacity: 0.55
    }).addTo(map);

    markerRef.current = L.circleMarker([location.latitude, location.longitude], {
      radius: 8,
      color: "#f5d061",
      weight: 3,
      fillColor: "#ff8a3d",
      fillOpacity: 0.85
    }).addTo(map);
    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !markerRef.current) {
      return;
    }

    mapInstance.current.setView([location.latitude, location.longitude], 7, {
      animate: true
    });
    markerRef.current.setLatLng([location.latitude, location.longitude]);
  }, [location.latitude, location.longitude]);

  return (
    <article className="panel map-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Weather map</p>
          <h3>Radar context and local positioning</h3>
        </div>
      </div>
      <div className="map-canvas" ref={mapRef} />
    </article>
  );
};
