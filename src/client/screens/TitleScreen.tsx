import { useEffect, useState } from "react";
import type { CityPack } from "../../cities/types";
import { CityCorner } from "../ThemeToggle";

export function TitleScreen({
  pack,
  reduced,
  onPlay,
  onBattle,
  onAccount,
  onContribute,
}: {
  pack: CityPack;
  reduced: boolean;
  onPlay: () => void;
  onBattle: () => void;
  onAccount: () => void;
  onContribute: () => void;
}) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setFrame((current) => (current + 1) % pack.titleFrames.length), 180);
    return () => window.clearInterval(id);
  }, [pack.titleFrames.length, reduced]);
  const framePath = pack.titleFrames[reduced ? 0 : frame] ?? pack.titleFrames[0];
  const src = `${import.meta.env.BASE_URL}${framePath?.replace(/^\//, "") ?? ""}`;
  return (
    <main className="title-screen">
      <CityCorner name={pack.script} fixed />
      <img className="title-frame" src={src} alt={`How well do you know your city? ${pack.script}`} />
      <div className="title-actions">
        <button className="solid on-art" onClick={onPlay}>Play</button>
        <button className="solid on-art" onClick={onBattle}>Battle</button>
        <button className="solid on-art" onClick={onAccount}>Profile</button>
        <button className="solid on-art" onClick={onContribute}>Add a question</button>
      </div>
    </main>
  );
}
