import { getPlayers } from "../api/players.js";
import { normalizePlayerFilters } from "../utils/playerFilters.js";

const PAGE_SIZE = 50;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function field(labelText, control) {
  const label = node("label", "filter-field");
  label.append(node("span", "", labelText), control);
  return label;
}

function addOptions(select, values, placeholder) {
  const empty = node("option", "", placeholder);
  empty.value = "";
  select.append(empty);
  for (const value of values) {
    const option = node("option", "", value);
    option.value = value;
    select.append(option);
  }
}

export function createPlayerSelector(container, {
  id,
  label,
  countries,
  positions,
  onSelect,
}) {
  const section = node("section", "panel player-selector");
  section.append(node("h2", "", label));
  const form = node("form", "filter-form");
  form.setAttribute("aria-label", `Filter ${label} candidates`);

  const country = document.createElement("select");
  country.name = "countryCode";
  addOptions(country, countries, "All countries");
  const position = document.createElement("select");
  position.name = "position";
  addOptions(position, positions, "All positions");
  const search = document.createElement("input");
  search.type = "search";
  search.name = "search";
  search.maxLength = 100;
  search.placeholder = "Search player names";
  form.append(
    field("Country", country),
    field("Position", position),
    field("Player name", search),
  );
  const actions = node("div", "filter-actions");
  const apply = node("button", "", "Find players");
  apply.type = "submit";
  const clear = node("button", "button-secondary", "Clear filters");
  clear.type = "reset";
  actions.append(apply, clear);
  form.append(actions);

  const status = node("p", "view-status");
  status.setAttribute("role", "status");
  const playerSelect = document.createElement("select");
  playerSelect.id = `${id}-player-select`;
  playerSelect.size = 6;
  playerSelect.setAttribute("aria-label", `Choose ${label}`);
  const selectionField = field("Available players", playerSelect);
  const pagination = node("div", "player-pagination");
  const previous = node("button", "button-secondary", "Previous players");
  previous.type = "button";
  const next = node("button", "", "Next players");
  next.type = "button";
  const pageStatus = node("span", "", "");
  pagination.append(previous, pageStatus, next);
  section.append(form, status, selectionField, pagination);
  container.append(section);

  let page = 1;
  let total = 0;
  let players = [];
  let requestVersion = 0;

  async function load(nextPage = 1) {
    page = nextPage;
    const currentRequest = ++requestVersion;
    onSelect(null);
    status.classList.remove("status-error");
    status.textContent = "Loading player options…";
    playerSelect.replaceChildren();
    pageStatus.textContent = "";
    try {
      const filters = normalizePlayerFilters({
        countryCode: country.value,
        position: position.value,
      });
      const query = search.value.trim();
      const response = await getPlayers({
        ...filters,
        ...(query ? { search: query } : {}),
        page,
        pageSize: PAGE_SIZE,
      });
      if (currentRequest !== requestVersion) return;

      players = response.data;
      total = response.meta.total;
      const placeholder = node("option", "", players.length ? "Select a player" : "No matching players");
      placeholder.value = "";
      playerSelect.append(placeholder);
      for (const player of players) {
        const context = [
          player.team.teamName,
          player.countryCode,
          player.position,
        ].filter(Boolean).join(" · ");
        const option = node(
          "option",
          "",
          `${player.playerName}${context ? ` — ${context}` : ""}`,
        );
        option.value = String(player.playerId);
        playerSelect.append(option);
      }

      const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
      const last = Math.min(page * PAGE_SIZE, total);
      pageStatus.textContent = total ? `${first}–${last} of ${total} players` : "";
      status.textContent = total
        ? `Showing player options ${first} to ${last} of ${total}.`
        : "No players match these filters. Change or clear the filters.";
      previous.disabled = page <= 1;
      next.disabled = page * PAGE_SIZE >= total;
    } catch (error) {
      if (currentRequest !== requestVersion) return;
      players = [];
      total = 0;
      status.textContent = error.message;
      status.classList.add("status-error");
      previous.disabled = true;
      next.disabled = true;
      onSelect(null);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    load(1);
  });
  form.addEventListener("reset", () => queueMicrotask(() => load(1)));
  country.addEventListener("change", () => load(1));
  position.addEventListener("change", () => load(1));
  playerSelect.addEventListener("change", () => {
    const playerId = Number(playerSelect.value);
    onSelect(players.find((player) => player.playerId === playerId) || null);
  });
  previous.addEventListener("click", () => {
    if (page > 1) load(page - 1);
  });
  next.addEventListener("click", () => {
    if (page * PAGE_SIZE < total) load(page + 1);
  });

  return {
    ready: load(),
    cleanup() {
      requestVersion += 1;
      onSelect(null);
    },
  };
}
