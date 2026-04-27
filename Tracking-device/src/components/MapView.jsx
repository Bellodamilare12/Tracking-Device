import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon broken by Vite's asset pipeline
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
});

/** Recenter the map whenever `center` changes */
function Recenter({ center }) {
  const map = useMap();
  if (center) {
    map.setView(center, map.getZoom());
  }
  return null;
}

/**
 * @param {{
 *   center: [number, number]|null,
 *   marker: [number, number]|null,
 *   polyline: [number, number][]
 * }} props
 */
export default function MapView({ center, marker, polyline }) {
  const defaultCenter = [9.082, 8.6753];
  const defaultZoom = 6;

  return (
    <MapContainer
      center={center ?? defaultCenter}
      zoom={center ? 13 : defaultZoom}
      className="map-container"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {center && <Recenter center={center} />}
      {marker && <Marker position={marker} />}
      {polyline && polyline.length > 1 && (
        <Polyline positions={polyline} color="#aa3bff" weight={3} />
      )}
    </MapContainer>
  );
}
