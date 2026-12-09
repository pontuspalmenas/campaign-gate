export const THEME_STORAGE_KEY = "campaign-gate-theme";

export type Theme = "light" | "dark";

type ThemeStorage = Pick<Storage, "getItem" | "setItem">;
type ThemeRoot = { dataset: { theme?: string } };

export function themeFromStoredValue(value: string | null | undefined): Theme {
  return value === "dark" ? "dark" : "light";
}

export function readStoredTheme(storage: ThemeStorage | null = browserStorage()): Theme {
  if (!storage) return "light";
  try {
    return themeFromStoredValue(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "light";
  }
}

export function writeStoredTheme(storage: ThemeStorage, theme: Theme): void {
  storage.setItem(THEME_STORAGE_KEY, theme);
}

export function persistTheme(theme: Theme): void {
  const storage = browserStorage();
  if (!storage) return;
  try {
    writeStoredTheme(storage, theme);
  } catch {
    // Private mode and quota errors should not block the toggle.
  }
}

export function applyTheme(
  theme: Theme,
  root: ThemeRoot = document.documentElement,
): void {
  root.dataset.theme = theme;
}

export function applyStoredTheme(): Theme {
  const theme = readStoredTheme();
  applyTheme(theme);
  return theme;
}

function browserStorage(): ThemeStorage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}
