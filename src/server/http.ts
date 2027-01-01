import { createHash, randomBytes, randomInt } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { Database } from "bun:sqlite";
import { loadCity } from "../cities/registry";
import { isCorrect } from "../cities/round";
import type { Question } from "../cities/types";
import {
  addPlayer,
  answer,
  buzz,
  freshBattle,
  nextQuestion,
  startBattle,
  timeoutBuzz,
  type BattlePhase,
  type BattleState,
} from "../shared/battle";
import { nextElo, soloDelta } from "../shared/elo";
import type { UserRow } from "./db";
import { acceptDraft, draftQuestion } from "./generate";
import { artworkError } from "./png";
import { otpauthUrl, randomBase32, verifyTotp } from "./totp";
import { recoverAddress, walletMessage } from "./eth";

const pack = loadCity("los-angeles");
const DAY = 86_400_000;
const BUZZ_MS = 20_000;
const ANSWER_MS = 12_000;

type LiveSocket = { send: (data: string) => void; close: () => void };
type Live = {
  code: string;
  state: BattleState;
  questions: Question[];
  sockets: Map<string, LiveSocket>;
  deadline: number;
  rated: boolean;
};

const limits = new Map<string, number[]>();

function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (limits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= max) {
    limits.set(key, recent);
    return true;
  }
  recent.push(now);
  limits.set(key, recent);
  return false;
}

function ipOf(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function json(data: unknown, status = 200, extra?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", ...extra },
  });
}

