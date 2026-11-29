function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderTeamConversionChart(host, model) {
  const chart = element("section", "team-conversion-chart");
  chart.setAttribute("aria-label", "Team shot conversion");
  chart.append(element("h3", "", "Shot conversion by team"));
  const scroll = element("div", "team-conversion-scroll");
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", "Team shot conversion results");
  if (model.rows.length) {
    const list = element("ol", "team-conversion-list");
    for (const row of model.rows) {
      const item = element("li", "team-conversion-row");
      const labels = element("div", "team-conversion-labels");
      labels.append(element("span", "", row.team.teamName), element("span", "", row.conversion));
      const track = element("div", "team-conversion-track");
      track.setAttribute("aria-hidden", "true");
      const bar = element("div", "team-conversion-bar");
      bar.style.width = `${row.width}%`;
      track.append(bar);
      item.append(labels, track);
      list.append(item);
    }
    scroll.append(list);
  } else {
    scroll.append(element("p", "", "No teams have attempts available for conversion."));
  }
  if (model.unavailable.length) {
    const heading = element("p", "team-conversion-unavailable-heading", "Conversion unavailable (zero attempts):");
    const list = element("ul", "team-conversion-unavailable");
    for (const team of model.unavailable) list.append(element("li", "", `${team.teamName}: unavailable`));
    scroll.append(heading, list);
  }
  chart.append(scroll);
  host.replaceChildren(chart);
}
