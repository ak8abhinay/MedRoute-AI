import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { createMapIcon } from "../utils/mapIcons";
import "leaflet/dist/leaflet.css";
import { ambulanceColor, emergencyColor } from "../statusColors";

// Central Hyderabad - matches the coordinates used throughout this
// project's own testing (City General, the BBBike extract's coverage).
const HYDERABAD_CENTER = [17.385, 78.4867];

// Deliberately NOT using Leaflet's default L.Icon here - its default
// marker image paths are a well-known pain point with bundlers like Vite
// (the images don't resolve correctly without extra config). A plain
// divIcon sidesteps that entirely - no image assets needed at all.

export default function MapView({ ambulances, emergencies, hospitals }) {
  return (
    <MapContainer center={HYDERABAD_CENTER} zoom={13} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      {ambulances
        .filter((a) => a.latitude != null && a.longitude != null)
        .map((a) => (
          <Marker key={a._id} position={[a.latitude, a.longitude]} icon={createMapIcon("ambulance", ambulanceColor(a.status))}>
            <Popup>
              <strong>{a.ambulance_number}</strong>
              <br />
              Status: {a.status}
            </Popup>
          </Marker>
        ))}

      {emergencies
        .filter((e) => e.status !== "resolved" && e.status !== "cancelled")
        .map((e) => (
          <Marker key={e._id} position={[e.latitude, e.longitude]} icon={createMapIcon("home", emergencyColor(e.severity))}>
            <Popup>
              <strong>{e.emergency_type}</strong> ({e.severity})
              <br />
              {e.location}
              <br />
              Status: {e.status}
            </Popup>
          </Marker>
        ))}

      {hospitals.map((h) => (
        <Marker key={h._id} position={[h.latitude, h.longitude]} icon={createMapIcon("hospital", "#1f2937")}>
          <Popup>
            <strong>{h.name}</strong>
            <br />
            Beds: {h.available_beds}/{h.total_beds}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}