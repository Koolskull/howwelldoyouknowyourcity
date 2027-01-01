import type { CityPack, Question } from "../../cities/types";
import { CityMap } from "../map/CityMap";
import type { MapMark } from "../../shared/marks";
import type { PlayPick } from "./PlayScreen";

export function ScoreScreen({
  pack,
  round,
  picks,
  marks,
  reduced,
  note,
  rating,
  onAgain,
}: {
  pack: CityPack;
  round: Question[];
  picks: PlayPick[];
  marks: MapMark[];
  reduced: boolean;
  note: string;
  rating: number | null;
  onAgain: () => void;
}) {
  const right = picks.filter((pick) => pick.correct).length;

  return (
    <main className="score">
      <div className="score-top">
        <div>
          <p className="note">{pack.script}</p>
          <p className="big">{right} / {picks.length}</p>
        </div>
        <div>
          {rating !== null ? <p className="note">Solo rating {rating}</p> : null}
          <p className="note">{note}</p>
          <button className="solid" onClick={onAgain}>Play again</button>
        </div>
      </div>
      <CityMap
        pack={pack}
        marks={marks}
        focusId={[...picks].reverse().find((pick) => pick.correct)?.landmarkId}
        pulse={right}
        reducedMotion={reduced}
      />
      <ul className="results">
        {picks.map((pick) => {
          const question = round.find((item) => item.id === pick.questionId);
          return (
            <li key={pick.questionId} className={pick.correct ? "hit" : "miss"}>
              <b>{pick.correct ? "✓" : "–"}</b>
              <span>{question?.prompt}</span>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
