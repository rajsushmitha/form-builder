import { useEffect } from "react";
import { useFormStore } from "~/store/formStore";
import { loadTheme, saveTheme } from "~/utils/storage";

export function useTheme() {
  const theme = useFormStore((s) => s.theme);
  const toggleTheme = useFormStore((s) => s.toggleTheme);

  // On first mount, hydrate theme from localStorage
  useEffect(() => {
    const saved = loadTheme();
    if ((saved === "dark" || saved === "light") && saved !== theme) {
      toggleTheme();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply/remove dark class on <html> whenever theme changes
  // Also set color-scheme so the browser doesn't apply system dark mode
  // to native form elements (inputs, selects) when app is in light mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
    saveTheme(theme);
  }, [theme]);

  return { theme, toggleTheme };
}
