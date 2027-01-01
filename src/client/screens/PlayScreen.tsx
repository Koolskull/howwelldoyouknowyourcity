import { useEffect, useRef, useState } from "react";
import { isCorrect } from "../../cities/round";
import type { CityPack, Question } from "../../cities/types";
import { CityMap } from "../map/CityMap";
import { keepGoing } from "../readings";
import type { MapMark } from "../../shared/marks";
import { useFaceButtons } from "../useControls";

export type PlayPick = {
  questionId: string;
  landmarkId: string;
  choice: number;
  correct: boolean;
  at: number;
};

export function PlayScreen({
  pack,
  round,
  marks,
  reduced,
  onAttempt,
  onFinish,
}: {
  pack: CityPack;
  round: Question[];
  marks: MapMark[];
  reduced: boolean;
  onAttempt: (pick: PlayPick) => void;
  onFinish: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [pulse, setPulse] = useState(0);
  const question = round[index];

  function answer(next: number) {
    if (!question || choice !== null || next < 0 || next > 3) return;
    const correct = isCorrect(question, next);
    setChoice(next);
    setPulse((current) => current + 1);
    onAttempt({
      questionId: question.id,
      landmarkId: question.landmarkId,
      choice: next,
      correct,
      at: Date.now(),
    });
  }

  const answerRef = useRef(answer);
  answerRef.current = answer;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const number = Number(event.key);
      if (number >= 1 && number <= 4) answerRef.current(number - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useFaceButtons((button) => answerRef.current(button));

  if (!question) return null;
  const landmark = pack.landmarks.find((item) => item.id === question.landmarkId);
  const revealed = choice !== null;
  const correct = revealed && isCorrect(question, choice);
  const readings = revealed ? keepGoing(question, landmark) : [];

  function advance() {
    if (index + 1 >= round.length) onFinish();
    else {
      setIndex((current) => current + 1);
      setChoice(null);
    }
  }

  return (
    <main className="play">
      <section className="map-pane">
        <p className="legend">
          <span><i className="swatch check">✓</i> correct</span>
          <span><i className="swatch grey" /> missed</span>
        </p>
        <CityMap
          pack={pack}
          marks={marks}
          focusId={revealed ? question.landmarkId : undefined}
          pulse={pulse}
          reducedMotion={reduced}
        />
        <p className="note">{landmark?.pinNote ?? "Top-down road map. Checks stay. A later right answer clears a miss."}</p>
      </section>
      <article className={`card ${revealed ? (correct ? "right" : "wrong") : ""}`}>
        <p className="note">{index + 1} / {round.length} · {question.topic} · keys 1–4</p>
        <h2>{question.prompt}</h2>
        {correct ? <div className="stamp" aria-label="Correct">✓</div> : null}
        <div className="choices">
          {question.choices.map((label, choiceIndex) => {
            const mine = choice === choiceIndex;
            const showRight = revealed && choiceIndex === question.correct;
            const showWrong = revealed && mine && !correct;
            return (
              <button
                key={label}
                className={`choice ${showRight ? "good" : ""} ${showWrong ? "bad" : ""}`}
                disabled={revealed}
                onClick={() => answer(choiceIndex)}
              >
                {choiceIndex + 1}. {label}
                {showRight ? " ✓" : ""}
              </button>
            );
          })}
        </div>
        {revealed ? (
          <>
            <p className="fact">{question.fact}</p>
            <p className="note"><a href={question.sourceUrl}>Source</a></p>
            <h3>Keep going</h3>
            <ul className="readings">
              {readings.map((reading) => (
                <li key={reading.url}>
                  <a href={reading.url}>
                    <span className="kind">{reading.kind}</span>
                    {reading.title}
                  </a>
                  <span className="note">{reading.note}</span>
                </li>
              ))}
            </ul>
            <button className="solid" onClick={advance}>{index + 1 >= round.length ? "See the city" : "Next"}</button>
          </>
        ) : null}
      </article>
    </main>
  );
}
