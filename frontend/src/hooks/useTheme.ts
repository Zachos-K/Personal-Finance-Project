import { useState, useEffect } from "react";

type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem("finora-theme");

      if (saved === "dark" || saved === "light") {
        return saved;
      }
    } catch {
      console.warn("Theme preference is unavailable.");
    }

    return "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("finora-theme", theme);
    } catch {
      console.warn("Unable to save theme preference.");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((previousTheme) =>
      previousTheme === "light" ? "dark" : "light"
    );
  };

  return {
    theme,
    toggleTheme,
  };
}