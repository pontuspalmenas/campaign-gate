import { describe, expect, it } from "vitest";
import { parseTheme, readStoredTheme, storeTheme, THEME_STORAGE_KEY } from "./theme";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = { ...initial };
  return {
    values,
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null;
    },
    setItem(key: string, value: string) {
      values[key] = value;
    },
  };
}

describe("parseTheme", () => {
  it("uses light unless the stored value is dark", () => {
    expect(parseTheme(null)).toBe("light");
    expect(parseTheme(undefined)).toBe("light");
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("DARK")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
  });
});

describe("theme storage", () => {
  it("reads light when nothing has been stored", () => {
    expect(readStoredTheme(memoryStorage())).toBe("light");
  });

  it("reads a stored dark choice and ignores other keys", () => {
    const storage = memoryStorage({ [THEME_STORAGE_KEY]: "dark", other: "light" });
    expect(readStoredTheme(storage)).toBe("dark");
  });

  it("falls back to light when storage throws", () => {
    expect(
      readStoredTheme({
        getItem() {
          throw new Error("denied");
        },
      }),
    ).toBe("light");
  });

  it("writes the theme key and swallows storage failures", () => {
    const storage = memoryStorage();
    storeTheme(storage, "dark");
    expect(storage.values[THEME_STORAGE_KEY]).toBe("dark");

    expect(() =>
      storeTheme(
        {
          setItem() {
            throw new Error("denied");
          },
        },
        "dark",
      ),
    ).not.toThrow();
  });
});
