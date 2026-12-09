import { describe, expect, it } from "vitest";
// @ts-expect-error Node's fs types are not installed. This test runs in Node.
import { readFileSync } from "node:fs";
import { contrastRatio } from "./contrast";
import {
  THEME_STORAGE_KEY,
  applyTheme,
  readStoredTheme,
  themeFromStoredValue,
  writeStoredTheme,
} from "./theme";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
  };
}

describe("theme storage", () => {
  it("treats only the dark value as dark", () => {
    expect(themeFromStoredValue("dark")).toBe("dark");
    expect(themeFromStoredValue("light")).toBe("light");
    expect(themeFromStoredValue(null)).toBe("light");
    expect(themeFromStoredValue("Dark")).toBe("light");
    expect(themeFromStoredValue("")).toBe("light");
  });

  it("reads and writes the campaign-gate-theme key", () => {
    const storage = memoryStorage();
    expect(readStoredTheme(storage)).toBe("light");
    writeStoredTheme(storage, "dark");
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(readStoredTheme(storage)).toBe("dark");
  });

  it("stays on light when storage is missing or throws", () => {
    expect(readStoredTheme(null)).toBe("light");
    expect(
      readStoredTheme({
        getItem() {
          throw new Error("denied");
        },
        setItem() {},
      }),
    ).toBe("light");
  });

  it("sets the theme attribute on the document root", () => {
    const root = { dataset: {} as { theme?: string } };
    applyTheme("dark", root);
    expect(root.dataset.theme).toBe("dark");
    applyTheme("light", root);
    expect(root.dataset.theme).toBe("light");
  });
});

describe("dark chrome contrast", () => {
  const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  const dark = css.match(/html\[data-theme="dark"\]\s*\{([^}]+)\}/)?.[1] ?? "";

  function token(name: string): string {
    const value = dark.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
    if (!value) throw new Error(`Missing ${name} in the dark theme`);
    return value;
  }

  it("keeps body text and the wordmark at 4.5:1 on the dark paper", () => {
    const paper = token("--paper");
    const card = token("--card");
    expect(contrastRatio(token("--ink"), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(token("--muted"), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(token("--muted"), card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(token("--signal"), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#c4371a", paper)).toBeLessThan(4.5);
    expect(contrastRatio(token("--publish-ink"), token("--publish-bg"))).toBeGreaterThanOrEqual(4.5);
  });

  it("does not recolor the hero canvas", () => {
    expect(dark).not.toMatch(/--hero-paper|--hero-ink|--hero-muted/);
    expect(css).toMatch(/--hero-paper:\s*#f7f4ef/);
    expect(css).toMatch(/--hero-ink:\s*#1c1c1c/);
    expect(css).toMatch(/--hero-muted:\s*#5f584f/);
  });
});
