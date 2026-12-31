import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { createMapIcon } from "../utils/mapIcons";


// Re-fit the view only when the set of known points GROWS (you only ->
// plus the ambulance -> plus the hospital). Re-fitting on every 5-second
// update would fight a patient who is panning or zooming.
function FitToPoints({ points }) {
  const map = useMap();
  const fittedCount = useRef(0);

  useEffect(() => {
    if (points.length <= fittedCount.current) return;
    if (points.length === 1) map.setView(points[0], 15);
    else map.fitBounds(points, { padding: [40, 40], maxZoom: 16 });
    fittedCount.current = points.length;
  }, [points, map]);

  return null;
}

export default function TrackMap({ view }) {
  const patient = [view.patient_location.latitude, view.patient_location.longitude];
  const ambulance =
    view.ambulance && view.ambulance.latitude != null && view.ambulance.longitude != null
      ? [view.ambulance.latitude, view.ambulance.longitude]
      : null;
  const hospital = view.hospital ? [view.hospital.latitude, view.hospital.longitude] : null;

  const points = [patient, ...(ambulance ? [ambulance] : []), ...(hospital ? [hospital] : [])];
  const routePoints = view.route?.points;

  return (
    <MapContainer center={patient} zoom={15} className="track-map">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <FitToPoints points={points} />

      {routePoints && routePoints.length > 1 && (
        <Polyline
          positions={routePoints}
          pathOptions={{
            color: "#2563eb",
            weight: 5,
            opacity: 0.8,
            dashArray: view.route.source === "haversine" ? "8 8" : undefined,
          }}
        />
      )}

      <Marker position={patient} icon={createMapIcon("home", "#dc2626")}>
        <Popup>Your location</Popup>
      </Marker>

      {ambulance && (
        <Marker position={ambulance} icon={createMapIcon("ambulance", "#2563eb")}>
          <Popup>Ambulance {view.ambulance.number}</Popup>
        </Marker>
      )}

     {hospital && (
      <Marker position={hospital} icon={createMapIcon("hospital", "#1f2937")}>
        <Popup>{view.hospital.name}</Popup>
      </Marker>
     )}
    </MapContainer>
  );
}