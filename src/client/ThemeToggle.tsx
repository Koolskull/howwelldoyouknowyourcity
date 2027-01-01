import { useTheme } from "./theme";

function Sun() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Moon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M14.6 3.2a7.1 7.1 0 1 0 6.2 10.5A6.3 6.3 0 0 1 14.6 3.2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ThemeToggle() {
  const [theme, choose] = useTheme();
  const next = theme === "light" ? "dark" : "light";
  return (
    <button className="theme-toggle" type="button" aria-label={next === "dark" ? "Dark mode" : "Light mode"} onClick={() => choose(next)}>
      {theme === "light" ? <Sun /> : <Moon />}
    </button>
  );
}

export function CityCorner({ name, fixed = false }: { name: string; fixed?: boolean }) {
  return (
    <div className={fixed ? "city-corner city-corner-fixed" : "city-corner"}>
      <p className="script">{name}</p>
      <ThemeToggle />
    </div>
  );
}
