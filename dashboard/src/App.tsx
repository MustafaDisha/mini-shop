import { ThemeProvider, useTheme } from "./theme";
import { AppStateProvider, useAppState } from "./state/AppState";
import { api } from "./services/api";
import { ToastProvider } from "./components/ToastContainer";
import { AuthNavigator } from "./navigation/AuthNavigator";
import { MainLayout } from "./navigation/MainLayout";

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppStateProvider>
          <AppContent />
        </AppStateProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const { pageStyle, mode, toggleMode } = useTheme();
  const {
    isHydrating,
    isAuthed,
    authView,
    setAuthView,
    view,
    setView,
    loginSuccess,
    logout,
  } = useAppState();

  const handleSignup = async (
    email: string,
    password: string,
    name: string,
  ) => {
    try {
      const response = await api.post("/auth/register", {
        email,
        password,
        name,
        role: "admin",
      });
      if (response.data) {
        await loginSuccess(email, password);
        setView("dashboard");
      }
    } catch (error) {
      console.error("Signup failed:", error);
      throw error;
    }
  };

  if (isHydrating) return null;

  return (
    <div style={pageStyle} className="min-h-screen">
      {!isAuthed ? (
        <AuthNavigator
          authView={authView as "login" | "signup"}
          onGoSignup={() => setAuthView("signup")}
          onSignup={handleSignup}
          onBackToLogin={() => setAuthView("login")}
        />
      ) : (
        <MainLayout
          view={view}
          setView={setView}
          mode={mode}
          onToggleTheme={toggleMode}
          onLogout={logout}
        />
      )}
    </div>
  );
}
