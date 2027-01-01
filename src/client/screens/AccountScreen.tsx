import { useEffect, useState } from "react";
import type { CityPack } from "../../cities/types";
import { api, ApiError, type PublicUser, type ServerAttempt } from "../api";

type Board = { displayName: string; rating: number };
type Section = "account" | "profile" | "security" | "wallet";

const sections: { id: Section; label: string }[] = [
  { id: "account", label: "Account" },
  { id: "profile", label: "Profile" },
  { id: "security", label: "Two-factor" },
  { id: "wallet", label: "Wallet" },
];

function sectionFromHash(): Section {
  const part = location.hash.split("/")[2] ?? "";
  if (part === "profile" || part === "security" || part === "wallet") return part;
  return "account";
}

export function AccountScreen({
  pack,
  user,
  attempts,
  onChange,
}: {
  pack: CityPack;
  user: PublicUser | null;
  attempts: ServerAttempt[];
  onChange: () => Promise<void>;
}) {
  const [section, setSection] = useState<Section>(sectionFromHash);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [company, setCompany] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [secret, setSecret] = useState("");
  const [otpauth, setOtpauth] = useState("");
  const [needsTotp, setNeedsTotp] = useState(false);
  const [board, setBoard] = useState<{ solo: Board[]; battle: Board[] }>({ solo: [], battle: [] });

  useEffect(() => {
    const sync = () => setSection(sectionFromHash());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    api<{ solo: Board[]; battle: Board[] }>("/api/leaderboard").then(setBoard).catch(() => {});
  }, [user?.totpEnabled, section]);

  function open(next: Section) {
    location.hash = next === "account" ? "#/account" : `#/account/${next}`;
    setSection(next);
    setError("");
  }

  async function run(action: () => Promise<void>) {
    setError("");
    try {
      await action();
    } catch (caught) {
      if (caught instanceof ApiError && caught.data.needsTotp) {
        setNeedsTotp(true);
        setSection("account");
      }
      setError(caught instanceof Error ? caught.message : "Request failed.");
    }
  }

  const right = attempts.filter((item) => item.correct).length;
  const names = new Map(pack.landmarks.map((item) => [item.id, item.name]));

  return (
    <main className="account">
      <h1>Profile</h1>
      <div className="chips" role="tablist" aria-label="Account sections">
        {sections.map((item) => (
          <button
            key={item.id}
            className="solid"
            role="tab"
            aria-selected={section === item.id}
            onClick={() => open(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {note ? <p className="note">{note}</p> : null}
      {error ? <p className="err">{error}</p> : null}

      {section === "account" ? (
        <section>
          <h2>Account</h2>
          {user ? (
            <>
              <p className="note">{user.email}</p>
              <p className="note">{user.emailVerified ? "Email verified." : "Email is not verified yet."}</p>
              {!user.emailVerified ? (
                <form onSubmit={(event) => {
                  event.preventDefault();
                  void run(async () => {
                    await api("/api/auth/verify", { method: "POST", body: { email: user.email, code } });
                    setNote("Email verified.");
                    await onChange();
                  });
                }}>
                  <label>Email code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" /></label>
                  <button className="solid" type="submit">Verify email</button>
                </form>
              ) : null}
              <button className="solid" onClick={() => void run(async () => {
                await api("/api/auth/logout", { method: "POST" });
                setNote("Logged out.");
                await onChange();
              })}>Log out</button>
            </>
          ) : (
            <>
              <p className="note">Email and a password. Guest play stays on this browser until you create an account.</p>
              <form onSubmit={(event) => {
                event.preventDefault();
                void run(async () => {
                  const result = await api<{ devCode?: string }>("/api/auth/register", {
                    method: "POST",
                    body: { email, password, displayName, company },
                  });
                  setNote(result.devCode ? `Development code ${result.devCode}. Verify, then log in.` : "Check your email, then log in.");
                  if (result.devCode) setCode(result.devCode);
                });
              }}>
                <label>Name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={32} /></label>
                <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
                <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></label>
                <label className="hp">Company<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" /></label>
                <button className="solid" type="submit">Create account</button>
              </form>
              <form onSubmit={(event) => {
                event.preventDefault();
                void run(async () => {
                  await api("/api/auth/login", { method: "POST", body: { email, password, code } });
                  setNeedsTotp(false);
                  setNote("Logged in.");
                  await onChange();
                });
              }}>
                <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" /></label>
                <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label>
                {needsTotp ? <label>Authenticator code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" /></label> : null}
                <button className="solid" type="submit">Log in</button>
              </form>
              <form onSubmit={(event) => {
                event.preventDefault();
                void run(async () => {
                  await api("/api/auth/verify", { method: "POST", body: { email, code } });
                  setNote("Email verified. Log in next.");
                });
              }}>
                <label>Verification code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" /></label>
                <button className="solid" type="submit">Verify email</button>
              </form>
            </>
          )}
        </section>
      ) : null}

      {section === "profile" ? (
        <section>
          <h2>Profile</h2>
          {user ? (
            <>
              <p className="note">{user.displayName}</p>
              <p className="note">Solo {user.soloRating} · Battle {user.battleRating}</p>
              <p className="note">{right} correct of the last {attempts.length} saved answers. The map keeps the latest mark on each place.</p>
              <ul className="results">
                {attempts.slice(0, 12).map((item) => (
                  <li key={`${item.questionId}-${item.at}`} className={item.correct ? "hit" : "miss"}>
                    <b>{item.correct ? "✓" : "–"}</b>
                    <span>{names.get(item.landmarkId) ?? item.landmarkId} · {item.mode}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="note">You are a guest. Scores on the map stay in this browser. Create an account to keep a rank.</p>
          )}
          <h2>Public board</h2>
          <p className="note">Players appear here after they turn on an authenticator.</p>
          <table className="board">
            <tbody>
              {board.solo.map((row) => (
                <tr key={`s-${row.displayName}`}><td>{row.displayName}</td><td>solo {row.rating}</td></tr>
              ))}
              {board.battle.map((row) => (
                <tr key={`b-${row.displayName}`}><td>{row.displayName}</td><td>battle {row.rating}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {section === "security" ? (
        <section>
          <h2>Two-factor</h2>
          <p className="note">An authenticator is required before ranked battles and the public board. It is a 6-digit code that changes every 30 seconds.</p>
          {!user ? <p className="note">Log in on the Account tab first.</p> : null}
          {user && !user.emailVerified ? <p className="note">Verify your email on the Account tab, then come back here.</p> : null}
          {user?.emailVerified && !user.totpEnabled ? (
            <>
              <button className="solid" onClick={() => void run(async () => {
                const result = await api<{ secret: string; otpauth: string }>("/api/auth/totp/setup", { method: "POST" });
                setSecret(result.secret);
                setOtpauth(result.otpauth);
              })}>Set up authenticator</button>
              {secret ? (
                <form onSubmit={(event) => {
                  event.preventDefault();
                  void run(async () => {
                    await api("/api/auth/totp/confirm", { method: "POST", body: { code } });
                    setNote("Authenticator on. Ranked battles are open.");
                    await onChange();
                  });
                }}>
                  <p className="secret">{secret.replace(/(.{4})/g, "$1 ").trim()}</p>
                  <p className="note">Add that secret in any authenticator app. Issuer: How well do you know your city.</p>
                  <p className="note"><a href={otpauth}>otpauth link</a></p>
                  <label>6-digit code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" /></label>
                  <button className="solid" type="submit">Confirm authenticator</button>
                </form>
              ) : null}
            </>
          ) : null}
          {user?.totpEnabled ? <p className="note">Authenticator is on.</p> : null}
        </section>
      ) : null}

      {section === "wallet" ? (
        <section>
          <h2>Wallet</h2>
          <p className="note">Wallet Connect comes later. This screen is the place it will live. Ranked play does not need a wallet.</p>
          <button className="solid" type="button" disabled>Connect wallet</button>
          <p className="note">{user?.wallet ? `Saved address ${user.wallet}` : "No address on this profile."}</p>
        </section>
      ) : null}
    </main>
  );
}
