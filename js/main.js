import { initThemeToggle } from "./theme.js";

function initHeaderActions() {
  const themeToggle = document.getElementById("theme-toggle");
  initThemeToggle(themeToggle);
}

function boot() {
  initHeaderActions();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
