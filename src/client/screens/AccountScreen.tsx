import { useEffect, useState } from "react";
import type { CityPack } from "../../cities/types";
import { api, ApiError, type PublicUser, type ServerAttempt } from "../api";

type Board = { displayName: string; rating: number };
type EthereumProvider = { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> };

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
    api<{ solo: Board[]; battle: Board[] }>("/api/leaderboard").then(setBoard).catch(() => {});
  }, [user?.totpEnabled]);

  async function run(action: () => Promise<void>) {
    setError("");
    try {
      await action();
    } catch (caught) {
      if (caught instanceof ApiError && caught.data.needsTotp) setNeedsTotp(true);
      setError(caught instanceof Error ? caught.message : "Request failed.");
    }
  }

  const right = attempts.filter((item) => item.correct).length;
  const names = new Map(pack.landmarks.map((item) => [item.id, item.name]));

  return (
    <main className="account">
      <h1>{user ? user.displayName : "Profile"}</h1>
      {user ? (
        <>
          <p className="note">{user.email} · solo {user.soloRating} · battle {user.battleRating}</p>
          <p className="note">{right} correct of the last {attempts.length} saved answers. The map keeps the latest mark on each place.</p>
          <ul className="results">
            {attempts.slice(0, 12).map((item) => (
              <li key={`${item.questionId}-${item.at}`} className={item.correct ? "hit" : "miss"}>
                <b>{item.correct ? "✓" : "–"}</b>
                <span>{names.get(item.landmarkId) ?? item.landmarkId} · {item.mode}</span>
              </li>
            ))}
          </ul>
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
          {user.emailVerified && !user.totpEnabled ? (
            <section>
              <button className="ghost" onClick={() => void run(async () => {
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
                  <p className="note">Add that secret in any TOTP app. Issuer: How well do you know your city.</p>
                  <p className="note"><a href={otpauth}>otpauth link</a></p>
                  <label>6-digit code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" /></label>
                  <button className="solid" type="submit">Confirm</button>
                </form>
              ) : null}
            </section>
          ) : null}
          {user.totpEnabled ? <p className="note">Authenticator on.{user.wallet ? ` Wallet ${user.wallet}` : ""}</p> : null}
          <button className="ghost" onClick={() => void run(() => linkWallet(code, onChange, setNote))}>Link Ethereum wallet</button>
          <button className="ghost" onClick={() => void run(async () => {
            await api("/api/auth/logout", { method: "POST" });
            await onChange();
          })}>Log out</button>
        </>
      ) : (
        <>
          <p className="note">Email and a password. An authenticator is required before public ranks and battles. A wallet is optional.</p>
          <form className="account" onSubmit={(event) => {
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
            <button className="ghost" type="submit">Log in</button>
          </form>
          <button className="ghost" onClick={() => void run(() => linkWallet(code, onChange, setNote))}>Sign in with wallet</button>
          <form onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              await api("/api/auth/verify", { method: "POST", body: { email, code } });
              setNote("Email verified. Log in next.");
            });
          }}>
            <label>Verification code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" /></label>
            <button className="ghost" type="submit">Verify email</button>
          </form>
        </>
      )}
      {note ? <p className="note">{note}</p> : null}
      {error ? <p className="err">{error}</p> : null}
      <section>
        <h2>Public board</h2>
        <p className="note">Only players with an authenticator appear here.</p>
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
    </main>
  );
}

async function linkWallet(code: string, onChange: () => Promise<void>, setNote: (note: string) => void) {
  const eth = (window as unknown as { ethereum?: EthereumProvider }).ethereum;
  if (!eth) throw new Error("No wallet in this browser.");
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const nonce = await api<{ message: string }>("/api/auth/wallet/nonce", { method: "POST" });
  const signature = await eth.request({ method: "personal_sign", params: [nonce.message, accounts[0]] });
  const result = await api<{ wallet?: string; user?: PublicUser }>("/api/auth/wallet", {
    method: "POST",
    body: { message: nonce.message, signature, code },
  });
  setNote(result.wallet ? `Linked ${result.wallet}` : "Signed in with the wallet.");
  await onChange();
}
