import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { listCities, loadCity } from "../cities/registry";
import { buildRound } from "../cities/round";
import type { Question, RoundOptions } from "../cities/types";
import { marksFromAttempts, type Attempt } from "../shared/marks";
import { api, type PublicUser, type ServerAttempt } from "./api";
import { CityStage } from "./stage/CityStage";
import { readGuestAttempts, writeGuestAttempt } from "./storage";
import { bindStagePointer, useReducedMotion } from "./useControls";
import { CityCorner } from "./ThemeToggle";
import { AccountScreen } from "./screens/AccountScreen";
import { BattleScreen } from "./screens/BattleScreen";
import { ContributeScreen } from "./screens/ContributeScreen";
import { PlayScreen, type PlayPick } from "./screens/PlayScreen";
import { ScoreScreen } from "./screens/ScoreScreen";
import { SetupScreen } from "./screens/SetupScreen";
import { TitleScreen } from "./screens/TitleScreen";

type View = "title" | "setup" | "play" | "score" | "battle" | "account" | "contribute";

function viewFromHash(): View {
  const name = location.hash.replace(/^#\/?/, "").split("/")[0] ?? "";
  if (name === "setup" || name === "play" || name === "score" || name === "battle" || name === "account" || name === "contribute") {
    return name;
  }
  return "title";
}

class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export function App() {
  const pack = useMemo(() => loadCity(listCities()[0]!.id), []);
  const reduced = useReducedMotion();
  const [view, setView] = useState<View>(viewFromHash);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [serverAttempts, setServerAttempts] = useState<ServerAttempt[]>([]);
  const [guestAttempts, setGuestAttempts] = useState<Attempt[]>([]);
  const [session, setSession] = useState<Attempt[]>([]);
  const [round, setRound] = useState<Question[]>([]);
  const [picks, setPicks] = useState<PlayPick[]>([]);
  const [apiUp, setApiUp] = useState(true);
  const [scoreNote, setScoreNote] = useState("");
  const [scoreRating, setScoreRating] = useState<number | null>(null);
  const saving = useRef(false);

  async function refresh() {
    try {
      const data = await api<{ user: PublicUser | null; attempts: ServerAttempt[] }>("/api/me");
      setUser(data.user);
      setServerAttempts(data.attempts);
      setApiUp(true);
    } catch {
      setApiUp(false);
    }
  }

  useEffect(() => bindStagePointer(reduced), [reduced]);
  useEffect(() => {
    const sync = () => setView(viewFromHash());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    setGuestAttempts(readGuestAttempts());
    void refresh();
    api("/api/health").then(() => setApiUp(true)).catch(() => setApiUp(false));
  }, []);
  useEffect(() => {
    if ((view === "play" || view === "score") && round.length === 0) go("setup");
  }, [view, round.length]);
  useEffect(() => {
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    const landscape = window.matchMedia("(orientation: landscape)").matches;
    if (view === "title" || view === "play") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    if (landscape) document.querySelector(".modules")?.scrollIntoView({ behavior, block: "start" });
    else window.scrollTo({ top: 0, behavior });
  }, [view, reduced]);

  function go(next: View) {
    location.hash = next === "title" ? "#/" : `#/${next}`;
    setView(next);
  }

  function start(options: RoundOptions) {
    setRound(buildRound(pack, options));
    setPicks([]);
    setScoreNote("");
    setScoreRating(null);
    saving.current = false;
    go("play");
  }

  function onAttempt(pick: PlayPick) {
    setPicks((current) => [...current, pick]);
    const attempt = { landmarkId: pick.landmarkId, correct: pick.correct, at: pick.at };
    if (user) setSession((current) => [...current, attempt]);
    else {
      writeGuestAttempt({ ...attempt, questionId: pick.questionId, choice: pick.choice });
      setGuestAttempts(readGuestAttempts());
    }
  }

  async function finish() {
    if (saving.current) return;
    saving.current = true;
    go("score");
    if (!user) {
      setScoreNote("Saved on this device. Log in to keep a rank.");
      return;
    }
    setScoreNote("Saving this round…");
    try {
      const result = await api<{ rating: number; ranked: boolean }>("/api/rounds", {
        method: "POST",
        body: { answers: picks.map((pick) => ({ questionId: pick.questionId, choice: pick.choice })) },
      });
      setScoreRating(result.rating);
      setScoreNote(
        result.ranked
          ? "This round is on your public rank."
          : "Saved to your profile. Verify your email and turn on an authenticator to show up on the public board.",
      );
      await refresh();
    } catch (error) {
      setScoreNote(error instanceof Error ? error.message : "Could not save the round.");
    }
  }

  const attempts = [...(user ? serverAttempts : guestAttempts), ...session];
  const marks = marksFromAttempts(attempts, pack.landmarks);

  return (
    <div className={`shell view-${view}`}>
      <div className="city-band">
        <StageBoundary>
          <CityStage layers={pack.layers} />
        </StageBoundary>
        {view === "title" ? (
          <TitleScreen
            pack={pack}
            reduced={reduced}
            onPlay={() => go("setup")}
            onBattle={() => go("battle")}
            onAccount={() => go("account")}
            onContribute={() => go("contribute")}
          />
        ) : (
          <header className="top">
            <button className="wordmark" onClick={() => go("title")}>How well do you know your city?</button>
            <nav>
              <button className="solid" onClick={() => go("setup")}>Play</button>
              <button className="solid" onClick={() => go("battle")}>Battle</button>
              <button className="solid" onClick={() => go("account")}>{user ? user.displayName : "Profile"}</button>
              <button className="solid" onClick={() => go("contribute")}>Add</button>
            </nav>
            <CityCorner name={pack.script} />
          </header>
        )}
      </div>
      {view === "title" ? null : (
        <div className="modules">
          {view === "setup" ? <SetupScreen pack={pack} onStart={start} /> : null}
          {view === "play" && round.length > 0 ? (
            <PlayScreen pack={pack} round={round} marks={marks} reduced={reduced} onAttempt={onAttempt} onFinish={() => void finish()} />
          ) : null}
          {view === "score" && round.length > 0 ? (
            <ScoreScreen
              pack={pack}
              round={round}
              picks={picks}
              marks={marks}
              reduced={reduced}
              note={scoreNote}
              rating={scoreRating}
              onAgain={() => go("setup")}
            />
          ) : null}
          {view === "battle" ? (
            <BattleScreen
              pack={pack}
              user={user}
              marks={marks}
              reduced={reduced}
              apiUp={apiUp}
              onMark={(landmarkId, correct) => setSession((current) => [...current, { landmarkId, correct, at: Date.now() }])}
            />
          ) : null}
          {view === "account" ? <AccountScreen pack={pack} user={user} attempts={serverAttempts} onChange={refresh} /> : null}
          {view === "contribute" ? <ContributeScreen pack={pack} /> : null}
        </div>
      )}
    </div>
  );
}
