import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { losAngeles } from "../cities/los-angeles/pack";
import { migrate } from "./db";
import { acceptDraft } from "./generate";
import { createApp } from "./http";

function png(width: number, height: number, colorType: number): Uint8Array {
  const signature = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const data = new Uint8Array(13);
  const view = new DataView(data.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  data[8] = 8;
  data[9] = colorType;
  const chunk = new Uint8Array(8 + 13 + 4);
  const chunkView = new DataView(chunk.buffer);
  chunkView.setUint32(0, 13);
  chunk.set(new TextEncoder().encode("IHDR"), 4);
  chunk.set(data, 8);
  const out = new Uint8Array(signature.length + chunk.length);
  out.set(signature);
  out.set(chunk, signature.length);
  return out;
}

function app() {
  const db = new Database(":memory:");
  migrate(db);
  return createApp(db);
}

async function json(response: Response) {
  return response.json() as Promise<Record<string, unknown>>;
}

test("a bad question is rejected and a full one is held", async () => {
  const api = app();
  const bad = await api.fetch(
    new Request("http://local/api/questions", {
      method: "POST",
      body: JSON.stringify({ prompt: "too short" }),
    }),
  );
  expect(bad.status).toBe(400);
  const good = await api.fetch(
    new Request("http://local/api/questions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        landmarkId: "bradbury",
        topic: "history",
        prompt: "Who walks the Bradbury court at noon?",
        choices: ["A clerk", "A conductor", "A gondolier", "A ranger"],
        correct: 0,
        fact: "Someone still works in the 1893 office court.",
        sourceUrl: "https://www.laconservancy.org/learn/historic-places/bradbury-building/",
      }),
    }),
  );
  expect(good.status).toBe(200);
  expect((await json(good)).status).toBe("pending");
  api.stop();
});

test("a foreign AI fact is dropped and a real one can be held", async () => {
  expect(acceptDraft({ fact: "not a card", landmarkId: "bradbury", topic: "history" }, losAngeles)).toBeNull();
  const fact = losAngeles.landmarks.find((item) => item.id === "bradbury")!.facts[0]!;
  const original = globalThis.fetch;
  process.env.XAI_API_KEY = "test-key";
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          landmarkId: "bradbury",
          topic: fact.topic,
          prompt: "When did the Bradbury Building open downtown?",
          choices: ["1893", "1909", "1939", "1956"],
          correct: 0,
          fact: "invented on the spot",
        }),
      }),
    )) as typeof fetch;
  const api = app();
  const dropped = await api.fetch(
    new Request("http://local/api/questions/generate", { method: "POST", body: "{}" }),
  );
  expect(dropped.status).toBe(422);
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          landmarkId: "bradbury",
          topic: fact.topic,
          prompt: "When did the Bradbury Building open downtown?",
          choices: ["1893", "1909", "1939", "1956"],
          correct: 0,
          fact: fact.text,
        }),
      }),
    )) as typeof fetch;
  const kept = await api.fetch(
    new Request("http://local/api/questions/generate", { method: "POST", body: "{}" }),
  );
  expect(kept.status).toBe(200);
  expect((await json(kept)).status).toBe("pending");
  globalThis.fetch = original;
  delete process.env.XAI_API_KEY;
  api.stop();
});

test("artwork must be a transparent PNG of usable size", async () => {
  const api = app();
  const form = new FormData();
  form.set("name", "Night market");
  form.set("neighborhoodId", "downtown");
  form.set("slot", "mid");
  form.set("blurb", "A downtown night market plate for the diorama.");
  form.set("lat", "34.05");
  form.set("lng", "-118.25");
  form.set("file", new File([png(1600, 900, 2)], "plate.png", { type: "image/png" }));
  const opaque = await api.fetch(new Request("http://local/api/artwork", { method: "POST", body: form }));
  expect(opaque.status).toBe(400);
  const okForm = new FormData();
  okForm.set("name", "Night market");
  okForm.set("neighborhoodId", "downtown");
  okForm.set("slot", "mid");
  okForm.set("blurb", "A downtown night market plate for the diorama.");
  okForm.set("lat", "34.05");
  okForm.set("lng", "-118.25");
  okForm.set("file", new File([png(1600, 900, 6)], "plate.png", { type: "image/png" }));
  const ok = await api.fetch(new Request("http://local/api/artwork", { method: "POST", body: okForm }));
  expect(ok.status).toBe(200);
  expect((await json(ok)).status).toBe("pending");
  api.stop();
});

test("ranked play needs a verified login", async () => {
  const api = app();
  const denied = await api.fetch(
    new Request("http://local/api/rounds", {
      method: "POST",
      body: JSON.stringify({ answers: [] }),
    }),
  );
  expect(denied.status).toBe(401);
  api.stop();
});
