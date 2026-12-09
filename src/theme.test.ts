import { describe, expect, it } from "vitest";
import { nextTheme, resolveTheme } from "./theme";

describe("resolveTheme", () => {
  it("follows a dark system preference when nothing is saved", () => {
    expect(resolveTheme(null, true)).toBe("dark");
  });

  it("follows a light system preference when nothing is saved", () => {
    expect(resolveTheme(null, false)).toBe("light");
  });

  it("keeps a saved light choice even when the system is dark", () => {
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("keeps a saved dark choice even when the system is light", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("ignores an unrecognized saved value", () => {
    expect(resolveTheme("sepia", true)).toBe("dark");
  });
});

describe("nextTheme", () => {
  it("toggles between light and dark", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("light");
  });
});
