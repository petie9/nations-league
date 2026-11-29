const rawFormatter = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const comparableRawFormatter = new Intl.NumberFormat("en", { maximumFractionDigits: 2, useGrouping: false });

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
  if (numericValue(value.rawValue) === null) return "Not available";
  return `${formatValue(value.rawValue)} (${ordinal(value.percentile)})`;
}

function greater(a, b) {
  if (a === null || b === null || a === b) return null;
  return a > b ? "playerA" : "playerB";
}

function comparableRaw(value) {
  const number = numericValue(value);
  return number === null ? null : Number(comparableRawFormatter.format(number));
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
    percentileWinners: metrics.map((metric) => greater(
      formatPercentile(metric.playerA.percentile),
      formatPercentile(metric.playerB.percentile),
    )),
    rawRows: metrics.map((metric) => ({
      label: metric.label,
      playerA: comparisonValue(metric.playerA),
      playerB: comparisonValue(metric.playerB),
      greater: greater(comparableRaw(metric.playerA.rawValue), comparableRaw(metric.playerB.rawValue)),
    })),
  };
}

function formatPercentile(value) {
  const number = numericValue(value);
  return number === null ? null : Math.round(number * 10) / 10;
}
