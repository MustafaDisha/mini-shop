import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { colors, type ThemeMode } from "./colors";

type ThemeContextType = {
  mode: ThemeMode;
  palette: (typeof colors)[ThemeMode];
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const value = useMemo(
    () => ({
      mode,
      palette: colors[mode],
      toggleMode: () => setMode((prev: ThemeMode) => (prev === "light" ? "dark" : "light"))
    }),
    [mode]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}
