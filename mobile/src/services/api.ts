import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Alert, Platform } from "react-native";
import { supabase } from "./supabase";

const TOKEN_KEY = "ok_token";
function getApiUrl(): string {
  if (Platform.OS === "web") {
    return "http://localhost:4000";
  }

  if (Platform.OS === "android") {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  if (Platform.OS === "ios") {
    return "http://localhost:4000";
  }

  return process.env.EXPO_PUBLIC_API_URL;
}

const API_URL = getApiUrl();
console.log(`[API] Platform: ${Platform.OS}, URL: ${API_URL}`);

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

type AuthEventCallback = () => void;
let authEventListeners: AuthEventCallback[] = [];

export function onAuthError(callback: AuthEventCallback) {
  authEventListeners.push(callback);
  return () => {
    authEventListeners = authEventListeners.filter((cb) => cb !== callback);
  };
}

function emitAuthError() {
  authEventListeners.forEach((callback) => callback());
}

export async function getToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      return localStorage.getItem(TOKEN_KEY);
    }
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    console.log(`[Token] Retrieved token: ${token ? "Yes" : "No"}`);
    return token;
  } catch (error) {
    console.error("Error getting token:", error);
    return null;
  }
}

export async function setToken(token: string): Promise<void> {
  try {
    console.log("[Token] Setting token, length:", token.length);

    if (Platform.OS === "web") {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      console.log("[Token] Saved to SecureStore");
    }

    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    console.log("[Token] Authorization header set");
  } catch (error) {
    console.error("Error setting token:", error);
    throw error;
  }
}

export async function clearToken(): Promise<void> {
  try {
    console.log("[Token] Clearing token");

    if (Platform.OS === "web") {
      localStorage.removeItem(TOKEN_KEY);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      console.log("[Token] Removed from SecureStore");
    }

    delete api.defaults.headers.common.Authorization;
  } catch (error) {
    console.error("Error clearing token:", error);
  }
}

function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const exp = payload.exp * 1000;
    return Date.now() >= exp;
  } catch (e) {
    console.error("Failed to decode token", e);
    return true;
  }
}

export async function initAuth() {
  console.log("[Auth] Initializing auth...");
  const token = await getToken();

  if (token) {
    console.log("[Auth] Token found");

    if (isTokenExpired(token)) {
      console.log("[Auth] Token expired, clearing...");
      await clearToken();
      emitAuthError();
    } else {
      console.log("[Auth] Token valid, setting header");
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
  } else {
    console.log("[Auth] No token found");
  }
}

api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token && !isTokenExpired(token)) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(
        `[API] ${config.method?.toUpperCase()} ${config.url} - Auth header added`,
      );
    } else if (token && isTokenExpired(token)) {
      console.log(
        `[API] ${config.method?.toUpperCase()} ${config.url} - Token expired, clearing`,
      );
      await clearToken();
      Alert.alert(
        "Session Expired",
        "Your session has expired. Please sign in again.",
        [{ text: "OK", onPress: () => emitAuthError() }],
      );
    } else {
      console.log(
        `[API] ${config.method?.toUpperCase()} ${config.url} - NO AUTH TOKEN`,
      );
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    console.log(`[API] ${response.config.url} - ${response.status}`);
    return response;
  },
  async (error) => {
    const url = error.config?.url;
    const status = error.response?.status;

    console.error(`[API Error] ${url} - Status: ${status}`);

    if (status === 401) {
      console.error("[API] Token invalid or expired, logging out...");
      await clearToken();
      emitAuthError();
    }

    let message = "Something went wrong. Please try again.";
    const body = error.response?.data;

    if (body?.message) {
      try {
        const parsed = JSON.parse(body.message);
        if (Array.isArray(parsed) && parsed[0]?.message) {
          message = parsed[0].message;
        } else if (parsed?.message) {
          message = parsed.message;
        }
      } catch {
        message = body.message;
      }
    } else if (body?.error) {
      message = body.error;
    } else if (error.message === "Network Error") {
      message = "Network error. Please check your connection.";
    }

    return Promise.reject(new Error(message));
  },
);

export async function getAuthHeader() {
  const token = await getToken();
  return token && !isTokenExpired(token)
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export async function setAccessToken(token: string) {
  await setToken(token);
}

export async function clearAccessToken() {
  await supabase.auth.signOut();
  await clearToken();
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken();
  return token !== null && !isTokenExpired(token);
}
