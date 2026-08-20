import { useEffect, useState } from "react";

const STORAGE_KEY = "gh-dash-theme";

function getInitialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Returns [theme, setTheme, themeTick]. themeTick increments on every theme
// change so chart components can force a re-render with fresh colors.
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [themeTick, setThemeTick] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(STORAGE_KEY, theme);
    setThemeTick((t) => t + 1);
  }, [theme]);

  return [theme, setTheme, themeTick];
}
