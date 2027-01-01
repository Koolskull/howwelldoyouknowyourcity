# How well do you know your city?

A quiz about a real city. Los Angeles is the first one. The aim is that a player learns the place by heart: the landmarks, the history, the plants, and the events, and finishes a round more curious than when they started.

A question is tied to a spot on the map. A right answer leaves a green check there. A miss greys the ground around it. The latest try wins, so a later correct answer clears the grey. After the answer, the card keeps going: articles, the place itself, and local businesses when a published source supports them. The pleasure is noticing how much of the city is still unknown, then wanting the next fact.

Behind the card, the city is a stack of hand-drawn ink plates. Near plates slide farther than far ones when the pointer moves. The drawings are the city’s own pictures. Artists add them. Another city is the same shape: neighborhoods, places with coordinates, sourced facts, and plates. See [docs/artists.md](docs/artists.md) if you want to draw a location.

This build plays in the browser. It does not publish store or console binaries.

## Play

Open the app and press Play. A guest round works with no account. Marks from a guest round stay in that browser. An account keeps a solo rating on a profile.

Keys 1–4 answer. In a battle, Space buzzes. A gamepad’s face buttons answer, and the stick moves the ink layers. The first buzz gets to answer. A miss passes the turn.

Ranked battles and the public board need a verified email and an authenticator. The account system lives in this repo: email, password, a one-time email code, and a time-based authenticator. Wallet Connect is planned and is not connected yet. In development the email code is printed by the API and returned in the register response.

The city view is the standard OpenStreetMap, from tile.openstreetmap.org. The map credits OpenStreetMap contributors. No map key ships in the client.

## For artists

[docs/artists.md](docs/artists.md) is the invitation and the brief: what a plate is, which depth it belongs in, how to propose a place the quiz does not have yet, and how to send the file from Add.

A plate stays pending until it is reviewed. It does not enter the live city or the scored deck on its own.

## Run

```bash
bun install
bun run dev
```

The quiz is at http://localhost:5173/. The API is at http://127.0.0.1:3001. Vite proxies `/api`, including the battle websocket. Use `localhost` for the quiz page.

## Site

The guest quiz is at https://koolskull.github.io/howwelldoyouknowyourcity/. That host is the static build only. Accounts, ranked battles, and submitted questions need the Bun server, so on the public site a guest plays in the browser and the marks stay on that device.

```bash
bun run build:pages
```

That writes `dist/`. The live site is the `gh-pages` branch, which is only the built files plus `.nojekyll`. Copy `dist/` there and push `gh-pages` when the guest quiz should update. A push to `main` does not update the site.

```bash
bun test
```

Question drafts are written on the server from fact cards already in the pack. Set `XAI_API_KEY` in `.env` for that. The key never goes to the browser. Without it, generate returns 503.
