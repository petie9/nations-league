import { normalizeMatchFilters } from "../utils/overview.js";

function createField(labelText, control) {
  const label = document.createElement("label");
  label.className = "filter-field";
  const caption = document.createElement("span");
  caption.textContent = labelText;
  label.append(caption, control);
  return label;
}

function createSelect(name, label, options, allLabel) {
  const select = document.createElement("select");
  select.name = name;
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = allLabel;
  select.append(allOption);
  for (const value of options) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  }
  return select;
}

export function createMatchFilters(container, {
  leagues = [],
  groups = [],
  teams = [],
  venues = [],
  values = {},
  fields = ["league", "group", "matchday", "dateFrom", "dateTo"],
  matchdays = null,
  onDraftChange,
  onReset,
  onApply,
} = {}) {
  const form = document.createElement("form");
  form.className = "filter-form";
  form.setAttribute("aria-label", "Filter tournament data");

  if (fields.includes("league")) {
    const league = createSelect("league", "league", leagues, "All leagues");
    league.value = values.league || "";
    form.append(createField("League", league));
  }
  if (fields.includes("group")) {
    const group = createSelect("group", "group", groups, "All groups");
    group.value = values.group || "";
    form.append(createField("Group", group));
  }
  if (fields.includes("status")) {
    const status = createSelect("status", "status", ["FINISHED", "UPCOMING"], "All statuses");
    status.value = values.status || "";
    form.append(createField("Match status", status));
  }
  if (fields.includes("teamId")) {
    const team = document.createElement("select");
    team.name = "teamId";
    const allTeams = document.createElement("option");
    allTeams.value = "";
    allTeams.textContent = "All teams";
    team.append(allTeams);
    for (const value of teams) {
      const option = document.createElement("option");
      option.value = String(value.teamId);
      option.textContent = `${value.teamName} (${value.teamCode})`;
      team.append(option);
    }
    team.value = values.teamId ?? "";
    form.append(createField("Team", team));
  }
  if (fields.includes("venueId")) {
    const venue = document.createElement("select");
    venue.name = "venueId";
    const allVenues = document.createElement("option");
    allVenues.value = "";
    allVenues.textContent = "All venues";
    venue.append(allVenues);
    for (const value of venues) {
      const option = document.createElement("option");
      option.value = String(value.venueId);
      option.textContent = `${value.stadiumName}${value.city ? ` — ${value.city}` : ""}`;
      venue.append(option);
    }
    venue.value = values.venueId ?? "";
    form.append(createField("Venue", venue));
  }
  if (fields.includes("matchday")) {
    const matchday = matchdays === null
      ? document.createElement("input")
      : createSelect("matchday", "matchday", matchdays, "All matchdays");
    if (matchdays === null) {
      matchday.type = "number";
      matchday.name = "matchday";
      matchday.min = "1";
      matchday.step = "1";
    }
    matchday.value = values.matchday ?? "";
    form.append(createField("Matchday", matchday));
  }
  for (const [key, labelText] of [["dateFrom", "From date"], ["dateTo", "To date"]]) {
    if (!fields.includes(key)) continue;
    const input = document.createElement("input");
    input.type = "date";
    input.name = key;
    input.value = values[key] || "";
    form.append(createField(labelText, input));
  }

  const actions = document.createElement("div");
  actions.className = "filter-actions";
  const validation = document.createElement("p");
  validation.className = "filter-validation";
  validation.setAttribute("role", "alert");
  const apply = document.createElement("button");
  apply.type = "submit";
  apply.textContent = "Apply filters";
  const clear = document.createElement("button");
  clear.type = "reset";
  clear.className = "button-secondary";
  clear.textContent = "Clear";
  actions.append(apply, clear);
  form.append(actions, validation);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formValues = Object.fromEntries(new FormData(form));
    try {
      const filters = normalizeMatchFilters(formValues);
      validation.textContent = "";
      onApply?.(filters);
    } catch (error) {
      validation.textContent = error.message;
    }
  });
  form.addEventListener("reset", () => {
    if (!onReset) queueMicrotask(() => onApply?.({}));
  });
  if (onReset) form.addEventListener("reset", (event) => {
    event.preventDefault();
    onReset();
  });
  if (onDraftChange) form.addEventListener("change", (event) => {
    if (event.target.name === "group" || event.target.name === "matchday") onDraftChange(event.target.name);
  });

  container.replaceChildren(form);
  return form;
}
