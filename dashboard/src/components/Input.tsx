import type { CSSProperties } from "react";
import { useTheme } from "../theme";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  style?: CSSProperties;
};

export function Input({ label, value, onChange, type = "text", style }: Props) {
  const { palette } = useTheme();
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.text, ...style }}
        className="w-full rounded-xl border px-3 py-2 outline-none focus:border-blue-500"
      />
    </label>
  );
}
