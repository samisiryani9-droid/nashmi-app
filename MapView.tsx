import {
  GoogleMap,
  LoadScript,
  Marker,
  DirectionsRenderer,
  Autocomplete,
} from "@react-google-maps/api";
import { useState, useRef } from "react";

const center = { lat: 31.9539, lng: 35.9106 };

export default function MapView() {
  const [pickup, setPickup] = useState<{ lat: number; lng: number } | null>(null);
  const [destination, setDestination] = useState<{ lat: number; lng: number } | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");

  const pickupRef = useRef<google.maps.places.Autocomplete | null>(null);
  const destRef = useRef<google.maps.places.Autocomplete | null>(null);

  const getUserLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setPickup({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      });
    });
  };

  const calculateRoute = async () => {
    if (!pickup || !destination) return;

    const directionsService = new window.google.maps.DirectionsService();

    const results = await directionsService.route({
      origin: pickup,
      destination: destination,
      travelMode: window.google.maps.TravelMode.DRIVING,
    });

    setDirections(results);

    const leg = results.routes[0].legs[0];
    setDistance(leg.distance?.text ?? "");
    setDuration(leg.duration?.text ?? "");
  };

  const handlePickup = () => {
    const place = pickupRef.current?.getPlace();
    if (!place?.geometry?.location) return;
    setPickup({
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    });
  };

  const handleDestination = () => {
    const place = destRef.current?.getPlace();
    if (!place?.geometry?.location) return;
    setDestination({
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    });
  };

  return (
    <LoadScript googleMapsApiKey="YOUR_API_KEY" libraries={["places"]}>
      <div style={{ height: "100vh", width: "100%" }}>
        <div style={{ position: "absolute", zIndex: 10, width: "100%" }}>
          <button onClick={getUserLocation}>Use My Location (GPS)</button>

          <Autocomplete onLoad={(ref) => (pickupRef.current = ref)} onPlaceChanged={handlePickup}>
            <input placeholder="Pickup location" />
          </Autocomplete>

          <Autocomplete onLoad={(ref) => (destRef.current = ref)} onPlaceChanged={handleDestination}>
            <input placeholder="Destination" />
          </Autocomplete>

          <button onClick={calculateRoute}>Calculate Route</button>

          <div>
            <p>Distance: {distance}</p>
            <p>Duration: {duration}</p>
          </div>
        </div>

        <GoogleMap
          center={center}
          zoom={13}
          mapContainerStyle={{ height: "100%", width: "100%" }}
          mapTypeId="hybrid"
        >
          {pickup && <Marker position={pickup} />}
          {destination && <Marker position={destination} />}
          {directions && <DirectionsRenderer directions={directions} />}
        </GoogleMap>
      </div>
    </LoadScript>
  );
}
