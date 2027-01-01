import { mkdirSync } from "node:fs";
import { Database } from "bun:sqlite";
import { migrate } from "./db";
import { createApp } from "./http";

mkdirSync("data/inbox", { recursive: true });
const db = new Database(process.env.QUEUE_DB ?? "data/queue.sqlite");
migrate(db);
const app = createApp(db);

const port = Number(process.env.PORT ?? 3001);
Bun.serve({
  port,
  fetch: (req, server) => app.fetch(req, server),
  websocket: app.websocket,
});

console.log(`howwell api on ${port}`);
