import { spawn } from "node:child_process";

const bun = process.execPath;
const server = spawn(bun, ["--watch", "src/server/index.ts"], {
  stdio: "inherit",
});
const client = spawn(bun, ["vite"], { stdio: "inherit" });

function stop() {
  server.kill();
  client.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
