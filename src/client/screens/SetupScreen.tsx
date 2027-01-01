import { useState } from "react";
import { openNeighborhoods } from "../../cities/round";
import type { CityPack, RoundOptions, Topic } from "../../cities/types";

const topics: { id: Topic | "mixed"; label: string }[] = [
  { id: "mixed", label: "Mixed" },
  { id: "place", label: "Place" },
  { id: "history", label: "History" },
  { id: "botany", label: "Botany" },
  { id: "event", label: "Events" },
];

export function SetupScreen({ pack, onStart }: { pack: CityPack; onStart: (options: RoundOptions) => void }) {
  const open = new Set(openNeighborhoods(pack));
  const [topic, setTopic] = useState<Topic | "mixed">("mixed");
  const [neighborhoodId, setNeighborhoodId] = useState<string>("");
  const [note, setNote] = useState("Near me uses this device’s location. You can play without it.");

  function locate() {
    if (!navigator.geolocation) {
      setNote("This browser has no location. Pick a neighborhood or play the whole city.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setNote("Starting from where you are.");
        onStart({ topic, origin: { lat: position.coords.latitude, lng: position.coords.longitude } });
      },
      () => setNote("Location stayed off. Pick a neighborhood or play the whole city."),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  return (
    <main className="panel">
      <h1>{pack.script}</h1>
      <p className="note">Eight questions. A right answer stamps a green check on the map. A miss greys that ground.</p>
      <div className="chips" role="group" aria-label="Topic">
        {topics.map((item) => (
          <button key={item.id} className="chip" aria-pressed={topic === item.id} onClick={() => setTopic(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Neighborhood">
        <button className="chip" aria-pressed={neighborhoodId === ""} onClick={() => setNeighborhoodId("")}>Whole city</button>
        {pack.neighborhoods.map((item) => {
          const ready = open.has(item.id);
          return (
            <button
              key={item.id}
              className="chip"
              aria-pressed={neighborhoodId === item.id}
              disabled={!ready}
              onClick={() => setNeighborhoodId(item.id)}
            >
              {item.name}
              {ready ? "" : " · soon"}
            </button>
          );
        })}
      </div>
      <p className="note">{note}</p>
      <div className="row">
        <button className="solid" onClick={() => onStart({ topic, neighborhoodId: neighborhoodId || undefined })}>Start</button>
        <button className="ghost" onClick={locate}>Near me</button>
      </div>
    </main>
  );
}
