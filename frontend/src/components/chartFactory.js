import Chart from "chart.js/auto";

const chartInstances = new WeakMap();

export function destroyChart(canvas) {
  chartInstances.get(canvas)?.destroy();
  chartInstances.delete(canvas);
}

export function renderChart(canvas, tableContainer, chartData, options = {}) {
  destroyChart(canvas);
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", options.title || "Statistical chart");
  if (options.includeDataTable === false) {
    canvas.removeAttribute("aria-describedby");
    canvas.setAttribute(
      "aria-description",
      options.accessibleDescription || "Interactive chart. Use the chart title and axes to understand the data.",
    );
    tableContainer.replaceChildren();
  } else {
    canvas.removeAttribute("aria-description");
    canvas.setAttribute("aria-describedby", tableContainer.id);
  }

  const type = options.type || "bar";
  canvas.dataset.chartType = type;
  let scales = {};
  if (type === "radar") {
    scales = {
      r: {
        beginAtZero: true,
        min: 0,
        max: 100,
        ticks: { stepSize: 25 },
        pointLabels: { font: { size: 12 } },
      },
    };
  } else if (type !== "doughnut") {
    const y = {
      beginAtZero: options.yAxisBeginAtZero ?? true,
      reverse: options.yAxisReverse ?? false,
      title: { display: Boolean(options.yAxisTitle), text: options.yAxisTitle || "" },
    };
    const x = options.xAxisTitle
      ? { title: { display: true, text: options.xAxisTitle } }
      : null;
    if (options.yAxisMin !== undefined) y.min = options.yAxisMin;
    if (options.yAxisMax !== undefined) y.max = options.yAxisMax;
    if (options.yAxisStepSize !== undefined) y.ticks = { stepSize: options.yAxisStepSize };
    scales = { ...(x ? { x } : {}), y };
  }

  const chart = new Chart(canvas, {
    type,
    data: {
      labels: chartData.labels,
      datasets: chartData.datasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: { display: true, text: options.title || "" },
        legend: { display: type === "doughnut" || chartData.datasets.length > 1 },
      },
      scales,
    },
  });

  if (options.includeDataTable !== false) {
    tableContainer.replaceChildren(createAccessibleDataTable(chartData, options.title));
  }
  chartInstances.set(canvas, chart);
  return chart;
}

export function createAccessibleDataTable(chartData, title = "Chart data") {
  const table = document.createElement("table");
  const caption = document.createElement("caption");
  caption.textContent = `${title} data`;
  table.append(caption);

  const head = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const label of ["Category", ...chartData.datasets.map((dataset) => dataset.label)]) {
    const header = document.createElement("th");
    header.scope = "col";
    header.textContent = label;
    headerRow.append(header);
  }
  head.append(headerRow);
  table.append(head);

  const body = document.createElement("tbody");
  chartData.labels.forEach((label, index) => {
    const row = document.createElement("tr");
    const category = document.createElement("th");
    category.scope = "row";
    category.textContent = label;
    row.append(category);
    for (const dataset of chartData.datasets) {
      const cell = document.createElement("td");
      const value = dataset.data[index];
      cell.textContent = value === null || value === undefined ? "Not available" : String(value);
      row.append(cell);
    }
    body.append(row);
  });
  table.append(body);
  return table;
}
