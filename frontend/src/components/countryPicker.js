import { getCountrySuggestions } from "../utils/standings.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createCountryPicker(container, onSelect) {
  const picker = element("div", "country-picker");
  const label = element("label", "venue-team-selector", "Search for a country");
  const input = element("input", "venue-country-search");
  input.type = "search";
  input.autocomplete = "off";
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", "venue-country-options");
  input.setAttribute("aria-label", "Search for a country");
  label.append(input);

  const clearButton = element("button", "button-secondary venue-team-clear", "Clear selection");
  clearButton.type = "button";
  clearButton.disabled = true;
  const options = element("div", "country-picker-options");
  options.id = "venue-country-options";
  options.setAttribute("role", "listbox");
  options.hidden = true;
  const status = element("p", "country-picker-status");
  status.setAttribute("role", "status");
  picker.append(label, clearButton, options, status);
  container.replaceChildren(picker);

  let rankings = null;
  let matches = [];
  let selectedTeam = null;
  let activeIndex = -1;

  function closeOptions() {
    options.hidden = true;
    options.replaceChildren();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    activeIndex = -1;
  }

  function selectTeam(team) {
    selectedTeam = team;
    input.value = team.teamName;
    clearButton.disabled = false;
    status.textContent = "";
    closeOptions();
    onSelect(team);
  }

  function renderOptions(showEmptyQuery = false) {
    const query = input.value.trim();
    matches = getCountrySuggestions(rankings, query);
    options.replaceChildren();
    activeIndex = -1;
    if (!query && !showEmptyQuery) {
      status.textContent = "";
      closeOptions();
      return;
    }
    if (matches.length === 0) {
      status.textContent = query
        ? `No countries match "${query}".`
        : "No participating countries are available.";
      closeOptions();
      return;
    }

    status.textContent = "";
    options.hidden = false;
    input.setAttribute("aria-expanded", "true");
    matches.forEach((team, index) => {
      const option = element("button", "country-picker-option", team.teamName);
      option.type = "button";
      option.id = `venue-country-option-${team.teamId}`;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.addEventListener("click", () => selectTeam(team));
      options.append(option);
      if (index === 0) input.setAttribute("aria-activedescendant", option.id);
    });
  }

  function setActiveOption(index) {
    activeIndex = (index + matches.length) % matches.length;
    for (const [optionIndex, option] of [...options.children].entries()) {
      const active = optionIndex === activeIndex;
      option.setAttribute("aria-selected", String(active));
      if (active) input.setAttribute("aria-activedescendant", option.id);
    }
  }

  input.addEventListener("input", () => {
    if (selectedTeam) {
      selectedTeam = null;
      clearButton.disabled = true;
      onSelect(null);
    }
    renderOptions(true);
  });
  input.addEventListener("focus", () => {
    if (!input.value.trim()) renderOptions(true);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && matches.length) {
      event.preventDefault();
      if (options.hidden) renderOptions(true);
      setActiveOption(activeIndex + 1);
    } else if (event.key === "ArrowUp" && matches.length) {
      event.preventDefault();
      if (options.hidden) renderOptions(true);
      setActiveOption(activeIndex < 0 ? matches.length - 1 : activeIndex - 1);
    } else if (event.key === "Enter" && matches.length) {
      event.preventDefault();
      selectTeam(matches[activeIndex < 0 ? 0 : activeIndex]);
    } else if (event.key === "Escape") {
      closeOptions();
    } else if (event.key === "Tab") {
      closeOptions();
    }
  });
  clearButton.addEventListener("click", () => {
    selectedTeam = null;
    input.value = "";
    clearButton.disabled = true;
    status.textContent = "";
    closeOptions();
    onSelect(null);
    input.focus();
  });

  return {
    clear() {
      selectedTeam = null;
      input.value = "";
      clearButton.disabled = true;
      status.textContent = "";
      closeOptions();
      onSelect(null);
    },
    setRankings(value) {
      rankings = value;
      renderOptions();
    },
  };
}
