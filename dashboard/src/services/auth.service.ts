import { api, getAuthHeader } from "./api";
import { supabase } from "./supabase";

export async function getCurrentUser() {
  const headers = await getAuthHeader();
  const response = await api.get("/auth/me", { headers });
  return response.data;
}

export async function loginWithPassword(email: string, password: string) {
  const response = await api.post("/auth/login", { email, password });
  const { token, user, profile } = response.data;

  if (token) {
    const { setAccessToken } = await import("./api");
    setAccessToken(token);
  }

  return { user, profile, token };
}

export async function registerWithPassword(
  name: string,
  email: string,
  password: string,
) {
  const response = await api.post("/auth/register", { name, email, password });
  return response.data;
}

export async function signOut() {
  const { clearAccessToken } = await import("./api");
  await supabase.auth.signOut();
  clearAccessToken();
}
