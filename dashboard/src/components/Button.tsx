import type { CSSProperties } from "react";
import { useTheme } from "../theme";

type Props = {
  label: string;
  onClick: () => void;
  style?: CSSProperties;
  className?: string;
  disabled?: boolean;
  loading?: boolean;
};

export function Button({ label, onClick, style, className, disabled }: Props) {
  const { palette } = useTheme();
  return (
    <button
      onClick={onClick}
      style={{
        backgroundColor: palette.primary,
        color: palette.primaryText,
        ...style,
      }}
      className={`rounded-xl px-4 py-2 font-semibold transition hover:opacity-90 ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      {label}
    </button>
  );
}
