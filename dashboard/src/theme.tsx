import { createContext, useContext, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { colors, type ThemeMode } from "@shared/colors";

type ThemeContextType = {
  mode: ThemeMode;
  palette: (typeof colors)[ThemeMode];
  toggleMode: () => void;
  pageStyle: CSSProperties;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const value = useMemo(
    () => ({
      mode,
      palette: colors[mode],
      toggleMode: () => setMode((prev: ThemeMode) => (prev === "light" ? "dark" : "light")),
      pageStyle: { backgroundColor: colors[mode].background, color: colors[mode].text }
    }),
    [mode]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used in ThemeProvider");
  return value;
}
