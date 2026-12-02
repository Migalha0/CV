import { useEffect, useState } from "react";
import { readStored, writeStored } from "../scripts/env";

type Theme = "light" | "dark";

// The visitor's saved pick, else their system setting. index.html applies the
// same choice before first paint, so dark mode doesn't flash light
function initialTheme(): Theme {
  const saved = readStored("theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

// Light/dark theme: toggles the "dark" class on <html> and remembers the pick
export default function useTheme() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    writeStored("theme", theme);
  }, [theme]);

  return {
    dark: theme === "dark",
    toggle: () =>
      setTheme((current) => (current === "dark" ? "light" : "dark")),
  };
}
