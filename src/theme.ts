export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "campaign-gate-theme";

/** Anything other than an explicit dark choice stays on the paper theme. */
export function parseTheme(value: string | null | undefined): Theme {
  return value === "dark" ? "dark" : "light";
}

export function readStoredTheme(storage: Pick<Storage, "getItem">): Theme {
  try {
    return parseTheme(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "light";
  }
}

export function storeTheme(storage: Pick<Storage, "setItem">, theme: Theme): void {
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private browsing can reject storage. The in-memory theme still applies.
  }
}
