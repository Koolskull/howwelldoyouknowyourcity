import { useState } from "react";

export type ThemeName = "light" | "dark";

const KEY = "hw-theme";

export function currentTheme(): ThemeName {
  const saved = document.documentElement.dataset.theme;
  if (saved === "light" || saved === "dark") return saved;
  return "light";
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f3f3f3" : "#000000");
  localStorage.setItem(KEY, theme);
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeName>(currentTheme);

  function choose(next: ThemeName) {
    applyTheme(next);
    setTheme(next);
  }

  return [theme, choose] as const;
}
