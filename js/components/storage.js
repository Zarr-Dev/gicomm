// Browser preference utilities only.
// Business records and the local demo identity are managed by js/core/platform.js.
const THEME_KEY = "gicomm-theme";

export function getTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function setTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme === "dark" ? "dark" : "light");
  } catch {
    // The theme is a non-critical preference; the page keeps its current appearance.
  }
}
