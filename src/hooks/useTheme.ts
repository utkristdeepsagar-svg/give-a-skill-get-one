import { useCallback, useEffect, useState } from "react";

export type SkillSwapTheme = "cream" | "lavender" | "plum";

const THEME_STORAGE_KEY = "skillswap_theme_v1";
const VALID_THEMES: SkillSwapTheme[] = ["cream", "lavender", "plum"];

export function useTheme() {
  const [theme, setThemeState] = useState<SkillSwapTheme>("lavender");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let nextTheme: SkillSwapTheme = "lavender";
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored && VALID_THEMES.includes(stored as SkillSwapTheme)) {
        nextTheme = stored as SkillSwapTheme;
      }
    } catch {
      // Keep the default theme when browser storage is unavailable.
    }
    setThemeState(nextTheme);
    document.documentElement.dataset["theme"] = nextTheme;
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset["theme"] = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Theme changes still apply for this session.
    }
  }, [ready, theme]);

  const setTheme = useCallback((next: SkillSwapTheme) => {
    setThemeState(next);
  }, []);

  return { theme, setTheme };
}
