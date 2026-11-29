import Chart from "chart.js/auto";

const chartInstances = new WeakMap();

export const segmentValueLabelsPlugin = {
  id: "segmentValueLabels",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;

    ctx.save();
    ctx.font = "bold 12px sans-serif";
    ctx.textBaseline = "middle";
    const horizontal = chart.options && chart.options.indexAxis === "y";
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      if (!chart.isDatasetVisible(datasetIndex)) return;
      const meta = chart.getDatasetMeta(datasetIndex);
      meta.data.forEach((element, dataIndex) => {
        const value = dataset.data[dataIndex];
        if (!Number.isFinite(value)) return;

        if (horizontal) {
          const left = Math.min(element.x, element.base);
          const right = Math.max(element.x, element.base);
          const width = right - left;
          let x;
          if (value === 0) {
            x = left + 4;
            ctx.fillStyle = "#20252b";
            ctx.textAlign = "left";
          } else if (width >= 34) {
            x = (left + right) / 2;
            ctx.fillStyle = "#fff";
            ctx.textAlign = "center";
          } else if (right + 30 < chartArea.right) {
            x = right + 4;
            ctx.fillStyle = "#20252b";
            ctx.textAlign = "left";
          } else {
            x = left - 4;
            ctx.fillStyle = "#20252b";
            ctx.textAlign = "right";
          }
          ctx.fillText(String(value), x, element.y);
          return;
        }

        const isZero = value === 0;
        const top = Math.min(element.y, element.base);
        const bottom = Math.max(element.y, element.base);
        ctx.fillStyle = isZero ? "#20252b" : "#fff";
        ctx.textAlign = "center";
        ctx.fillText(
          String(value),
          element.x,
          isZero ? chartArea.bottom - 8 : (top + bottom) / 2,
        );
      });
    });
    ctx.restore();
  },
};

export function destroyChart(canvas) {
  chartInstances.get(canvas)?.destroy();
  chartInstances.delete(canvas);
  canvas.removeAttribute("data-chart-type");
  canvas.removeAttribute("aria-label");
  canvas.removeAttribute("aria-describedby");
  canvas.removeAttribute("aria-description");
}

export function createChartScales(type, options = {}) {
  if (type === "radar") {
    return {
      r: {
        beginAtZero: true,
        min: 0,
        max: 100,
        ticks: { stepSize: 25 },
        pointLabels: { font: { size: 12 } },
      },
    };
  }
  if (type === "doughnut") return {};

  if (options.indexAxis === "y") {
    const x = {
      beginAtZero: options.xAxisBeginAtZero ?? true,
      reverse: options.xAxisReverse ?? false,
      title: { display: Boolean(options.xAxisTitle), text: options.xAxisTitle || "" },
    };
    const y = {
      title: { display: Boolean(options.yAxisTitle), text: options.yAxisTitle || "" },
    };
    if (options.stacked) {
      x.stacked = true;
      y.stacked = true;
    }
    if (options.xAxisMin !== undefined) x.min = options.xAxisMin;
    if (options.xAxisMax !== undefined) x.max = options.xAxisMax;
    if (options.xAxisStepSize !== undefined) x.ticks = { stepSize: options.xAxisStepSize };
    return { x, y };
  }

  const y = {
    beginAtZero: options.yAxisBeginAtZero ?? true,
    reverse: options.yAxisReverse ?? false,
    title: { display: Boolean(options.yAxisTitle), text: options.yAxisTitle || "" },
  };
  const x = options.xAxisTitle
    ? { title: { display: true, text: options.xAxisTitle } }
    : null;
  const scales = {};
  if (options.stacked) {
    y.stacked = true;
    if (x) x.stacked = true;
    else scales.x = { stacked: true };
  }
  if (options.yAxisMin !== undefined) y.min = options.yAxisMin;
  if (options.yAxisMax !== undefined) y.max = options.yAxisMax;
  if (options.yAxisStepSize !== undefined) y.ticks = { stepSize: options.yAxisStepSize };
  return { ...scales, ...(x ? { x } : {}), y };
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
  const scales = createChartScales(type, options);
  const plugins = options.showSegmentValues ? [segmentValueLabelsPlugin] : [];
  if (type === "doughnut" && options.centerOverlay) {
    const overlay = options.centerOverlay;
    const positionOverlay = (chart) => {
      const arc = chart.getDatasetMeta(0).data[0];
      if (!arc) return;
      const { x, y, innerRadius } = arc.getProps(["x", "y", "innerRadius"], true);
      if (!Number.isFinite(innerRadius) || innerRadius <= 0) return;
      const size = innerRadius * Math.SQRT2 * 0.96;
      overlay.style.left = `${canvas.offsetLeft + x}px`;
      overlay.style.top = `${canvas.offsetTop + y}px`;
      overlay.style.width = `${size}px`;
      overlay.style.height = `${size}px`;
      overlay.style.visibility = "visible";
      overlay.dataset.centerX = String(x);
      overlay.dataset.centerY = String(y);
      overlay.dataset.innerRadius = String(innerRadius);
    };
    plugins.push({ id: "centerOverlay", afterUpdate: positionOverlay, afterDatasetsDraw: positionOverlay });
  }

  const chart = new Chart(canvas, {
    type,
    data: {
      labels: chartData.labels,
      datasets: chartData.datasets,
    },
    plugins,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: options.indexAxis || "x",
      ...(options.centerOverlay && type === "doughnut" ? { cutout: "82%" } : {}),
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
