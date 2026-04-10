/**
 * Shared Chart.js options (wire to Chart global in chart modules).
 * @param {boolean} isDark
 */
export function getDefaultChartOptions(isDark = false) {
  const text = isDark ? "#e2e8f0" : "#475569";
  const grid = isDark ? "rgba(148, 163, 184, 0.2)" : "rgba(148, 163, 184, 0.35)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: text },
      },
    },
    scales: {
      x: {
        ticks: { color: text },
        grid: { color: grid },
      },
      y: {
        ticks: { color: text },
        grid: { color: grid },
      },
    },
  };
}

export function destroyChartIfExists(chart) {
  if (chart && typeof chart.destroy === "function") {
    chart.destroy();
  }
}
