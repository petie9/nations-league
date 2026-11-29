import "./styles/main.css";
import { renderOverviewView } from "./views/overview.js";
import { renderVenuesView } from "./views/venues.js";
import { renderPlayerComparisonView } from "./views/player-comparison.js";

const root = document.querySelector("#app");
const shell = document.createElement("div");
shell.className = "app-shell";
const sidebar = document.createElement("aside");
sidebar.className = "app-sidebar";
const brand = document.createElement("a");
brand.className = "brand";
brand.href = "#overview";
brand.textContent = "Nations League Analytics";
const nav = document.createElement("nav");
nav.id = "primary-nav";
nav.className = "primary-nav";
nav.setAttribute("aria-label", "Main navigation");
const mobileControls = document.createElement("header");
mobileControls.className = "mobile-nav-controls";
const mobileBrand = document.createElement("a");
mobileBrand.className = "mobile-brand";
mobileBrand.href = "#overview";
mobileBrand.textContent = "Nations League Analytics";
const navToggle = document.createElement("button");
navToggle.className = "nav-toggle";
navToggle.type = "button";
navToggle.textContent = "Menu";
navToggle.setAttribute("aria-label", "Open navigation");
navToggle.setAttribute("aria-expanded", "false");
navToggle.setAttribute("aria-controls", nav.id);
mobileControls.append(mobileBrand, navToggle);
const navBackdrop = document.createElement("button");
navBackdrop.className = "app-sidebar-backdrop";
navBackdrop.type = "button";
navBackdrop.setAttribute("aria-label", "Close navigation");
navBackdrop.hidden = true;
const content = document.createElement("main");
content.id = "main-content";
content.className = "main-content";
sidebar.append(brand, nav);
shell.append(sidebar, mobileControls, navBackdrop, content);
root.replaceChildren(shell);

const views = [
  { id: "overview", label: "Overview", render: renderOverviewView },
  { id: "venues", label: "Venues", render: renderVenuesView },
  { id: "player-comparison", label: "Player Comparison", render: renderPlayerComparisonView },
];
let cleanupCurrentView = null;
let navigationVersion = 0;
let navigationController = null;
const mobileNavigationQuery = window.matchMedia("(max-width: 760px)");

function closeMobileNavigation(restoreFocus = false) {
  sidebar.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation");
  navBackdrop.hidden = true;
  sidebar.inert = mobileNavigationQuery.matches;
  if (mobileNavigationQuery.matches) {
    sidebar.setAttribute("aria-hidden", "true");
  } else {
    sidebar.removeAttribute("aria-hidden");
  }
  if (restoreFocus) navToggle.focus();
}

function updateNavigationMode() {
  if (mobileNavigationQuery.matches) {
    closeMobileNavigation(sidebar.contains(document.activeElement));
    return;
  }
  sidebar.classList.remove("is-open");
  sidebar.inert = false;
  sidebar.removeAttribute("aria-hidden");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation");
  navBackdrop.hidden = true;
}

navToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  navBackdrop.hidden = !isOpen;
  sidebar.inert = !isOpen;
  if (isOpen) {
    sidebar.removeAttribute("aria-hidden");
    nav.querySelector("button")?.focus();
  } else {
    sidebar.setAttribute("aria-hidden", "true");
  }
});
navBackdrop.addEventListener("click", () => closeMobileNavigation(true));
mobileNavigationQuery.addEventListener("change", updateNavigationMode);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
    closeMobileNavigation(true);
  }
});
updateNavigationMode();

async function navigate(viewId, options = {}) {
  const version = ++navigationVersion;
  const view = views.find((item) => item.id === viewId) || views[0];
  navigationController?.abort();
  cleanupCurrentView?.();
  cleanupCurrentView = null;
  const controller = new AbortController();
  navigationController = controller;
  for (const button of nav.querySelectorAll("button")) {
    button.setAttribute("aria-current", button.dataset.view === view.id ? "page" : "false");
  }
  closeMobileNavigation(
    mobileNavigationQuery.matches && sidebar.classList.contains("is-open"),
  );
  try {
    const cleanup = await view.render(content, { ...options, signal: controller.signal });
    if (version !== navigationVersion) {
      cleanup?.();
      return;
    }
    cleanupCurrentView = cleanup;
  } catch (error) {
    if (version !== navigationVersion) return;
    controller.abort();
    content.replaceChildren();
    const message = document.createElement("p");
    message.className = "view-status status-error";
    message.setAttribute("role", "alert");
    message.textContent = error.message;
    content.append(message);
  }

}

for (const view of views) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.view = view.id;
  button.textContent = view.label;
  button.addEventListener("click", () => navigate(view.id));
  nav.append(button);
}

navigate("overview");
