import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  clearAccessToken,
  setAccessToken,
  hasAccessToken,
} from "../services/api";
import { getCurrentUser } from "../services/auth.service";
import { api } from "../services/api";

export type View =
  | "dashboard"
  | "products"
  | "categories"
  | "orders"
  | "profile";
type AuthView = "login" | "signup" | "forgot";
const LAST_VIEW_KEY = "ok_admin_last_view";

type StateValue = {
  isHydrating: boolean;
  isAuthed: boolean;
  authView: AuthView;
  setAuthView: (v: AuthView) => void;
  view: View;
  setView: (v: View) => void;
  loginSuccess: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  user: { id?: string; email?: string; name?: string; role?: string } | null;
};

const AppStateContext = createContext<StateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [isHydrating, setHydrating] = useState(true);
  const [isAuthed, setAuthed] = useState(hasAccessToken());
  const [authView, setAuthView] = useState<AuthView>("login");
  const [user, setUser] = useState<StateValue["user"]>(null);
  const [view, setViewState] = useState<View>(() => {
    const saved = localStorage.getItem(LAST_VIEW_KEY);
    return (saved as View) || "dashboard";
  });

  useEffect(() => {
    if (!hasAccessToken()) {
      setHydrating(false);
      return;
    }
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const data = await getCurrentUser();
      setAuthed(true);
      setUser({
        id: data?.user?.id,
        email: data?.user?.email,
        name: data?.profile?.name,
        role: data?.profile?.role,
      });
    } catch (error) {
      clearAccessToken();
      setAuthed(false);
      setUser(null);
    } finally {
      setHydrating(false);
    }
  };

  const loginSuccess = async (
    email: string,
    password: string,
  ): Promise<boolean> => {
    try {
      const response = await api.post("/auth/login", {
        email,
        password,
        role: "admin",
      });

      const { token, user: userData, profile } = response.data;

      setAccessToken(token);

      setUser({
        id: userData?.id,
        email: userData?.email,
        name: profile?.name,
        role: profile?.role,
      });

      setAuthed(true);
      return true;
    } catch (error: any) {
      console.error("❌ Login failed:", error.response?.data || error.message);
      return false;
    }
  };

  const setView = (next: View) => {
    localStorage.setItem(LAST_VIEW_KEY, next);
    setViewState(next);
  };

  const logout = () => {
    clearAccessToken();
    setAuthed(false);
    setUser(null);
    setAuthView("login");
  };

  const value = useMemo<StateValue>(
    () => ({
      isHydrating,
      isAuthed,
      authView,
      setAuthView,
      view,
      setView,
      loginSuccess,
      logout,
      user,
    }),
    [isHydrating, isAuthed, authView, view, user],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value)
    throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
