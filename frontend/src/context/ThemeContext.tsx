import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "dark" | "light" | "royal" | "ocean" | "emerald" | "cyber";
interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const validThemes: Theme[] = ["dark", "light", "royal", "ocean", "emerald", "cyber"];
function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem("inventory-theme");
    return validThemes.includes(saved as Theme) ? (saved as Theme) : "dark";
  } catch { return "dark"; }
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("inventory-theme", theme); } catch { /* storage may be unavailable */ }
  }, [theme]);
  const toggleTheme = () => setTheme(current => current === "light" ? "dark" : "light");
  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
