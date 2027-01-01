# How well do you know your city?

A Los Angeles landmark quiz. The city is a folder of facts, so another city is a pack plus a line in the registry. This build plays in the browser. It does not deploy, and it does not publish store or console binaries.

## Run

```bash
bun install
bun run dev
```

The quiz is at http://127.0.0.1:5173. The API is at http://127.0.0.1:3001. Vite proxies `/api`, including the battle websocket.

```bash
bun test
```

## Play

Solo play works as a guest. Right answers stamp a green check on the road map. Misses grey about 850 meters around the place. The latest attempt wins, so a later correct answer clears a miss. Guest marks stay in this browser. Log in to keep a solo rating.

Keys 1–4 answer. In a battle, Space buzzes. A gamepad’s face buttons answer, and the stick moves the ink layers. The first buzz gets to answer. A miss passes the turn.

Ranked battles and the public board need a verified email and an authenticator. The login is in this repo: email, password, a one-time email code, TOTP, and an optional Ethereum wallet (`personal_sign`). There is no Auth0 or Clerk. In development the email code is printed by the API and returned in the register response.

## Map

The city view is a top-down road map from OpenStreetMap tiles served by CARTO (Voyager). It is not a Google Maps embed. No map key ships in the client.

## Drafts

Question drafts are written on the server from fact cards already in the pack. Set `XAI_API_KEY` in `.env` for that. The key never goes to the browser. Without it, generate returns 503. User-submitted questions and artwork plates are stored as pending and are not in the scored deck.

Artwork is a transparent PNG, each side between 800 and 4096 pixels, at most 8MB. 1600×900 is the target.
