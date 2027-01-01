import { useState } from "react";
import type { CityPack, Topic } from "../../cities/types";
import { api, ApiError } from "../api";

const topics: Topic[] = ["place", "history", "botany", "event"];
const slots = ["near", "mid", "far", "sky", "title"] as const;

export function ContributeScreen({ pack }: { pack: CityPack }) {
  const [landmarkId, setLandmarkId] = useState(pack.landmarks[0]?.id ?? "");
  const [topic, setTopic] = useState<Topic>("history");
  const [prompt, setPrompt] = useState("");
  const [choices, setChoices] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState(0);
  const [fact, setFact] = useState("");
  const [sourceUrl, setSourceUrl] = useState("https://");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [blurb, setBlurb] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState(pack.neighborhoods[0]?.id ?? "");
  const [slot, setSlot] = useState<(typeof slots)[number]>("near");
  const [lat, setLat] = useState(String(pack.center.lat));
  const [lng, setLng] = useState(String(pack.center.lng));
  const [file, setFile] = useState<File | null>(null);

  async function guard(action: () => Promise<void>) {
    setError("");
    setNote("");
    try {
      await action();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Request failed.");
    }
  }

  return (
    <main className="contribute">
      <h1>Add to {pack.script}</h1>
      <p className="note">Questions and plates stay pending until they are reviewed. They are not in the scored deck yet.</p>
      <form onSubmit={(event) => {
        event.preventDefault();
        void guard(async () => {
          await api("/api/questions", {
            method: "POST",
            body: { landmarkId, topic, prompt, choices, correct, fact, sourceUrl },
          });
          setNote("Question held for review.");
          setPrompt("");
        });
      }}>
        <label>Landmark
          <select value={landmarkId} onChange={(event) => setLandmarkId(event.target.value)}>
            {pack.landmarks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>Topic
          <select value={topic} onChange={(event) => setTopic(event.target.value as Topic)}>
            {topics.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>Question<textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} /></label>
        {choices.map((choice, index) => (
          <label key={index}>Choice {index + 1}
            <input value={choice} onChange={(event) => setChoices((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
          </label>
        ))}
        <label>Right choice
          <select value={correct} onChange={(event) => setCorrect(Number(event.target.value))}>
            {choices.map((_, index) => <option key={index} value={index}>{index + 1}</option>)}
          </select>
        </label>
        <label>Fact<textarea value={fact} onChange={(event) => setFact(event.target.value)} /></label>
        <label>https source<input value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} /></label>
        <button className="solid" type="submit">Submit question</button>
      </form>
      <section>
        <h2>Draft from the fact cards</h2>
        <p className="note">The server writes a question only from facts already in the city pack. A missing key leaves this off.</p>
        <button className="ghost" onClick={() => void guard(async () => {
          const result = await api<{ status: string }>("/api/questions/generate", {
            method: "POST",
            body: { landmarkId },
          });
          setNote(`Draft ${result.status}. It is not in the live quiz.`);
        })}>Generate a draft</button>
      </section>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (!file) {
          setError("Choose a transparent PNG.");
          return;
        }
        void guard(async () => {
          const form = new FormData();
          form.set("file", file);
          form.set("name", name);
          form.set("neighborhoodId", neighborhoodId);
          form.set("slot", slot);
          form.set("blurb", blurb);
          form.set("lat", lat);
          form.set("lng", lng);
          await api("/api/artwork", { method: "POST", form });
          setNote("Plate held for review. 1600 by 900 is the target, with transparency.");
        });
      }}>
        <h2>Artwork plate</h2>
        <label>Name<input value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>What it is<textarea value={blurb} onChange={(event) => setBlurb(event.target.value)} /></label>
        <label>Neighborhood
          <select value={neighborhoodId} onChange={(event) => setNeighborhoodId(event.target.value)}>
            {pack.neighborhoods.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>Depth
          <select value={slot} onChange={(event) => setSlot(event.target.value as (typeof slots)[number])}>
            {slots.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>Latitude<input value={lat} onChange={(event) => setLat(event.target.value)} /></label>
        <label>Longitude<input value={lng} onChange={(event) => setLng(event.target.value)} /></label>
        <label>Transparent PNG<input type="file" accept="image/png" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
        <button className="ghost" type="submit">Submit plate</button>
      </form>
      {note ? <p className="note">{note}</p> : null}
      {error ? <p className="err">{error}</p> : null}
    </main>
  );
}