function sha(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function cookieToken(req: Request): string | null {
  const header = req.headers.get("cookie") ?? "";
  const match = header.match(/(?:^|;\s*)hw_session=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function sessionCookie(token: string): string {
  return `hw_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`;
}

function clearCookie(): string {
  return "hw_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0";
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body = (await req.json()) as unknown;
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

function devCode(code: string): { devCode?: string } {
  return process.env.NODE_ENV === "production" ? {} : { devCode: code };
}

export function createApp(db: Database) {
  const rooms = new Map<string, Live>();

  function userFromToken(token: string | null): UserRow | null {
    if (!token) return null;
    const session = db
      .query("SELECT user_id, expires_at FROM sessions WHERE token = ?")
      .get(token) as { user_id: string; expires_at: number } | null;
    if (!session || session.expires_at < Date.now()) return null;
    return db.query("SELECT * FROM users WHERE id = ?").get(session.user_id) as UserRow | null;
  }

  function userFromRequest(req: Request): UserRow | null {
    return userFromToken(cookieToken(req));
  }

  function issueSession(userId: string): string {
    const token = randomBytes(32).toString("hex");
    db.query("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
      token,
      userId,
      Date.now() + 30 * DAY,
    );
    return token;
  }

  function publicUser(user: UserRow) {
    return {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      emailVerified: user.email_verified === 1,
      totpEnabled: user.totp_enabled === 1,
      wallet: user.wallet,
      soloRating: user.solo_rating,
      battleRating: user.battle_rating,
    };
  }

  function storeCode(email: string, purpose: string): string {
    const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
    db.query("DELETE FROM email_codes WHERE email = ? AND purpose = ?").run(email, purpose);
    db.query(
      "INSERT INTO email_codes (email, purpose, code_hash, expires_at) VALUES (?, ?, ?, ?)",
    ).run(email, purpose, sha(code), Date.now() + 15 * 60_000);
    return code;
  }

  function takeCode(email: string, purpose: string, code: string): boolean {
    const row = db
      .query("SELECT code_hash, expires_at FROM email_codes WHERE email = ? AND purpose = ?")
      .get(email, purpose) as { code_hash: string; expires_at: number } | null;
    if (!row || row.expires_at < Date.now() || row.code_hash !== sha(code)) return false;
    db.query("DELETE FROM email_codes WHERE email = ? AND purpose = ?").run(email, purpose);
    return true;
  }

  function ranked(user: UserRow): boolean {
    return user.email_verified === 1 && user.totp_enabled === 1;
  }

  function broadcast(live: Live) {
    const question = live.questions[live.state.index];
    const show = live.state.phase === "reveal" || live.state.phase === "done";
    const landmark = question
      ? pack.landmarks.find((item) => item.id === question.landmarkId)
      : undefined;
    const payload = JSON.stringify({
      type: "state",
      code: live.code,
      phase: live.state.phase,
      players: live.state.players,
      scores: live.state.scores,
      index: live.state.index,
      total: live.questions.length,
      buzzerId: live.state.buzzerId,
      lockedOut: live.state.lockedOut,
      deadline: live.deadline,
      lastCorrect: show ? live.state.lastCorrect : null,
      question: question
        ? {
            id: question.id,
            prompt: question.prompt,
            choices: question.choices,
            landmarkId: question.landmarkId,
            ...(show
              ? {
                  correct: question.correct,
                  fact: question.fact,
                  sourceUrl: question.sourceUrl,
                  readings: [...(landmark?.readings ?? []), ...question.readings],
                  name: landmark?.name,
                  lat: landmark?.lat,
                  lng: landmark?.lng,
                  pinNote: landmark?.pinNote,
                }
              : {}),
          }
        : null,
    });
    for (const socket of live.sockets.values()) socket.send(payload);
  }

  function notePhase(live: Live, before: BattlePhase) {
    if (live.state.phase === "buzz") live.deadline = Date.now() + BUZZ_MS;
    if (live.state.phase === "answer") live.deadline = Date.now() + ANSWER_MS;
    if (live.state.phase === "reveal" && before !== "reveal") {
      const question = live.questions[live.state.index];
      if (question) {
        const at = Date.now();
        if (live.state.lastCorrect && live.state.buzzerId) {
          recordAttempt(live.state.buzzerId, question, true, at);
        }
        live.state.lockedOut.forEach((userId, index) => {
          recordAttempt(userId, question, false, at + index + 1);
        });
      }
    }
    if (live.state.phase === "done" && !live.rated) {
      const [first, second] = live.state.players;
      if (first && second) {
        const left = db.query("SELECT battle_rating FROM users WHERE id = ?").get(first.id) as {
          battle_rating: number;
        };
        const right = db.query("SELECT battle_rating FROM users WHERE id = ?").get(second.id) as {
          battle_rating: number;
        };
        const leftScore = live.state.scores[first.id] ?? 0;
        const rightScore = live.state.scores[second.id] ?? 0;
        const scoreA = leftScore === rightScore ? 0.5 : leftScore > rightScore ? 1 : 0;
        const next = nextElo(left.battle_rating, right.battle_rating, scoreA);
        db.query("UPDATE users SET battle_rating = ? WHERE id = ?").run(next.a, first.id);
        db.query("UPDATE users SET battle_rating = ? WHERE id = ?").run(next.b, second.id);
      }
      live.rated = true;
    }
  }

  function recordAttempt(userId: string, question: Question, correct: boolean, at: number) {
    db.query(
      "INSERT INTO attempts (id, user_id, question_id, landmark_id, correct, mode, at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(crypto.randomUUID(), userId, question.id, question.landmarkId, correct ? 1 : 0, "battle", at);
    const user = db.query("SELECT solo_rating FROM users WHERE id = ?").get(userId) as {
      solo_rating: number;
    };
    const rating = Math.max(100, user.solo_rating + soloDelta(correct));
    db.query("UPDATE users SET solo_rating = ? WHERE id = ?").run(rating, userId);
  }

  function apply(live: Live, before: BattlePhase) {
    notePhase(live, before);
    broadcast(live);
  }

  const timer = setInterval(() => {
    const now = Date.now();
    for (const live of rooms.values()) {
      if (now <= live.deadline) continue;
      const before = live.state.phase;
      if (before === "buzz") live.state = timeoutBuzz(live.state);
      else if (before === "answer" && live.state.buzzerId) {
        live.state = answer(live.state, live.state.buzzerId, -1).state;
      } else continue;
      apply(live, before);
    }
  }, 400);

  async function fetch(req: Request, server?: { upgrade: (req: Request, opts: { data: { userId: string; code: string } }) => boolean }): Promise<Response | undefined> {
    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (path === "/api/battle/ws") {
        const user = userFromRequest(req);
        const code = url.searchParams.get("code") ?? "";
        const live = rooms.get(code);
        if (!user || !live || !ranked(user) || !live.state.players.some((player) => player.id === user.id)) {
          return json({ error: "Join the room first." }, 401);
        }
        const ok = server?.upgrade(req, { data: { userId: user.id, code } });
        if (!ok) return json({ error: "WebSocket upgrade failed." }, 400);
        return undefined;
      }
      if (req.method === "GET" && path === "/api/health") return json({ ok: true, city: pack.id });
      if (req.method === "GET" && path === "/api/me") {
        const user = userFromRequest(req);
        if (!user) return json({ user: null, attempts: [] });
        const attempts = db
          .query(
            "SELECT question_id as questionId, landmark_id as landmarkId, correct, mode, at FROM attempts WHERE user_id = ? ORDER BY at DESC LIMIT 200",
          )
          .all(user.id) as { questionId: string; landmarkId: string; correct: number; mode: string; at: number }[];
        return json({
          user: publicUser(user),
          attempts: attempts.map((row) => ({ ...row, correct: row.correct === 1 })),
        });
      }
      if (req.method === "GET" && path === "/api/leaderboard") {
        const solo = db
          .query(
            "SELECT display_name as displayName, solo_rating as rating FROM users WHERE totp_enabled = 1 ORDER BY solo_rating DESC LIMIT 20",
          )
          .all();
        const battle = db
          .query(
            "SELECT display_name as displayName, battle_rating as rating FROM users WHERE totp_enabled = 1 ORDER BY battle_rating DESC LIMIT 20",
          )
          .all();
        return json({ solo, battle });
      }
      if (req.method === "POST" && path === "/api/auth/register") {
        if (limited(`reg:${ipOf(req)}`, 5, 60 * 60_000)) return json({ error: "Slow down." }, 429);
        const body = await readJson(req);
        if (typeof body.company === "string" && body.company) return json({ ok: true });
        const email = String(body.email ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");
        const displayName = String(body.displayName ?? email.split("@")[0] ?? "Player").trim().slice(0, 32);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Use a real email." }, 400);
        if (password.length < 8) return json({ error: "Password needs 8 characters." }, 400);
        if (!displayName) return json({ error: "Name yourself." }, 400);
        const existing = db.query("SELECT id FROM users WHERE email = ?").get(email);
        if (existing) return json({ error: "That email is already registered." }, 409);
        const id = crypto.randomUUID();
        db.query(
          "INSERT INTO users (id, email, password_hash, display_name, created_at) VALUES (?, ?, ?, ?, ?)",
        ).run(id, email, await Bun.password.hash(password), displayName, new Date().toISOString());
        const code = storeCode(email, "verify");
        return json({ ok: true, ...devCode(code) });
      }
      if (req.method === "POST" && path === "/api/auth/verify") {
        const body = await readJson(req);
        const email = String(body.email ?? "").trim().toLowerCase();
        const code = String(body.code ?? "");
        if (!takeCode(email, "verify", code)) return json({ error: "That code does not match." }, 400);
        db.query("UPDATE users SET email_verified = 1 WHERE email = ?").run(email);
        return json({ ok: true });
      }
      if (req.method === "POST" && path === "/api/auth/login") {
        if (limited(`login:${ipOf(req)}`, 12, 15 * 60_000)) return json({ error: "Slow down." }, 429);
        const body = await readJson(req);
        const email = String(body.email ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");
        const user = db.query("SELECT * FROM users WHERE email = ?").get(email) as UserRow | null;
        if (!user || !(await Bun.password.verify(password, user.password_hash))) {
          return json({ error: "Email or password is wrong." }, 401);
        }
        if (user.totp_enabled) {
          if (!user.totp_secret || !verifyTotp(user.totp_secret, String(body.code ?? ""))) {
            return json({ error: "Authenticator code required.", needsTotp: true }, 401);
          }
        }
        return json({ user: publicUser(user) }, 200, { "set-cookie": sessionCookie(issueSession(user.id)) });
      }
      if (req.method === "POST" && path === "/api/auth/logout") {
        const token = cookieToken(req);
        if (token) db.query("DELETE FROM sessions WHERE token = ?").run(token);
        return json({ ok: true }, 200, { "set-cookie": clearCookie() });
      }
      if (req.method === "POST" && path === "/api/auth/totp/setup") {
        const user = userFromRequest(req);
        if (!user) return json({ error: "Log in first." }, 401);
        if (!user.email_verified) return json({ error: "Verify your email first." }, 400);
        const secret = randomBase32();
        db.query("UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?").run(secret, user.id);
        return json({ secret, otpauth: otpauthUrl(secret, user.email) });
      }
      if (req.method === "POST" && path === "/api/auth/totp/confirm") {
        const user = userFromRequest(req);
        if (!user?.totp_secret) return json({ error: "Start setup first." }, 400);
        const body = await readJson(req);
        if (!verifyTotp(user.totp_secret, String(body.code ?? ""))) return json({ error: "Code did not match." }, 400);
        db.query("UPDATE users SET totp_enabled = 1 WHERE id = ?").run(user.id);
        return json({ ok: true });
      }
      if (req.method === "POST" && path === "/api/auth/wallet/nonce") {
        const nonce = randomBytes(16).toString("hex");
        const user = userFromRequest(req);
        db.query("INSERT INTO nonces (id, nonce, user_id, expires_at) VALUES (?, ?, ?, ?)").run(
          crypto.randomUUID(),
          nonce,
          user?.id ?? null,
          Date.now() + 10 * 60_000,
        );
        return json({ message: walletMessage(nonce) });
      }
      if (req.method === "POST" && path === "/api/auth/wallet") {
        const body = await readJson(req);
        const message = String(body.message ?? "");
        const signature = String(body.signature ?? "");
        const nonce = message.match(/Nonce: ([a-f0-9]+)/)?.[1];
        const saved = nonce
          ? (db.query("SELECT nonce, expires_at FROM nonces WHERE nonce = ?").get(nonce) as {
              nonce: string;
              expires_at: number;
            } | null)
          : null;
        if (!saved || saved.expires_at < Date.now()) return json({ error: "Ask for a new nonce." }, 400);
        let address = "";
        try {
          address = recoverAddress(message, signature).toLowerCase();
        } catch {
          return json({ error: "Signature did not verify." }, 400);
        }
        db.query("DELETE FROM nonces WHERE nonce = ?").run(saved.nonce);
        const sessionUser = userFromRequest(req);
        if (sessionUser) {
          const taken = db.query("SELECT id FROM users WHERE wallet = ? AND id != ?").get(address, sessionUser.id);
          if (taken) return json({ error: "That wallet is already linked." }, 409);
          db.query("UPDATE users SET wallet = ? WHERE id = ?").run(address, sessionUser.id);
          return json({ ok: true, wallet: address });
        }
        const owner = db.query("SELECT * FROM users WHERE wallet = ?").get(address) as UserRow | null;
        if (!owner) return json({ error: "No account uses that wallet yet." }, 404);
        if (owner.totp_enabled && (!owner.totp_secret || !verifyTotp(owner.totp_secret, String(body.code ?? "")))) {
          return json({ error: "Authenticator code required.", needsTotp: true }, 401);
        }
        return json({ user: publicUser(owner) }, 200, { "set-cookie": sessionCookie(issueSession(owner.id)) });
      }
      if (req.method === "POST" && path === "/api/rounds") {
        const user = userFromRequest(req);
        if (!user) return json({ error: "Log in to keep a rank." }, 401);
        const body = await readJson(req);
        const answers = Array.isArray(body.answers) ? body.answers : [];
        if (answers.length < 1 || answers.length > 20) return json({ error: "Bad round." }, 400);
        let rating = user.solo_rating;
        const saved: { questionId: string; landmarkId: string; correct: boolean }[] = [];
        const at = Date.now();
        for (const [index, item] of answers.entries()) {
          const row = item as { questionId?: string; choice?: number };
          const question = pack.questions.find((entry) => entry.id === row.questionId);
          if (!question || typeof row.choice !== "number") return json({ error: "Unknown question." }, 400);
          const correct = isCorrect(question, row.choice);
          rating = Math.max(100, rating + soloDelta(correct));
          db.query(
            "INSERT INTO attempts (id, user_id, question_id, landmark_id, correct, mode, at) VALUES (?, ?, ?, ?, ?, ?, ?)",
          ).run(crypto.randomUUID(), user.id, question.id, question.landmarkId, correct ? 1 : 0, "solo", at + index);
          saved.push({ questionId: question.id, landmarkId: question.landmarkId, correct });
        }
        db.query("UPDATE users SET solo_rating = ? WHERE id = ?").run(rating, user.id);
        return json({ rating, results: saved, ranked: ranked(user) });
      }
      if (req.method === "POST" && path === "/api/questions") {
        const body = await readJson(req);
        const landmark = pack.landmarks.find((item) => item.id === body.landmarkId);
        const topic = String(body.topic ?? "");
        const choices = body.choices;
        const correct = body.correct;
        const prompt = String(body.prompt ?? "").trim();
        const fact = String(body.fact ?? "").trim();
        const sourceUrl = String(body.sourceUrl ?? "").trim();
        if (!landmark) return json({ error: "Pick a landmark that exists." }, 400);
        if (!["place", "history", "botany", "event"].includes(topic)) return json({ error: "Bad topic." }, 400);
        if (!Array.isArray(choices) || choices.length !== 4 || choices.some((choice) => typeof choice !== "string" || !choice.trim())) {
          return json({ error: "Four choices." }, 400);
        }
        if (typeof correct !== "number" || correct < 0 || correct > 3) return json({ error: "Mark the right choice." }, 400);
        if (prompt.length < 12 || fact.length < 12) return json({ error: "Write a prompt and a fact." }, 400);
        if (!/^https:\/\//.test(sourceUrl)) return json({ error: "Source must be an https link." }, 400);
        const user = userFromRequest(req);
        db.query(
          `INSERT INTO submissions (id, created_at, status, author, city_id, landmark_id, topic, prompt, choices, correct, fact, source_url)
           VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          crypto.randomUUID(),
          new Date().toISOString(),
          user?.id ?? "guest",
          pack.id,
          landmark.id,
          topic,
          prompt,
          JSON.stringify(choices),
          correct,
          fact,
          sourceUrl,
        );
        return json({ status: "pending" });
      }
      if (req.method === "POST" && path === "/api/questions/generate") {
        if (limited(`ai:${ipOf(req)}`, 10, 60 * 60_000)) return json({ error: "Ten drafts an hour." }, 429);
        const body = await readJson(req);
        const landmarkId = typeof body.landmarkId === "string" ? body.landmarkId : undefined;
        const result = await draftQuestion(landmarkId);
        if (!result.ok) return json({ error: result.error }, result.status);
        const draft = result.draft;
        db.query(
          `INSERT INTO submissions (id, created_at, status, author, city_id, landmark_id, topic, prompt, choices, correct, fact, source_url)
           VALUES (?, ?, 'pending', 'ai', ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          draft.id,
          new Date().toISOString(),
          pack.id,
          draft.landmarkId,
          draft.topic,
          draft.prompt,
          JSON.stringify(draft.choices),
          draft.correct,
          draft.fact,
          draft.sourceUrl,
        );
        return json({ status: "pending", draft });
      }
      if (req.method === "POST" && path === "/api/artwork") {
        const form = await req.formData();
        const file = form.get("file");
        if (!(file instanceof File)) return json({ error: "Attach a PNG." }, 400);
        const bytes = new Uint8Array(await file.arrayBuffer());
        const problem = artworkError(bytes);
        if (problem) return json({ error: problem }, 400);
        const name = String(form.get("name") ?? "").trim();
        const neighborhoodId = String(form.get("neighborhoodId") ?? "");
        const slot = String(form.get("slot") ?? "");
        const blurb = String(form.get("blurb") ?? "").trim();
        const lat = Number(form.get("lat"));
        const lng = Number(form.get("lng"));
        if (!name || blurb.length < 8) return json({ error: "Name the plate and say what it is." }, 400);
        if (!pack.neighborhoods.some((item) => item.id === neighborhoodId)) return json({ error: "Unknown neighborhood." }, 400);
        if (!["title", "sky", "far", "mid", "near"].includes(slot)) return json({ error: "Pick a depth slot." }, 400);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return json({ error: "Pin a latitude and longitude." }, 400);
        mkdirSync("data/inbox", { recursive: true });
        const id = crypto.randomUUID();
        const filePath = `data/inbox/${id}.png`;
        writeFileSync(filePath, bytes);
        db.query(
          `INSERT INTO artwork (id, created_at, status, name, neighborhood_id, lat, lng, blurb, slot, file_path)
           VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
        ).run(id, new Date().toISOString(), name, neighborhoodId, lat, lng, blurb, slot, filePath);
        return json({ status: "pending" });
      }
      if (req.method === "POST" && path === "/api/battle/rooms") {
        const user = userFromRequest(req);
        if (!user) return json({ error: "Log in to battle." }, 401);
        if (!ranked(user)) return json({ error: "Verify email and turn on the authenticator before ranked battles." }, 403);
        const code = randomBytes(3).toString("hex").slice(0, 4).toUpperCase();
        const questions = [...pack.questions].sort(() => Math.random() - 0.5).slice(0, 8);
        let state = freshBattle(
          questions.map((question) => ({
            id: question.id,
            prompt: question.prompt,
            choices: question.choices,
            correct: question.correct,
            landmarkId: question.landmarkId,
          })),
        );
        state = addPlayer(state, { id: user.id, name: user.display_name });
        rooms.set(code, {
          code,
          state,
          questions,
          sockets: new Map(),
          deadline: Date.now() + 10 * 60_000,
          rated: false,
        });
        return json({ code });
      }
      const join = path.match(/^\/api\/battle\/rooms\/([A-Z0-9]+)\/join$/);
      if (req.method === "POST" && join) {
        const user = userFromRequest(req);
        const live = rooms.get(join[1]!);
        if (!user || !live) return json({ error: "No room with that code." }, 404);
        if (!ranked(user)) return json({ error: "Turn on the authenticator first." }, 403);
        if (live.state.players.some((player) => player.id === user.id)) return json({ ok: true, code: live.code });
        if (live.state.players.length >= 2) return json({ error: "Room is full." }, 409);
        live.state = addPlayer(live.state, { id: user.id, name: user.display_name });
        return json({ ok: true, code: live.code });
      }
      return json({ error: "Not found." }, 404);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Server error";
      return json({ error: message }, 500);
    }
  }

  return {
    fetch,
    rooms,
    stop() {
      clearInterval(timer);
    },
    websocket: {
      open(ws: LiveSocket & { data: { userId: string; code: string } }) {
        const live = rooms.get(ws.data.code);
        if (!live) return ws.close();
        live.sockets.set(ws.data.userId, ws);
        broadcast(live);
      },
      message(ws: { data: { userId: string; code: string } }, raw: string | Buffer) {
        const live = rooms.get(ws.data.code);
        if (!live) return;
        let message: { type?: string; choice?: number } = {};
        try {
          message = JSON.parse(String(raw));
        } catch {
          return;
        }
        const before = live.state.phase;
        if (message.type === "start") live.state = startBattle(live.state);
        if (message.type === "buzz") {
          const result = buzz(live.state, ws.data.userId);
          live.state = result.state;
        }
        if (message.type === "answer" && typeof message.choice === "number") {
          const result = answer(live.state, ws.data.userId, message.choice);
          live.state = result.state;
        }
        if (message.type === "next") live.state = nextQuestion(live.state);
        if (live.state !== undefined && live.state.phase !== before) apply(live, before);
        else broadcast(live);
      },
      close(ws: { data: { userId: string; code: string } }) {
        rooms.get(ws.data.code)?.sockets.delete(ws.data.userId);
      },
    },
    acceptDraft,
  };
}
