import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSignOutAlt,
  faChartBar,
  faBox,
  faFolder,
  faShoppingCart,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../theme";
import { type View } from "../state/AppState";

type HeaderProps = {
  view: View;
  onLogout: () => void;
};

export function Header({ view, onLogout }: HeaderProps) {
  const { palette } = useTheme();

  const getViewIcon = () => {
    switch (view) {
      case "dashboard":
        return faChartBar;
      case "products":
        return faBox;
      case "categories":
        return faFolder;
      case "orders":
        return faShoppingCart;
      case "profile":
        return faUser;
      default:
        return faChartBar;
    }
  };

  const getViewTitle = () => {
    switch (view) {
      case "dashboard":
        return "Dashboard Overview";
      case "products":
        return "Product Management";
      case "categories":
        return "Category Management";
      case "orders":
        return "Order Management";
      case "profile":
        return "Profile Settings";
    }
  };

  return (
    <div
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
      }}
      className="flex items-center justify-between rounded-2xl border px-4 py-2 mb-4"
    >
      <div className="flex items-center gap-2">
        <FontAwesomeIcon
          icon={getViewIcon()}
          style={{ color: palette.primary }}
        />
        <span className="text-sm font-medium" style={{ color: palette.text }}>
          {getViewTitle()}
        </span>
      </div>
      <button
        onClick={onLogout}
        className="flex items-center gap-2 px-3 py-1 rounded-lg transition-colors hover:bg-opacity-10"
        style={{ color: palette.danger }}
      >
        <FontAwesomeIcon icon={faSignOutAlt} />
        <span className="text-sm">Logout</span>
      </button>
    </div>
  );
}
