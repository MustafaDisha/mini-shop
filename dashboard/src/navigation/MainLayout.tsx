import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Dashboard } from "../screens/Dashboard";
import { ProductsScreen } from "../screens/ProductsScreen";
import { CategoriesScreen } from "../screens/CategoriesScreen";
import { OrdersScreen } from "../screens/OrdersScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { type View } from "../state/AppState";

type MainLayoutProps = {
  view: View;
  setView: (view: View) => void;
  mode: string;
  onToggleTheme: () => void;
  onLogout: () => void;
};

export function MainLayout({
  view,
  setView,
  mode,
  onToggleTheme,
  onLogout,
}: MainLayoutProps) {
  const renderContent = () => {
    switch (view) {
      case "dashboard":
        return <Dashboard />;
      case "products":
        return <ProductsScreen />;
      case "categories":
        return <CategoriesScreen />;
      case "orders":
        return <OrdersScreen />;
      case "profile":
        return (
          <ProfileScreen
            mode={mode}
            onToggleTheme={onToggleTheme}
            onLogout={onLogout}
          />
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <Sidebar view={view} setView={setView} />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Header view={view} onLogout={onLogout} />
        {renderContent()}
      </main>
    </div>
  );
}
