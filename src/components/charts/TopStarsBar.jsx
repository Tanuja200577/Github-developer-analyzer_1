import { useRef } from "react";
import { useChart } from "./useChart.js";
import { getThemeColors } from "../../utils/chartTheme.js";

export default function TopStarsBar({ repos, themeKey }) {
  const ref = useRef(null);
  const top = [...repos].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0)).slice(0, 6);
  const colors = getThemeColors();

  const config = {
    type: "bar",
    data: {
      labels: top.map((r) => r.name),
      datasets: [{ label: "Stars", data: top.map((r) => r.stargazers_count || 0), backgroundColor: "#5b4fe0", borderRadius: 6 }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: colors.muted, font: { family: "IBM Plex Mono", size: 10 } }, grid: { display: false } },
        y: { ticks: { color: colors.muted }, grid: { color: colors.grid } },
      },
      maintainAspectRatio: false,
    },
  };

  useChart(ref, config);
  return <canvas ref={ref} key={themeKey} />;
}
