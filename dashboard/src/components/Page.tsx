import type { CSSProperties, ReactNode } from "react";

export function Page({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className="rounded-2xl border border-[#213458] p-4 shadow-lg"
      style={style}
    >
      {children}
    </div>
  );
}
