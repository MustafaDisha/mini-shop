import { api, clearAccessToken, getAuthHeader, setAccessToken } from "./api";
import { supabase } from "./supabase";

export async function loginWithPassword(email: string, password: string) {
  const response = await api.post("/auth/login", { email, password });
  const data = response.data as {
    token: string;
    user: unknown;
    profile: unknown;
  };
  await setAccessToken(data.token);
  return data;
}

export async function registerWithPassword(
  name: string,
  email: string,
  password: string,
) {
  await api.post("/auth/register", { name, email, password, role: "customer" });
  return loginWithPassword(email, password);
}

export async function getCurrentUser() {
  const headers = await getAuthHeader();
  const response = await api.get("/auth/me", { headers });
  return response.data;
}

export async function signOut() {
  await supabase.auth.signOut();
  await clearAccessToken();
}

export async function updatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

export async function sendResetPasswordEmail(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "orderking://reset-password",
  });
  if (error) throw new Error(error.message);
}
