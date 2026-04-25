import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getCurrentUser } from "../services/auth.service";
import {
  api,
  setAccessToken,
  clearAccessToken,
  getToken,
  onAuthError,
} from "../services/api";
import type { Product } from "../services/products.service";

type AuthScreen = "login" | "signup" | "forgot" | "reset-password";
type CartItem = {
  product_id: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
};

type AppStateValue = {
  isHydrating: boolean;
  isAuthed: boolean;
  user: { id?: string; email?: string; name?: string } | null;
  authScreen: AuthScreen;
  setAuthScreen: (screen: AuthScreen) => void;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  increaseQty: (productId: string) => void;
  decreaseQty: (productId: string) => void;
  clearCart: () => void;
};

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [isHydrating, setHydrating] = useState(true);
  const [isAuthed, setAuthed] = useState(false);
  const [user, setUser] = useState<AppStateValue["user"]>(null);
  const [authScreen, setAuthScreen] = useState<AuthScreen>("login");
  const [cart, setCart] = useState<CartItem[]>([]);

  const handleUnauthorized = () => {
    console.log("Unauthorized event received, logging out...");
    setAuthed(false);
    setUser(null);
    setCart([]);
    setAuthScreen("login");
  };

  useEffect(() => {
    const unsubscribe = onAuthError(handleUnauthorized);
    return unsubscribe;
  }, []);

  const fetchUserData = async () => {
    try {
      const token = await getToken();
      if (!token) {
        setHydrating(false);
        return;
      }
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const exp = payload.exp * 1000;
        if (Date.now() >= exp) {
          console.log("Token expired, clearing...");
          await clearAccessToken();
          setHydrating(false);
          return;
        }
      } catch (e) {
        console.error("Failed to decode token", e);
      }

      const data = await getCurrentUser();
      setAuthed(true);
      setUser({
        id: data?.user?.id,
        email: data?.user?.email,
        name: data?.profile?.name,
      });
    } catch (error) {
      console.error("Fetch user data failed:", error);
      setAuthed(false);
      setUser(null);
      await clearAccessToken();
    } finally {
      setHydrating(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await api.post("/auth/login", {
        email,
        password,
        role: "customer",
      });
      const { token, user: userData, profile } = response.data;

      await setAccessToken(token);

      setUser({
        id: userData?.id,
        email: userData?.email,
        name: profile?.name,
      });

      setAuthed(true);
      return true;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };

  const signup = async (
    email: string,
    password: string,
    name: string,
  ): Promise<boolean> => {
    try {
      const registerResponse = await api.post("/auth/register", {
        email,
        password,
        name,
        role: "customer",
      });

      if (!registerResponse.data) {
        throw new Error("Registration failed");
      }

      const loginResponse = await api.post("/auth/login", { email, password });
      const { token, user: userData, profile } = loginResponse.data;

      await setAccessToken(token);

      setUser({
        id: userData?.id,
        email: userData?.email,
        name: profile?.name,
      });

      setAuthed(true);
      return true;
    } catch (error) {
      console.error("Signup failed:", error);
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    await clearAccessToken();
    setAuthed(false);
    setUser(null);
    setCart([]);
    setAuthScreen("login");
  };

  useEffect(() => {
    if (!isAuthed) return;

    const checkTokenExpiration = async () => {
      const token = await getToken();
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          const exp = payload.exp * 1000;
          if (Date.now() >= exp) {
            console.log("Token expired during periodic check, logging out...");
            await logout();
          }
        } catch (e) {
          console.error("Failed to decode token", e);
        }
      }
    };

    const interval = setInterval(checkTokenExpiration, 60000);

    return () => clearInterval(interval);
  }, [isAuthed]);

  const value = useMemo<AppStateValue>(
    () => ({
      isHydrating,
      isAuthed,
      user,
      authScreen,
      setAuthScreen,
      login,
      signup,
      logout,
      cart,
      addToCart: (product) => {
        setCart((prev) => {
          const existing = prev.find((item) => item.product_id === product.id);
          if (existing) {
            return prev.map((item) =>
              item.product_id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item,
            );
          }
          return [
            ...prev,
            {
              product_id: product.id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              quantity: 1,
            },
          ];
        });
      },
      increaseQty: (productId) => {
        setCart((prev) =>
          prev.map((item) =>
            item.product_id === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        );
      },
      decreaseQty: (productId) => {
        setCart((prev) =>
          prev
            .map((item) =>
              item.product_id === productId
                ? { ...item, quantity: item.quantity - 1 }
                : item,
            )
            .filter((item) => item.quantity > 0),
        );
      },
      clearCart: () => setCart([]),
    }),
    [isHydrating, isAuthed, user, authScreen, cart],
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
