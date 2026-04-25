import { useEffect, useState } from "react";
import { useTheme } from "../theme";

type ToastType = "success" | "error" | "info" | "loading";

type ToastProps = {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose?: () => void;
};

export function Toast({
  message,
  type = "info",
  duration = 3000,
  onClose,
}: ToastProps) {
  const { palette } = useTheme();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (type !== "loading") {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose, type]);

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "loading":
        return "⏳";
      default:
        return "ℹ️";
    }
  };

  const getBgColor = () => {
    switch (type) {
      case "success":
        return "#10B981";
      case "error":
        return "#EF4444";
      case "loading":
        return palette.primary;
      default:
        return palette.primary;
    }
  };

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-top fade-in duration-300">
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[200px] max-w-[90vw]"
        style={{ backgroundColor: getBgColor() }}
      >
        <span className="text-white text-lg">{getIcon()}</span>
        <p className="text-white text-sm font-medium">{message}</p>
        {type !== "loading" && (
          <button
            onClick={() => setIsVisible(false)}
            className="text-white hover:text-gray-200 ml-2"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
