import { useEffect, useRef, useState } from "react";
import { isCorrect } from "../../cities/round";
import type { CityPack, Question } from "../../cities/types";
import { OverCity } from "../CityOverlay";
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
  const [settled, setSettled] = useState(false);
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
    if (choice === null) {
      setSettled(false);
      return;
    }
    const id = window.setTimeout(() => setSettled(true), reduced ? 0 : 700);
    return () => window.clearTimeout(id);
  }, [choice, index, reduced]);
  useEffect(() => {
    const landscape = window.matchMedia("(orientation: landscape)").matches;
    if (!landscape) return;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (!settled) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    document.querySelector(".quiz-row")?.scrollIntoView({ behavior, block: "start" });
  }, [settled, index, reduced]);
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

  const stamp = revealed ? (
    <div className={`stamp ${correct ? "good" : "bad"}`} aria-hidden="true">{correct ? "✓" : "×"}</div>
  ) : null;

  return (
    <main className="play">
      <p className="sr" role="status">{revealed ? (correct ? "Correct" : "Wrong") : ""}</p>
      {revealed ? <div key={`${question.id}-${pulse}`} className={`verdict ${correct ? "right" : "wrong"}`} aria-hidden="true" /> : null}
      {settled ? null : (
        <OverCity>
        <div className="quiz-overlay">
          <article className={`card ask ${revealed ? (correct ? "right" : "wrong") : ""}`}>
            <p className="note">{index + 1} / {round.length} · {question.topic} · keys 1–4</p>
            <h2>{question.prompt}</h2>
            {stamp}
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
          </article>
        </div>
        </OverCity>
      )}
      {settled ? (
        <div className="quiz-row">
          <article className={`card module ${correct ? "right" : "wrong"}`}>
            {stamp}
            <p className="fact">{question.fact}</p>
            <p className="note"><a href={question.sourceUrl}>Source</a></p>
            <button className="solid" onClick={advance}>{index + 1 >= round.length ? "See the city" : "Next"}</button>
          </article>
          <article className="card module">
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
          </article>
          <section className="card module map-module">
            <p className="legend">
              <span><i className="swatch check">✓</i> correct</span>
              <span><i className="swatch grey" /> missed</span>
            </p>
            <CityMap
              pack={pack}
              marks={marks}
              focusId={question.landmarkId}
              pulse={pulse}
              reducedMotion={reduced}
            />
            <p className="note">{landmark?.pinNote ?? "OpenStreetMap. Checks stay. A later right answer clears a miss."}</p>
          </section>
        </div>
      ) : null}
    </main>
  );
}
