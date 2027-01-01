import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CityPack, Reading } from "../../cities/types";
import { api, ApiError, type PublicUser } from "../api";
import { OverCity } from "../CityOverlay";
import { CityMap } from "../map/CityMap";
import type { MapMark } from "../../shared/marks";
import { useFaceButtons } from "../useControls";

type Phase = "lobby" | "buzz" | "answer" | "reveal" | "done";

type BattleStateMsg = {
  phase: Phase;
  players: { id: string; name: string }[];
  scores: Record<string, number>;
  index: number;
  total: number;
  buzzerId: string | null;
  lockedOut: string[];
  deadline: number;
  lastCorrect: boolean | null;
  question: null | {
    id: string;
    prompt: string;
    choices: string[];
    landmarkId: string;
    correct?: number;
    fact?: string;
    sourceUrl?: string;
    readings?: Reading[];
  };
};

export function BattleScreen({
  pack,
  user,
  marks,
  reduced,
  apiUp,
  onMark,
}: {
  pack: CityPack;
  user: PublicUser | null;
  marks: MapMark[];
  reduced: boolean;
  apiUp: boolean;
  onMark: (landmarkId: string, correct: boolean) => void;
}) {
  const [code, setCode] = useState("");
  const [room, setRoom] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<BattleStateMsg | null>(null);
  const [now, setNow] = useState(Date.now());
  const [pulse, setPulse] = useState(0);
  const socket = useRef<WebSocket | null>(null);
  const noted = useRef("");

  function send(message: { type: string; choice?: number }) {
    socket.current?.send(JSON.stringify(message));
  }

  function connect(next: string) {
    socket.current?.close();
    const protocol = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protocol}://${location.host}/api/battle/ws?code=${next}`);
    socket.current = ws;
    ws.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as BattleStateMsg;
      setState(message);
    };
    ws.onerror = () => setError("The battle connection dropped.");
  }

  useEffect(() => () => socket.current?.close(), []);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!state || state.phase !== "reveal" || !user || !state.question) return;
    const key = `${room}:${state.index}`;
    if (noted.current === key) return;
    noted.current = key;
    if (state.lastCorrect && state.buzzerId === user.id) onMark(state.question.landmarkId, true);
    else if (state.lockedOut.includes(user.id)) onMark(state.question.landmarkId, false);
    setPulse((current) => current + 1);
  }, [onMark, room, state, user]);

  async function host() {
    setError("");
    try {
      const result = await api<{ code: string }>("/api/battle/rooms", { method: "POST" });
      setRoom(result.code);
      connect(result.code);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Could not open a room.");
    }
  }

  async function join(event: FormEvent) {
    event.preventDefault();
    setError("");
    const next = code.trim().toUpperCase();
    try {
      await api(`/api/battle/rooms/${next}/join`, { method: "POST" });
      setRoom(next);
      connect(next);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Could not join.");
    }
  }

  const phase = state?.phase;
  const mine = !!user && state?.buzzerId === user.id;
  const seconds = state ? Math.max(0, Math.ceil((state.deadline - now) / 1000)) : 0;
  const [settled, setSettled] = useState(false);
  const live = !!room && !!state?.question && (phase === "buzz" || phase === "answer" || phase === "reveal" || phase === "done");
  const right = phase === "reveal" || phase === "done" ? state?.lastCorrect === true : false;

  function buzz() {
    if (phase === "buzz") send({ type: "buzz" });
  }
  function answer(choice: number) {
    if (phase === "answer" && mine) send({ type: "answer", choice });
  }
  const buzzRef = useRef(buzz);
  const answerRef = useRef(answer);
  buzzRef.current = buzz;
  answerRef.current = answer;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.code === "Space") {
        event.preventDefault();
        buzzRef.current();
      }
      const number = Number(event.key);
      if (number >= 1 && number <= 4) answerRef.current(number - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useFaceButtons((button) => {
    if (phase === "buzz") buzzRef.current();
    else answerRef.current(button);
  });
  useEffect(() => {
    if (phase !== "reveal" && phase !== "done") {
      setSettled(false);
      return;
    }
    const id = window.setTimeout(() => setSettled(true), reduced ? 0 : 700);
    return () => window.clearTimeout(id);
  }, [phase, state?.index, reduced]);
  useEffect(() => {
    const landscape = window.matchMedia("(orientation: landscape)").matches;
    if (!landscape || !live) return;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (!settled) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    document.querySelector(".quiz-row")?.scrollIntoView({ behavior, block: "start" });
  }, [live, settled, state?.index, reduced]);

  const revealed = phase === "reveal" || phase === "done";
  const focusId = revealed ? state?.question?.landmarkId : undefined;
  const opponent = state?.players.find((player) => player.id !== user?.id);
  const showAsk = live && !settled;
  const tone = right ? "right" : "wrong";

  return (
    <main className="play">
      <p className="sr" role="status">{revealed ? (right ? "Correct" : "Wrong") : ""}</p>
      {revealed && state ? <div key={`${state.index}-${pulse}`} className={`verdict ${tone}`} aria-hidden="true" /> : null}
      {showAsk && state?.question ? (
        <OverCity>
        <div className="quiz-overlay">
          <article className={`card ask ${revealed ? tone : ""}`}>
            <p className="note">Room {room}{state ? ` · ${phase} · ${seconds}s` : ""}</p>
            <h1>{state.players.map((player) => `${player.name} ${state.scores[player.id] ?? 0}`).join("  vs  ") || "Waiting"}</h1>
            <p className="note">{state.index + 1} / {state.total}</p>
            <h2>{state.question.prompt}</h2>
            {revealed ? <div className={`stamp ${right ? "good" : "bad"}`} aria-hidden="true">{right ? "✓" : "×"}</div> : null}
            <div className="choices">
              {state.question.choices.map((label, choiceIndex) => {
                const show = revealed && choiceIndex === state.question?.correct;
                return (
                  <button key={label} className={`choice ${show ? "good" : ""}`} disabled={phase !== "answer" || !mine} onClick={() => answer(choiceIndex)}>
                    {choiceIndex + 1}. {label}{show ? " ✓" : ""}
                  </button>
                );
              })}
            </div>
            {phase === "buzz" ? <button className="solid" onClick={buzz}>Buzz · Space</button> : null}
            {phase === "answer" && !mine ? <p className="note">{opponent?.name ?? "The other player"} is answering.</p> : null}
          </article>
        </div>
        </OverCity>
      ) : null}
      {live && settled && state?.question ? (
        <div className="quiz-row">
          <article className={`card module ${tone}`}>
            <div className={`stamp ${right ? "good" : "bad"}`} aria-hidden="true">{right ? "✓" : "×"}</div>
            {phase === "done" ? <p className="big">{lead(state)}</p> : null}
            <p className="fact">{state.question.fact}</p>
            {state.question.sourceUrl ? <p className="note"><a href={state.question.sourceUrl}>Source</a></p> : null}
            {phase === "reveal" ? <button className="solid" onClick={() => send({ type: "next" })}>Next</button> : null}
          </article>
          <article className="card module">
            <h3>Keep going</h3>
            {state.question.readings?.length ? (
              <ul className="readings">
                {state.question.readings.map((reading) => (
                  <li key={reading.url}><a href={reading.url}><span className="kind">{reading.kind}</span>{reading.title}</a></li>
                ))}
              </ul>
            ) : <p className="note">No extra readings on this one.</p>}
          </article>
          <section className="card module map-module">
            <p className="legend"><span><i className="swatch check">✓</i> your correct buzz</span><span><i className="swatch grey" /> your miss</span></p>
            <CityMap pack={pack} marks={marks} focusId={focusId} pulse={pulse} reducedMotion={reduced} />
          </section>
        </div>
      ) : null}
      {live ? null : (
        <>
          <article className="card">
            {!user || !user.emailVerified || !user.totpEnabled ? (
              <>
                <h1>Ranked battle</h1>
                <p className="note">Verify your email and turn on an authenticator before you can buzz. Guest quizzes stay on the map in this browser.</p>
              </>
            ) : !room ? (
              <>
                <h1>Ranked battle</h1>
                <p className="note">First buzz answers. A miss passes the turn. Space buzzes. Keys 1–4 answer.</p>
                {!apiUp ? <p className="err">The local API is not running.</p> : null}
                {error ? <p className="err">{error}</p> : null}
                <button className="solid" onClick={host}>Host a room</button>
                <form className="row" onSubmit={join}>
                  <label>Room code
                    <input value={code} onChange={(event) => setCode(event.target.value)} maxLength={6} autoCapitalize="characters" />
                  </label>
                  <button className="ghost" type="submit">Join</button>
                </form>
              </>
            ) : (
              <>
                <p className="note">Room {room}{state ? ` · ${phase} · ${seconds}s` : " · connecting"}</p>
                <h1>{state?.players.map((player) => `${player.name} ${state.scores[player.id] ?? 0}`).join("  vs  ") || "Waiting"}</h1>
                {error ? <p className="err">{error}</p> : null}
                {phase === "lobby" ? (
                  <>
                    <p className="note">{state && state.players.length < 2 ? "Waiting for the other player." : "Both here."}</p>
                    <button className="solid" disabled={!state || state.players.length < 2} onClick={() => send({ type: "start" })}>Start</button>
                  </>
                ) : <p className="note">Waiting for the next question.</p>}
              </>
            )}
          </article>
          <section className="card map-module">
            <p className="legend"><span><i className="swatch check">✓</i> your correct buzz</span><span><i className="swatch grey" /> your miss</span></p>
            <CityMap pack={pack} marks={marks} focusId={focusId} pulse={pulse} reducedMotion={reduced} />
          </section>
        </>
      )}
    </main>
  );
}

function lead(state: BattleStateMsg): string {
  const [first, second] = state.players;
  if (!first || !second) return "Match over";
  const left = state.scores[first.id] ?? 0;
  const right = state.scores[second.id] ?? 0;
  if (left === right) return "Tie";
  return left > right ? `${first.name} wins` : `${second.name} wins`;
}
