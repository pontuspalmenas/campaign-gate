import { useEffect, useState } from "react";
import { campaign } from "./campaign";
import { Hero } from "./Hero";
import { ReleasePanel } from "./ReleasePanel";
import { readStoredTheme, storeTheme, type Theme } from "./theme";

export function App() {
  const [published, setPublished] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme(localStorage));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    storeTheme(localStorage, theme);
  }, [theme]);

  const dark = theme === "dark";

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
          aria-pressed={dark}
          onClick={() => setTheme(dark ? "light" : "dark")}
        >
          {dark ? "Light mode" : "Dark mode"}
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
