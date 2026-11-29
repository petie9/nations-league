const rawFormatter = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function numericValue(value) {
  if ((typeof value !== "number" && typeof value !== "string")
    || (typeof value === "string" && value.trim() === "")) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function formatValue(value) {
  const number = numericValue(value);
  if (number === null) {
    return "Not available";
  }
  return rawFormatter.format(number);
}

function formatPercentileDescription(value) {
  const percentile = formatPercentile(value);
  return percentile === null ? "not available" : `${rawFormatter.format(percentile)}/100`;
}

export function createPlayerComparisonModel(comparison) {
  const metrics = comparison.metrics || [];
  const percentileDescription = `Percentile profile for ${comparison.playerA.playerName} and ${comparison.playerB.playerName}. ${
    metrics.map((metric) => `${metric.label}: ${comparison.playerA.playerName} ${
      formatPercentileDescription(metric.playerA.percentile)
    }, ${comparison.playerB.playerName} ${formatPercentileDescription(metric.playerB.percentile)}.`).join(" ")
  }`;
  const percentileDatasets = [
    {
      label: comparison.playerA.playerName,
      data: metrics.map((metric) => formatPercentile(metric.playerA.percentile)),
      backgroundColor: "#176b70",
      borderColor: "#176b70",
    },
    {
      label: comparison.playerB.playerName,
      data: metrics.map((metric) => formatPercentile(metric.playerB.percentile)),
      backgroundColor: "#e76f51",
      borderColor: "#e76f51",
    },
  ];
  const playerDatasets = (metric, valueKey) => [
    {
      label: metric.label,
      data: [
        numericValue(metric.playerA[valueKey]),
        numericValue(metric.playerB[valueKey]),
      ],
      backgroundColor: ["#176b70", "#e76f51"],
      borderColor: ["#176b70", "#e76f51"],
    },
  ];
  return {
    chart: {
      labels: metrics.map((metric) => metric.label),
      datasets: percentileDatasets.map((dataset, index) => ({
        ...dataset,
        backgroundColor: index === 0 ? "rgb(23 107 112 / 18%)" : "rgb(231 111 81 / 18%)",
        pointBackgroundColor: dataset.borderColor,
      })),
    },
    percentileChart: {
      labels: metrics.map((metric) => metric.label),
      datasets: percentileDatasets,
    },
    radarDescription: percentileDescription,
    percentileDescription,
    rawCharts: metrics.map((metric) => ({
      key: metric.key,
      label: metric.label,
      accessibleDescription: `${metric.label} totals: ${comparison.playerA.playerName} ${
        formatValue(metric.playerA.rawValue)
      }, ${comparison.playerB.playerName} ${formatValue(metric.playerB.rawValue)}.`,
      chart: {
        labels: ["A", "B"],
        datasets: playerDatasets(metric, "rawValue"),
      },
    })),
  };
}

function formatPercentile(value) {
  const number = numericValue(value);
  return number === null ? null : Math.round(number * 10) / 10;
}
