import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("theme-change", onChange);
  return () => window.removeEventListener("theme-change", onChange);
}

const isDark = () => document.documentElement.classList.contains("dark");

export function useDarkMode() {
  return useSyncExternalStore(subscribe, isDark, () => false);
}

export function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#121212" : "#f5f5f5");
  window.dispatchEvent(new Event("theme-change"));
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // Keep the current appearance even when storage is blocked.
  }
}
