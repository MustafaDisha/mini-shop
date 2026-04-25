export const colors = {
  light: {
    background: "#f8fafc",
    surface: "#ffffff",
    text: "#0f172a",
    mutedText: "#475569",
    border: "#e2e8f0",
    primary: "#2563eb",
    primaryText: "#ffffff",
    success: "#16a34a",
    warning: "#d97706",
    danger: "#dc2626",
    qntBG: "#f1f1f1",
  },
  dark: {
    background: "#111111",
    surface: "#1a1a1a",
    text: "#fcfcfc",
    mutedText: "#a0a0a0",
    border: "#262626",
    primary: "#5C6CFF",
    primaryText: "#ffffff",
    success: "#22C55E",
    warning: "#F59E0B",
    danger: "#ef4444",
    qntBG: "#111111",
  },
} as const;

export type ThemeMode = keyof typeof colors;
