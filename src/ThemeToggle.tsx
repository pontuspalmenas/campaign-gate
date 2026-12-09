import { useState } from "react";
import {
  applyTheme,
  persistTheme,
  readStoredTheme,
  type Theme,
} from "./theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme());

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    persistTheme(next);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={theme === "dark"}
      onClick={toggle}
    >
      Dark mode
    </button>
  );
}
