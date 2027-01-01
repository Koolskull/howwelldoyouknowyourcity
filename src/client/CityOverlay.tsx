import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function useLandscape(): boolean {
  const [landscape, setLandscape] = useState(() => window.matchMedia("(orientation: landscape)").matches);
  useEffect(() => {
    const media = window.matchMedia("(orientation: landscape)");
    const onChange = () => setLandscape(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return landscape;
}

export function OverCity({ children }: { children: ReactNode }) {
  const landscape = useLandscape();
  const [band, setBand] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    setBand(document.querySelector(".city-band"));
  }, []);
  if (landscape && band) return createPortal(children, band);
  return children;
}
