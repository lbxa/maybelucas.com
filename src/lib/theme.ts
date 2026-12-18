import { type MouseEvent, useSyncExternalStore } from "react";
import { track } from "./analytics";

function subscribe(onChange: () => void) {
  window.addEventListener("theme-change", onChange);
  return () => window.removeEventListener("theme-change", onChange);
}

const isDark = () => document.documentElement.classList.contains("dark");

export function useDarkMode() {
  return useSyncExternalStore(subscribe, isDark, () => false);
}

function updateTheme(source: "reader" | "navbar") {
  const dark = document.documentElement.classList.toggle("dark");
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#121212" : "#f5f5f5");
  window.dispatchEvent(new Event("theme-change"));
  track(source === "reader" ? "reader_change_appearance" : "appearance_change", dark ? "dark" : "light");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // Keep the current appearance even when storage is blocked.
  }
}

export function toggleTheme(
  { currentTarget }: MouseEvent<HTMLButtonElement>,
  source: "reader" | "navbar" = "navbar",
) {
  if (
    !document.startViewTransition ||
    !CSS.supports("mask-image", "radial-gradient(black, transparent)") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    updateTheme(source);
    return;
  }

  // Use the button centre even for keyboard activation and clicks on a child icon.
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  const origin = `${left + width / 2}px ${top + height / 2}px`;
  const root = document.documentElement;
  const transition = document.startViewTransition(() => {
    root.dataset.themeTransition = "";
    root.style.setProperty("--theme-origin", origin);
    updateTheme(source);
  });
  transition.finished.then(() => {
    delete root.dataset.themeTransition;
    root.style.removeProperty("--theme-origin");
  });
}
