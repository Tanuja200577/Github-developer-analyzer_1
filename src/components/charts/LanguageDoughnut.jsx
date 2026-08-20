import { useRef } from "react";
import { useChart } from "./useChart.js";
import { getThemeColors, CHART_PALETTE } from "../../utils/chartTheme.js";

export default function LanguageDoughnut({ distribution, themeKey }) {
  const ref = useRef(null);
  const colors = getThemeColors();

  const config = {
    type: "doughnut",
    data: {
      labels: distribution.map((d) => d[0]),
      datasets: [{ data: distribution.map((d) => d[1]), backgroundColor: CHART_PALETTE, borderWidth: 0 }],
    },
    options: {
      plugins: { legend: { position: "right", labels: { color: colors.text, boxWidth: 12, font: { family: "Inter" } } } },
      maintainAspectRatio: false,
    },
  };

  useChart(ref, config);
  return <canvas ref={ref} key={themeKey} />;
}
