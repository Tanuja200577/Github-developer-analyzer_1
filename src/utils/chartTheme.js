export function getThemeColors() {
  const dark = document.documentElement.classList.contains("dark");
  return {
    text: dark ? "#e7ebf3" : "#10151c",
    muted: dark ? "#8a94a6" : "#5b6675",
    grid: dark ? "#232a38" : "#e3e7ed",
  };
}

export const CHART_PALETTE = ["#5b4fe0", "#f0b429", "#3ab7a0", "#e5484d", "#3b82f6", "#a855f7", "#f59e0b", "#10b981"];
