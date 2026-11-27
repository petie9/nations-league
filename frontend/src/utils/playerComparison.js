function formatValue(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "Not available";
  }
  return new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(Number(value));
}

function ordinal(value) {
  const rounded = Math.round(Number(value) * 10) / 10;
  const whole = Math.floor(rounded);
  const mod100 = whole % 100;
  const suffix = !Number.isInteger(rounded)
    ? "th"
    : mod100 >= 11 && mod100 <= 13
    ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" }[whole % 10] || "th");
  return `${Number.isInteger(rounded) ? whole : rounded}${suffix} percentile`;
}

function comparisonValue(value) {
  if (value.rawValue === null || value.rawValue === undefined) return "Not available";
  return `${formatValue(value.rawValue)} (${ordinal(value.percentile)})`;
}

export function createPlayerComparisonModel(comparison) {
  const metrics = comparison.metrics || [];
  return {
    chart: {
      labels: metrics.map((metric) => metric.label),
      datasets: [
        {
          label: comparison.playerA.playerName,
          data: metrics.map((metric) => formatPercentile(metric.playerA.percentile)),
          borderColor: "#176b70",
          backgroundColor: "rgb(23 107 112 / 18%)",
          pointBackgroundColor: "#176b70",
        },
        {
          label: comparison.playerB.playerName,
          data: metrics.map((metric) => formatPercentile(metric.playerB.percentile)),
          borderColor: "#e76f51",
          backgroundColor: "rgb(231 111 81 / 18%)",
          pointBackgroundColor: "#e76f51",
        },
      ],
    },
    rawRows: metrics.map((metric) => ({
      label: metric.label,
      playerA: comparisonValue(metric.playerA),
      playerB: comparisonValue(metric.playerB),
    })),
  };
}

function formatPercentile(value) {
  if (value === null || value === undefined) return null;
  return Math.round(Number(value) * 10) / 10;
}
