import { useState } from "react";
import { campaign } from "./campaign";
import { Hero } from "./Hero";
import { ReleasePanel } from "./ReleasePanel";
import { ThemeToggle } from "./ThemeToggle";

export function App() {
  const [published, setPublished] = useState(false);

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
        <ThemeToggle />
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
