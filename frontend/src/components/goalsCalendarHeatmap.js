const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatMonth(value) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}-01T00:00:00.000Z`));
}

function createCalendarMonth(month, days, detail) {
  const monthSection = createElement("section", "goals-calendar-month");
  monthSection.append(createElement("h3", "goals-calendar-month-title", formatMonth(month)));
  const grid = createElement("div", "goals-calendar-grid");
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", `Daily goals in ${formatMonth(month)}`);

  for (const weekday of WEEKDAYS) {
    const heading = createElement("span", "goals-calendar-weekday", weekday);
    heading.setAttribute("aria-hidden", "true");
    grid.append(heading);
  }

  const firstDay = new Date(`${days[0].date}T00:00:00.000Z`).getUTCDay();
  for (let index = 0; index < firstDay; index += 1) {
    const spacer = createElement("span", "goals-calendar-spacer");
    spacer.setAttribute("aria-hidden", "true");
    grid.append(spacer);
  }

  for (const day of days) {
    const label = `${day.date}: ${day.goals} ${day.goals === 1 ? "goal" : "goals"}`;
    const cell = createElement("button", `goals-calendar-day goals-calendar-level-${day.level}`);
    cell.type = "button";
    cell.dataset.date = day.date;
    cell.dataset.goals = String(day.goals);
    cell.dataset.level = String(day.level);
    cell.setAttribute("aria-label", label);
    cell.title = label;
    const time = createElement("time", "goals-calendar-day-number", String(day.dayOfMonth));
    time.dateTime = day.date;
    cell.append(time, createElement("span", "goals-calendar-day-total", String(day.goals)));
    const showDetails = () => {
      detail.textContent = label;
    };
    cell.addEventListener("mouseenter", showDetails);
    cell.addEventListener("focus", showDetails);
    cell.addEventListener("click", showDetails);
    grid.append(cell);
  }

  monthSection.append(grid);
  return monthSection;
}

export function renderGoalsCalendarHeatmap(container, model) {
  container.replaceChildren();
  if (model.state !== "ready") {
    const empty = createElement(
      "p",
      "goals-calendar-empty",
      "No dated completed-match goals are available for this filter selection.",
    );
    empty.setAttribute("role", "status");
    container.append(empty);
    return () => container.replaceChildren();
  }

  container.append(createElement(
    "p",
    "goals-calendar-note",
    "Each day shows the combined goals scored by all teams; darker colors indicate more goals.",
  ));
  const detail = createElement("p", "goals-calendar-detail", "Focus or point to a day to view its total.");
  detail.setAttribute("aria-live", "polite");
  container.append(detail);

  const daysByMonth = new Map();
  for (const day of model.days) {
    const month = day.date.slice(0, 7);
    if (!daysByMonth.has(month)) daysByMonth.set(month, []);
    daysByMonth.get(month).push(day);
  }
  for (const [month, days] of daysByMonth) {
    container.append(createCalendarMonth(month, days, detail));
  }

  const legend = createElement("ul", "goals-calendar-legend");
  legend.setAttribute("aria-label", "Goals color legend");
  for (const item of model.legend) {
    const entry = createElement("li", "goals-calendar-legend-item");
    const swatch = createElement("span", `goals-calendar-swatch goals-calendar-level-${item.level}`);
    swatch.setAttribute("aria-hidden", "true");
    entry.append(swatch, createElement("span", "", item.label));
    legend.append(entry);
  }
  container.append(legend);
  return () => container.replaceChildren();
}
