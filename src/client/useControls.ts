import { useEffect, useRef, useState } from "react";
import { stagePointer } from "./stage/CityStage";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function bindStagePointer(reduced: boolean) {
  stagePointer.reduced = reduced;
  const onMove = (event: PointerEvent) => {
    stagePointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    stagePointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onMove);
  let frame = 0;
  const tick = () => {
    const pad = [...(navigator.getGamepads?.() ?? [])].find((item) => item);
    if (pad) {
      const x = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0]! : 0;
      const y = Math.abs(pad.axes[1] ?? 0) > 0.18 ? -pad.axes[1]! : 0;
      if (x || y) {
        stagePointer.x = x;
        stagePointer.y = y;
      }
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onMove);
  };
}

export function useFaceButtons(onButton: (index: number) => void) {
  const handler = useRef(onButton);
  handler.current = onButton;
  useEffect(() => {
    const held = [false, false, false, false];
    let frame = 0;
    const tick = () => {
      const pad = [...(navigator.getGamepads?.() ?? [])].find((item) => item);
      if (pad) {
        for (let i = 0; i < 4; i++) {
          const down = !!pad.buttons[i]?.pressed;
          if (down && !held[i]) handler.current(i);
          held[i] = down;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
}
