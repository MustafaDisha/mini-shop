import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBox,
  faFolder,
  faShoppingCart,
  faUser,
  faChartBar,
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../theme";
import { type View } from "../state/AppState";

type SidebarProps = {
  view: View;
  setView: (view: View) => void;
};

export function Sidebar({ view, setView }: SidebarProps) {
  const { palette } = useTheme();

  const getNavIcon = (item: string) => {
    switch (item) {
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

  const navItems: View[] = [
    "dashboard",
    "products",
    "categories",
    "orders",
    "profile",
  ];

  const getDisplayName = (item: View) => {
    switch (item) {
      case "dashboard":
        return "Dashboard";
      case "products":
        return "Products";
      case "categories":
        return "Categories";
      case "orders":
        return "Orders";
      case "profile":
        return "Profile";
    }
  };

  return (
    <aside
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
      }}
      className="w-full md:w-64 rounded-none border-r md:border-r md:border-b-0 border-b p-4 md:p-3"
    >
      <h1
        className="mb-6 text-lg font-bold flex items-center gap-2"
        style={{ color: palette.text }}
      >
        <FontAwesomeIcon icon={faChartBar} />
        Admin Dashboard
      </h1>
      <nav>
        {navItems.map((item) => (
          <button
            key={item}
            onClick={() => setView(item)}
            className="mb-2 block w-full rounded-lg px-3 py-2 text-left capitalize transition-colors flex items-center gap-3"
            style={{
              backgroundColor: view === item ? palette.primary : "transparent",
              color: view === item ? palette.primaryText : palette.text,
            }}
          >
            <FontAwesomeIcon icon={getNavIcon(item)} />
            <span>{getDisplayName(item)}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
