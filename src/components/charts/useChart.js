import { useEffect } from "react";
import { Chart } from "chart.js";

// Creates a Chart.js instance on the given canvas ref and destroys it on
// cleanup or whenever the chart's data/type changes.
export function useChart(ref, config) {
  useEffect(() => {
    if (!ref.current) return;
    const chart = new Chart(ref.current, config);
    return () => chart.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(config.data), config.type]);
}
