import { useState } from "react";
import { campaign } from "./campaign";
import { Hero } from "./Hero";
import { ReleasePanel } from "./ReleasePanel";
import { applyTheme, readInitialTheme, type Theme } from "./theme";

export function App() {
  const [published, setPublished] = useState(false);
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next, true);
  }

  return (
    <div className="app">
      <header>
        <div>
          <p className="mark">Campaign Gate</p>
          <h1>Preflight a hero before it ships</h1>
          <p className="lede">
            One seasonal homepage, checked before it leaves the building.
          </p>
        </div>
        <button
          type="button"
          className="theme-toggle"
          aria-pressed={theme === "dark"}
          onClick={toggleTheme}
        >
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </header>
      <main className="stage">
        <Hero campaign={campaign} />
        <ReleasePanel
          campaign={campaign}
          published={published}
          onPublish={() => setPublished(true)}
        />
      </main>
    </div>
  );
}
