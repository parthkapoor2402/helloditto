const STORAGE_KEY = "ditto-pulse-theme";

/**
 * @returns {"light" | "dark"}
 */
export function getPreferredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* ignore */
  }
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

/**
 * @param {"light" | "dark"} mode
 */
export function applyTheme(mode) {
  if (mode !== "light" && mode !== "dark") return;
  document.documentElement.setAttribute("data-theme", mode);
}

/**
 * @param {"light" | "dark"} mode
 */
export function setTheme(mode) {
  if (mode !== "light" && mode !== "dark") return;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* ignore */
  }
  applyTheme(mode);
}

/**
 * @returns {"light" | "dark"}
 */
export function getCurrentTheme() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return getPreferredTheme();
}

/**
 * Wire a button to toggle between light and dark themes.
 * @param {HTMLButtonElement | null} button
 */
export function initThemeToggle(button) {
  if (!button) return;

  setTheme(getPreferredTheme());

  const syncLabel = () => {
    const mode = getCurrentTheme();
    button.setAttribute(
      "aria-label",
      mode === "dark" ? "Switch to light mode" : "Switch to dark mode",
    );
    button.textContent = mode === "dark" ? "Light mode" : "Dark mode";
  };

  syncLabel();

  button.addEventListener("click", () => {
    const next = getCurrentTheme() === "dark" ? "light" : "dark";
    setTheme(next);
    syncLabel();
  });
}
